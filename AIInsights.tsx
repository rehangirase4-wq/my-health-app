import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useVitals } from '../contexts/VitalsContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Brain, Calendar, Activity, Loader2, ExternalLink } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function AIInsights() {
  const { user } = useAuth();
  const { history: vitalsHistory } = useVitals();
  const [symptom, setSymptom] = useState('');
  const [cycleLogs, setCycleLogs] = useState<any[]>([]);
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchLogs = async () => {
      const q = query(collection(db, `users/${user.uid}/cycles`), orderBy('timestamp', 'desc'), limit(5));
      const snapshot = await getDocs(q);
      setCycleLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchLogs();
  }, [user]);

  const logSymptom = async () => {
    if (!symptom.trim() || !user) return;
    try {
      await addDoc(collection(db, `users/${user.uid}/cycles`), {
        symptom,
        timestamp: serverTimestamp()
      });
      setSymptom('');
      // Refresh logs
      const q = query(collection(db, `users/${user.uid}/cycles`), orderBy('timestamp', 'desc'), limit(5));
      const snapshot = await getDocs(q);
      setCycleLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (e) {
      console.error("Failed to log symptom", e);
    }
  };

  const generateInsight = async () => {
    setLoading(true);
    try {
      const recentVitals = vitalsHistory.slice(0, 10).map(v => `HR: ${v.hr}, Temp: ${v.temp}, SpO2: ${v.spo2}, Glucose: ${v.glucose}`).join('; ');
      const recentSymptoms = cycleLogs.map(l => l.symptom).join(', ');

      const prompt = `
        As an AI health assistant for a smart wearable patch app, analyze the following user data:
        Recent Vitals: ${recentVitals || 'No recent vitals'}
        Recent Symptoms (Menstrual/PCOS tracking): ${recentSymptoms || 'No recent symptoms logged'}
        
        Provide a short (3-4 sentences), professional, and empathetic health insight. 
        If there are signs related to PCOS/PCOD or abnormal vitals, gently suggest consulting a doctor.
        Do not provide a medical diagnosis.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setInsight(response.text || "Unable to generate insights at this time.");
    } catch (error) {
      console.error("AI Generation failed", error);
      setInsight("Failed to generate insights. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">AI Insights</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">PCOS tracking & Health Analysis</p>
      </div>

      <Card className="border-purple-200 dark:border-purple-800 shadow-md">
        <CardHeader className="bg-purple-50 dark:bg-purple-900/20 rounded-t-xl border-b border-purple-100 dark:border-purple-800/50">
          <CardTitle className="flex items-center text-purple-800 dark:text-purple-300">
            <Brain className="mr-2" /> Gemini AI Analysis
          </CardTitle>
          <CardDescription className="dark:text-purple-400/70">Get personalized health suggestions</CardDescription>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <Button 
            onClick={generateInsight} 
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white"
          >
            {loading ? <Loader2 className="animate-spin mr-2" /> : <Activity className="mr-2" />}
            {loading ? 'Analyzing Data...' : 'Generate Health Insight'}
          </Button>

          {insight && (
            <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-lg border border-purple-100 dark:border-purple-800/50 text-sm text-purple-900 dark:text-purple-200 leading-relaxed">
              {insight}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-gray-800 dark:text-white text-lg">
            <Calendar className="mr-2 h-5 w-5 text-pink-500 dark:text-pink-400" /> Cycle & Symptom Tracker
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-2">
            <Input 
              placeholder="E.g., Cramps, Mood swings, Irregular cycle..." 
              value={symptom}
              onChange={(e) => setSymptom(e.target.value)}
              className="flex-1"
            />
            <Button onClick={logSymptom} className="bg-pink-600 hover:bg-pink-700 text-white">Log</Button>
          </div>

          <div className="space-y-2 mt-4">
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Recent Logs</h4>
            {cycleLogs.length === 0 ? (
              <p className="text-xs text-gray-400 dark:text-gray-500">No symptoms logged yet.</p>
            ) : (
              <ul className="space-y-2">
                {cycleLogs.map(log => (
                  <li key={log.id} className="text-sm bg-gray-50 dark:bg-gray-800/50 p-2 rounded border border-gray-100 dark:border-gray-800 flex justify-between dark:text-gray-300">
                    <span>{log.symptom}</span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      {log.timestamp ? new Date(log.timestamp.toDate()).toLocaleDateString() : 'Just now'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <Button 
              variant="outline" 
              className="w-full text-pink-600 dark:text-pink-400 border-pink-200 dark:border-pink-800 hover:bg-pink-50 dark:hover:bg-pink-900/20 flex items-center justify-center" 
              onClick={() => window.open('https://arshad-shah1.github.io/OvaSyncHealth/', '_blank')}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Open OvaSync Health Portal
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
