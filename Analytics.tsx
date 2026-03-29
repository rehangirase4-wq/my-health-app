import React from 'react';
import { useVitals } from '../contexts/VitalsContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { Download, FileText, Activity } from 'lucide-react';

export default function Analytics() {
  const { history } = useVitals();

  const formattedData = history.map(item => ({
    ...item,
    time: item.timestamp ? format(item.timestamp.toDate(), 'HH:mm:ss') : ''
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col space-y-1">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Health Report</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Historical data & analytics</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()} className="text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/30">
          <Download size={16} className="mr-2" /> Download
        </Button>
      </div>

      {history.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-gray-500 dark:text-gray-400">
            No data available yet. Please connect your patch.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-100 dark:border-blue-800">
            <CardContent className="p-4 flex items-center space-x-4">
              <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full text-blue-600 dark:text-blue-400">
                <FileText size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 dark:text-white">Comprehensive Report</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  Based on your recent vitals, your overall health metrics are stable. 
                  Continue monitoring and follow the suggested fitness plan.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="p-4 pb-0">
              <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">Heart Rate (bpm)</CardTitle>
            </CardHeader>
            <CardContent className="p-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
                  <XAxis dataKey="time" tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                  <YAxis domain={['dataMin - 10', 'dataMax + 10']} tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', color: '#F3F4F6' }} />
                  <Line type="monotone" dataKey="hr" stroke="#ef4444" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="p-4 pb-0">
              <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">SpO2 (%)</CardTitle>
            </CardHeader>
            <CardContent className="p-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
                  <XAxis dataKey="time" tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                  <YAxis domain={[90, 100]} tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', color: '#F3F4F6' }} />
                  <Line type="monotone" dataKey="spo2" stroke="#3b82f6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="p-4 pb-0">
              <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">Glucose (mg/dL)</CardTitle>
            </CardHeader>
            <CardContent className="p-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
                  <XAxis dataKey="time" tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                  <YAxis domain={['dataMin - 20', 'dataMax + 20']} tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', color: '#F3F4F6' }} />
                  <Line type="monotone" dataKey="glucose" stroke="#a855f7" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
