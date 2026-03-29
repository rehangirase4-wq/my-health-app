import React, { useState } from 'react';
import { useVitals } from '../contexts/VitalsContext';
import { useDevice } from '../contexts/DeviceContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dumbbell, Apple, Activity, Sparkles, Loader2, Music } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

export default function Fitness() {
  const { vitals } = useDevice();
  const [activeTab, setActiveTab] = useState<'workout' | 'nutrition' | 'music'>('workout');
  const [aiPlan, setAiPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateAIPlan = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: (import.meta as any).env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '' });
      
      const prompt = `
        Act as an expert fitness and nutrition coach.
        The user has the following current vitals:
        - Heart Rate: ${vitals.hr} bpm
        - SpO2: ${vitals.spo2}%
        - Glucose: ${vitals.glucose} mg/dL
        
        Please generate a personalized daily wellness plan including:
        1. A short Yoga routine (3-4 poses) suitable for their vitals.
        2. A Gym/Workout training suggestion (Cardio/Strength).
        3. A healthy food chart (Breakfast, Lunch, Dinner) focusing on stabilizing glucose and overall health.
        
        Format the response in clean, readable Markdown with clear headings and bullet points. Keep it concise but informative.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setAiPlan(response.text || "Could not generate plan. Please try again.");
    } catch (error) {
      console.error("Error generating AI plan:", error);
      setAiPlan("Error connecting to AI service. Please check your API key and internet connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Fitness & Nutrition</h1>
        <Dumbbell className="text-blue-600 dark:text-blue-400" size={28} />
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('workout')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2.5 text-sm font-medium rounded-lg transition-colors ${
            activeTab === 'workout' ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Activity size={18} />
          <span>Workout & Yoga</span>
        </button>
        <button
          onClick={() => setActiveTab('nutrition')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2.5 text-sm font-medium rounded-lg transition-colors ${
            activeTab === 'nutrition' ? 'bg-white dark:bg-gray-700 text-green-600 dark:text-green-400 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Apple size={18} />
          <span className="hidden sm:inline">Food Chart</span>
        </button>
        <button
          onClick={() => setActiveTab('music')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2.5 text-sm font-medium rounded-lg transition-colors ${
            activeTab === 'music' ? 'bg-white dark:bg-gray-700 text-purple-600 dark:text-purple-400 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Music size={18} />
          <span className="hidden sm:inline">Relaxation</span>
        </button>
      </div>

      {/* AI Personalized Plan Generator */}
      <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border-indigo-100 dark:border-indigo-800">
        <CardContent className="p-5">
          <div className="flex items-start space-x-4">
            <div className="bg-indigo-100 dark:bg-indigo-900/50 p-3 rounded-full">
              <Sparkles className="text-indigo-600 dark:text-indigo-400" size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-indigo-900 dark:text-indigo-100">AI Personalized Plan</h3>
              <p className="text-sm text-indigo-700 dark:text-indigo-300 mt-1 mb-3">
                Get a custom yoga, gym, and diet plan based on your real-time vitals (HR: {vitals.hr}, Glucose: {vitals.glucose}).
              </p>
              <Button 
                onClick={generateAIPlan} 
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white w-full sm:w-auto"
              >
                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : 'Generate My Plan'}
              </Button>
            </div>
          </div>
          
          {aiPlan && (
            <div className="mt-5 pt-5 border-t border-indigo-200 dark:border-indigo-800/50 prose prose-sm prose-indigo dark:prose-invert max-w-none">
              <div dangerouslySetInnerHTML={{ __html: aiPlan.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Static Content based on Tab */}
      {activeTab === 'workout' ? (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center space-x-2">
                <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 p-1.5 rounded-lg">🧘‍♀️</span>
                <span className="dark:text-white">Yoga for Wellness</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                <h4 className="font-semibold text-gray-900 dark:text-white">Surya Namaskar (Sun Salutation)</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Improves blood circulation, helps in weight management, and regulates menstrual cycles (beneficial for PCOS).</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                <h4 className="font-semibold text-gray-900 dark:text-white">Bhujangasana (Cobra Pose)</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Strengthens the spine, stimulates abdominal organs, and helps relieve stress and fatigue.</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                <h4 className="font-semibold text-gray-900 dark:text-white">Baddha Konasana (Butterfly Pose)</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Excellent for reproductive health, opens up pelvic region, and reduces menstrual discomfort.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center space-x-2">
                <span className="bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400 p-1.5 rounded-lg">🏋️‍♂️</span>
                <span className="dark:text-white">Gym Training Guidelines</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-orange-500 flex-shrink-0"></div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Cardio (150 mins/week)</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Brisk walking, cycling, or swimming. Helps improve insulin sensitivity and heart health.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-orange-500 flex-shrink-0"></div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Strength Training (2-3 days/week)</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Focus on major muscle groups. Builds lean muscle mass which helps burn more calories at rest.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-orange-500 flex-shrink-0"></div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">HIIT (1-2 days/week)</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">High-Intensity Interval Training. Great for fat loss and improving cardiovascular fitness quickly.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : activeTab === 'music' ? (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center space-x-2">
                <span className="bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 p-1.5 rounded-lg">🎵</span>
                <span className="dark:text-white">Healing & Relaxation Music</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Listening to calming music can lower heart rate, reduce stress, and improve sleep quality.</p>
              
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Deep Sleep & Recovery</h4>
                <audio controls className="w-full rounded-lg outline-none">
                  <source src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" type="audio/mpeg" />
                  Your browser does not support the audio element.
                </audio>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Meditation & Focus</h4>
                <audio controls className="w-full rounded-lg outline-none">
                  <source src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" type="audio/mpeg" />
                  Your browser does not support the audio element.
                </audio>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Stress Relief</h4>
                <audio controls className="w-full rounded-lg outline-none">
                  <source src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" type="audio/mpeg" />
                  Your browser does not support the audio element.
                </audio>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center space-x-2">
                <span className="bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 p-1.5 rounded-lg">🥗</span>
                <span className="dark:text-white">Healthy Food Chart</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-l-4 border-green-500 pl-4 py-1">
                <h4 className="font-bold text-gray-900 dark:text-white">Breakfast (8:00 AM)</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-400 mt-1 list-disc list-inside">
                  <li>Oatmeal with chia seeds and berries</li>
                  <li>2 Boiled eggs or Paneer bhurji</li>
                  <li>Green tea or black coffee (no sugar)</li>
                </ul>
              </div>
              <div className="border-l-4 border-yellow-500 pl-4 py-1">
                <h4 className="font-bold text-gray-900 dark:text-white">Lunch (1:00 PM)</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-400 mt-1 list-disc list-inside">
                  <li>1 bowl of mixed vegetable salad</li>
                  <li>2 Multigrain rotis or 1 cup brown rice</li>
                  <li>1 bowl Dal (lentils) or lean chicken/fish</li>
                  <li>1 cup low-fat yogurt</li>
                </ul>
              </div>
              <div className="border-l-4 border-purple-500 pl-4 py-1">
                <h4 className="font-bold text-gray-900 dark:text-white">Evening Snack (5:00 PM)</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-400 mt-1 list-disc list-inside">
                  <li>Handful of roasted makhana or almonds</li>
                  <li>1 fresh fruit (Apple, Papaya, or Orange)</li>
                </ul>
              </div>
              <div className="border-l-4 border-blue-500 pl-4 py-1">
                <h4 className="font-bold text-gray-900 dark:text-white">Dinner (8:00 PM)</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-400 mt-1 list-disc list-inside">
                  <li>Light soup (tomato or clear vegetable)</li>
                  <li>Grilled chicken/tofu with sautéed veggies</li>
                  <li>Avoid heavy carbs late at night</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-red-600 dark:text-red-400 flex items-center space-x-2">
                <span className="bg-red-100 dark:bg-red-900/20 p-1.5 rounded-lg">⚠️</span>
                <span>Foods to Avoid</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-full text-sm border border-red-100 dark:border-red-800">Refined Sugar</span>
                <span className="px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-full text-sm border border-red-100 dark:border-red-800">Processed Foods</span>
                <span className="px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-full text-sm border border-red-100 dark:border-red-800">White Bread/Pasta</span>
                <span className="px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-full text-sm border border-red-100 dark:border-red-800">Sugary Drinks</span>
                <span className="px-3 py-1 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-full text-sm border border-red-100 dark:border-red-800">Excessive Dairy (for PCOS)</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
