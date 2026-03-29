import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Pill, Syringe, Clock, Plus } from 'lucide-react';
import { format } from 'date-fns';

export default function MedicalHistory() {
  const { user } = useAuth();
  const [pumpHistory, setPumpHistory] = useState<any[]>([]);
  const [medHistory, setMedHistory] = useState<any[]>([]);
  
  // Form state
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;

    // Fetch Pump History
    const qPump = query(collection(db, `users/${user.uid}/drug_delivery`), orderBy('timestamp', 'desc'), limit(15));
    const unsubPump = onSnapshot(qPump, (snapshot) => {
      setPumpHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Fetch Manual Medicine History
    const qMed = query(collection(db, `users/${user.uid}/medicines`), orderBy('timestamp', 'desc'), limit(15));
    const unsubMed = onSnapshot(qMed, (snapshot) => {
      setMedHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubPump();
      unsubMed();
    };
  }, [user]);

  const handleAddMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name.trim() || !dosage.trim()) return;

    setIsSubmitting(true);
    try {
      const data: any = {
        name: name.trim(),
        dosage: dosage.trim(),
        timestamp: serverTimestamp()
      };
      if (notes.trim()) data.notes = notes.trim();

      await addDoc(collection(db, `users/${user.uid}/medicines`), data);
      setName('');
      setDosage('');
      setNotes('');
    } catch (error) {
      console.error("Error adding medicine", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Medical History</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Track all your medications and pump deliveries</p>
      </div>

      {/* Add New Medicine Form */}
      <Card className="border-blue-200 dark:border-blue-800">
        <CardHeader className="bg-blue-50 dark:bg-blue-900/20 rounded-t-xl border-b border-blue-100 dark:border-blue-800 pb-4">
          <CardTitle className="text-blue-800 dark:text-blue-400 flex items-center text-lg">
            <Plus className="mr-2 h-5 w-5" /> Log Medication
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <form onSubmit={handleAddMedicine} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Medicine Name</label>
                <Input 
                  placeholder="e.g. Metformin" 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Dosage</label>
                <Input 
                  placeholder="e.g. 500mg" 
                  value={dosage} 
                  onChange={e => setDosage(e.target.value)} 
                  required
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Notes (Optional)</label>
              <Input 
                placeholder="e.g. After breakfast" 
                value={notes} 
                onChange={e => setNotes(e.target.value)} 
              />
            </div>
            <Button type="submit" disabled={isSubmitting || !name || !dosage} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
              {isSubmitting ? 'Saving...' : 'Save Log'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Oral Medicines List */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
          <Pill className="mr-2 h-5 w-5 text-indigo-500 dark:text-indigo-400" /> Oral Medications
        </h3>
        {medHistory.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 italic">No medications logged yet.</p>
        ) : (
          <div className="space-y-2">
            {medHistory.map((log) => (
              <Card key={log.id}>
                <CardContent className="p-4 flex justify-between items-start">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 rounded-full bg-indigo-100 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 mt-1">
                      <Pill size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{log.name}</p>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{log.dosage}</p>
                      {log.notes && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{log.notes}</p>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end text-xs text-gray-400 dark:text-gray-500 space-y-1">
                    <span className="flex items-center"><Clock size={12} className="mr-1"/> {log.timestamp ? format(log.timestamp.toDate(), 'HH:mm') : '--:--'}</span>
                    <span>{log.timestamp ? format(log.timestamp.toDate(), 'MMM d, yyyy') : ''}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Pump Delivery List */}
      <div className="space-y-3 pt-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
          <Syringe className="mr-2 h-5 w-5 text-blue-500 dark:text-blue-400" /> Patch Pump Deliveries
        </h3>
        {pumpHistory.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 italic">No pump deliveries recorded.</p>
        ) : (
          <div className="space-y-2">
            {pumpHistory.map((log) => (
              <Card key={log.id}>
                <CardContent className="p-4 flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${log.type === 'auto' ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400' : 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'}`}>
                      <Syringe size={16} />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{log.drugName} - {log.dosage} ml</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{log.type} Trigger</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end text-xs text-gray-400 dark:text-gray-500 space-y-1">
                    <span className="flex items-center"><Clock size={12} className="mr-1"/> {log.timestamp ? format(log.timestamp.toDate(), 'HH:mm') : '--:--'}</span>
                    <span>{log.timestamp ? format(log.timestamp.toDate(), 'MMM d, yyyy') : ''}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
