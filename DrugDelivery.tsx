import React, { useState, useEffect } from 'react';
import { useDevice } from '../contexts/DeviceContext';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Droplet, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

export default function DrugDelivery() {
  const { triggerPump, btConnected, mqttConnected, autoMode, setAutoMode } = useDevice();
  const { user } = useAuth();
  const [drugName, setDrugName] = useState<string>('Insulin');
  const [dosage, setDosage] = useState<number>(5);
  const [history, setHistory] = useState<any[]>([]);
  const [status, setStatus] = useState<'idle' | 'delivering' | 'success'>('idle');

  const availableDrugs = ['Insulin', 'Painkiller', 'Hormone'];

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, `users/${user.uid}/drug_delivery`),
      orderBy('timestamp', 'desc'),
      limit(10)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, [user]);

  const handleTrigger = async () => {
    if (!btConnected && !mqttConnected) {
      alert("Please connect to the patch first.");
      return;
    }
    if (dosage <= 0 || dosage > 50) {
      alert("Invalid dosage amount. Must be between 1 and 50 ml.");
      return;
    }

    setStatus('delivering');
    triggerPump(drugName, dosage);
    
    // Log to Firestore
    if (user) {
      try {
        await addDoc(collection(db, `users/${user.uid}/drug_delivery`), {
          drugName,
          dosage,
          type: 'manual',
          timestamp: serverTimestamp()
        });
      } catch (e) {
        console.error("Failed to log delivery", e);
      }
    }

    setTimeout(() => setStatus('success'), 2000);
    setTimeout(() => setStatus('idle'), 5000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Drug Delivery</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Micro-pump control system</p>
      </div>

      <Card className="border-blue-200 dark:border-blue-800 shadow-md">
        <CardHeader className="bg-blue-50 dark:bg-blue-900/20 rounded-t-xl border-b border-blue-100 dark:border-blue-800">
          <CardTitle className="flex items-center text-blue-800 dark:text-blue-400">
            <Droplet className="mr-2" /> Pump Control
          </CardTitle>
          <CardDescription className="dark:text-gray-400">Deliver medication safely via patch</CardDescription>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-700 dark:text-gray-300">Automatic Mode</span>
            <button 
              onClick={() => setAutoMode(!autoMode)}
              className={`w-12 h-6 rounded-full transition-colors relative ${autoMode ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}`}
            >
              <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${autoMode ? 'translate-x-6' : ''}`}></span>
            </button>
          </div>
          
          {autoMode && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-3 text-sm text-yellow-800 dark:text-yellow-500">
              <AlertTriangle className="inline mr-1 h-4 w-4" />
              Auto mode is ON. Pump will trigger automatically based on AI analysis of vitals.
            </div>
          )}

          <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block">Select Medication</label>
              <div className="flex space-x-2">
                {availableDrugs.map(drug => (
                  <button
                    key={drug}
                    onClick={() => setDrugName(drug)}
                    disabled={autoMode || status === 'delivering'}
                    className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${drugName === drug ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-500 text-blue-700 dark:text-blue-400 font-medium' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                  >
                    {drug}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block">Manual Dosage (ml)</label>
              <div className="flex space-x-3">
                <Input 
                  type="number" 
                  value={dosage} 
                  onChange={(e) => setDosage(Number(e.target.value))}
                  disabled={autoMode || status === 'delivering'}
                  className="w-24 text-center text-lg font-bold"
                />
                <Button 
                  onClick={handleTrigger} 
                  disabled={autoMode || status === 'delivering' || (!btConnected && !mqttConnected)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {status === 'delivering' ? 'Delivering...' : 'Trigger Pump'}
                </Button>
              </div>
            </div>
          </div>

          {status === 'success' && (
            <div className="flex items-center text-green-600 dark:text-green-400 text-sm font-medium justify-center bg-green-50 dark:bg-green-900/20 p-2 rounded">
              <CheckCircle2 className="mr-2 h-4 w-4" /> Delivery successful
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Delivery History</h3>
        {history.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">No recent deliveries.</p>
        ) : (
          <div className="space-y-2">
            {history.map((log) => (
              <Card key={log.id}>
                <CardContent className="p-4 flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${log.type === 'auto' ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400' : 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'}`}>
                      <Droplet size={16} />
                    </div>
                    <div>
                      <p className="font-medium dark:text-white">{log.drugName} - {log.dosage} ml</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{log.type} delivery</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    {log.timestamp ? format(log.timestamp.toDate(), 'MMM d, HH:mm') : 'Just now'}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
