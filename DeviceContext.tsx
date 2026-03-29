import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import mqtt from 'mqtt';
import { useAuth } from './AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface DeviceContextType {
  btConnected: boolean;
  mqttConnected: boolean;
  batteryLevel: number;
  powerSavingMode: boolean;
  autoMode: boolean;
  togglePowerSavingMode: () => void;
  setAutoMode: (mode: boolean) => void;
  connectBluetooth: () => Promise<void>;
  disconnectBluetooth: () => void;
  connectMQTT: () => void;
  disconnectMQTT: () => void;
  triggerPump: (drugName: string, dosage: number) => void;
  vitals: VitalsData;
}

export interface VitalsData {
  hr: number;
  temp: number;
  spo2: number;
  ecg: number;
  glucose: number;
}

const DeviceContext = createContext<DeviceContextType | undefined>(undefined);

export function DeviceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [btConnected, setBtConnected] = useState(false);
  const [mqttConnected, setMqttConnected] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState(100);
  const [powerSavingMode, setPowerSavingMode] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  const [mqttClient, setMqttClient] = useState<mqtt.MqttClient | null>(null);
  const [vitals, setVitals] = useState<VitalsData>({ hr: 0, temp: 0, spo2: 0, ecg: 0, glucose: 0 });
  const [simulationInterval, setSimulationInterval] = useState<NodeJS.Timeout | null>(null);
  const lastAutoDelivery = useRef<number>(0);

  const togglePowerSavingMode = () => setPowerSavingMode(prev => !prev);

  // Simulated data generation for demo purposes
  const simulateData = useCallback(() => {
    setVitals(prev => ({
      hr: Math.floor(Math.random() * (100 - 60 + 1)) + 60,
      temp: +(Math.random() * (37.5 - 36.1) + 36.1).toFixed(1),
      spo2: Math.floor(Math.random() * (100 - 95 + 1)) + 95,
      ecg: +(Math.random() * (1.5 - 0.5) + 0.5).toFixed(2),
      glucose: Math.floor(Math.random() * (140 - 80 + 1)) + 80,
    }));
    setBatteryLevel(prev => Math.max(0, prev - (powerSavingMode ? 0.02 : 0.1)));
  }, [powerSavingMode]);

  const connectBluetooth = async () => {
    try {
      // Real Web Bluetooth API structure
      if ((navigator as any).bluetooth) {
        // const device = await (navigator as any).bluetooth.requestDevice({
        //   filters: [{ services: ['heart_rate'] }],
        //   optionalServices: ['battery_service']
        // });
        // const server = await device.gatt?.connect();
        // ... setup characteristics ...
        console.log("Web Bluetooth requested. Using simulation for demo.");
      } else {
        console.warn("Web Bluetooth not supported in this browser. Using simulation.");
      }
      
      setBtConnected(true);
    } catch (error) {
      console.error("Bluetooth connection failed", error);
    }
  };

  const disconnectBluetooth = () => {
    setBtConnected(false);
    if (simulationInterval) {
      clearInterval(simulationInterval);
      setSimulationInterval(null);
    }
    setVitals({ hr: 0, temp: 0, spo2: 0, ecg: 0, glucose: 0 });
  };

  const connectMQTT = () => {
    // Connect to a public broker over WebSockets for demo
    const client = mqtt.connect('wss://test.mosquitto.org:8081');
    
    client.on('connect', () => {
      setMqttConnected(true);
      client.subscribe('smartpatch/vitals');
      setMqttClient(client);
    });

    client.on('message', (topic, message) => {
      if (topic === 'smartpatch/vitals') {
        try {
          const data = JSON.parse(message.toString());
          setVitals(data);
        } catch (e) {
          console.error("Failed to parse MQTT message", e);
        }
      }
    });

    client.on('error', (err) => {
      console.error("MQTT Error", err);
      client.end();
    });
  };

  const disconnectMQTT = () => {
    if (mqttClient) {
      mqttClient.end();
      setMqttClient(null);
    }
    setMqttConnected(false);
  };

  const triggerPump = useCallback((drugName: string, dosage: number) => {
    console.log(`Triggering pump for ${drugName} with dosage: ${dosage}ml`);
    if (mqttConnected && mqttClient) {
      mqttClient.publish('smartpatch/pump/control', JSON.stringify({ action: 'trigger', drugName, dosage }));
    }
    // If BT connected, we would write to the GATT characteristic here
  }, [mqttConnected, mqttClient]);

  // Automatic Drug Transfer Logic
  useEffect(() => {
    if (!autoMode || !user) return;

    const checkAndTrigger = async () => {
      const now = Date.now();
      // 60 seconds cooldown to prevent spamming
      if (now - lastAutoDelivery.current < 60000) return;

      let drugToDeliver = null;
      let dosage = 0;

      if (vitals.glucose > 140) {
        drugToDeliver = 'Insulin';
        dosage = 2; // 2ml for high glucose
      } else if (vitals.temp > 38.0) {
        drugToDeliver = 'Painkiller';
        dosage = 5; // 5ml for high temp
      } else if (vitals.hr > 120) {
        drugToDeliver = 'Hormone';
        dosage = 1; // 1ml for high HR
      }

      if (drugToDeliver && dosage > 0) {
        lastAutoDelivery.current = now;
        triggerPump(drugToDeliver, dosage);
        
        try {
          await addDoc(collection(db, `users/${user.uid}/drug_delivery`), {
            drugName: drugToDeliver,
            dosage,
            type: 'auto',
            timestamp: serverTimestamp()
          });
          console.log(`Auto-delivered ${dosage}ml of ${drugToDeliver}`);
        } catch (e) {
          console.error("Failed to log auto delivery", e);
        }
      }
    };

    checkAndTrigger();
  }, [vitals, autoMode, user, triggerPump]);

  useEffect(() => {
    if (btConnected) {
      const intervalTime = powerSavingMode ? 10000 : 2000;
      const interval = setInterval(simulateData, intervalTime);
      setSimulationInterval(interval);
      return () => clearInterval(interval);
    }
  }, [btConnected, powerSavingMode, simulateData]);

  useEffect(() => {
    return () => {
      if (simulationInterval) clearInterval(simulationInterval);
      if (mqttClient) mqttClient.end();
    };
  }, [simulationInterval, mqttClient]);

  return (
    <DeviceContext.Provider value={{ btConnected, mqttConnected, batteryLevel, powerSavingMode, autoMode, togglePowerSavingMode, setAutoMode, connectBluetooth, disconnectBluetooth, connectMQTT, disconnectMQTT, triggerPump, vitals }}>
      {children}
    </DeviceContext.Provider>
  );
}

export const useDevice = () => {
  const context = useContext(DeviceContext);
  if (context === undefined) {
    throw new Error('useDevice must be used within a DeviceProvider');
  }
  return context;
};
