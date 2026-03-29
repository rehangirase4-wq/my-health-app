import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';
import { useDevice } from './DeviceContext';

interface SosStatus {
  active: boolean;
  type: string;
  lat: number;
  lng: number;
  time: Date;
}

interface VitalsContextType {
  history: any[];
  triggerSOS: (type: 'manual' | 'auto') => Promise<void>;
  sosStatus: SosStatus | null;
  clearSOS: () => void;
}

const VitalsContext = createContext<VitalsContextType | undefined>(undefined);

export function VitalsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { vitals, btConnected, mqttConnected } = useDevice();
  const [history, setHistory] = useState<any[]>([]);
  const [sosStatus, setSosStatus] = useState<SosStatus | null>(null);
  const lastSosTime = useRef<number>(0);

  const triggerSOS = async (type: 'manual' | 'auto') => {
    if (!user) return;
    
    const sendAlert = async (lat: number, lng: number) => {
      try {
        await addDoc(collection(db, `users/${user.uid}/sos_alerts`), {
          type,
          latitude: lat,
          longitude: lng,
          timestamp: serverTimestamp()
        });
        setSosStatus({ active: true, type, lat, lng, time: new Date() });
      } catch (error) {
        console.error("Error saving SOS alert", error);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => sendAlert(pos.coords.latitude, pos.coords.longitude),
        (err) => sendAlert(0, 0) // Fallback if denied
      );
    } else {
      sendAlert(0, 0);
    }
  };

  const clearSOS = () => setSosStatus(null);

  // Smart SOS Logic
  useEffect(() => {
    if (!user || (!btConnected && !mqttConnected)) return;
    
    const isCritical = 
      (vitals.hr > 150 || (vitals.hr > 0 && vitals.hr < 40)) || 
      (vitals.spo2 > 0 && vitals.spo2 < 85);

    if (isCritical) {
      const now = Date.now();
      if (now - lastSosTime.current > 60000) { // 1 minute debounce
        lastSosTime.current = now;
        triggerSOS('auto');
      }
    }
  }, [vitals, user, btConnected, mqttConnected]);

  // Save vitals to Firestore periodically
  useEffect(() => {
    if (!user || (!btConnected && !mqttConnected)) return;
    const interval = setInterval(async () => {
      if (vitals.hr > 0) {
        try {
          await addDoc(collection(db, `users/${user.uid}/vitals`), {
            ...vitals,
            timestamp: serverTimestamp()
          });
        } catch (error) {
          console.error("Error saving vitals", error);
        }
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [user, vitals, btConnected, mqttConnected]);

  // Listen to recent vitals history
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, `users/${user.uid}/vitals`), orderBy('timestamp', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setHistory(data.reverse());
    });
    return unsubscribe;
  }, [user]);

  return (
    <VitalsContext.Provider value={{ history, triggerSOS, sosStatus, clearSOS }}>
      {children}
    </VitalsContext.Provider>
  );
}

export const useVitals = () => {
  const context = useContext(VitalsContext);
  if (context === undefined) throw new Error('useVitals must be used within a VitalsProvider');
  return context;
};
