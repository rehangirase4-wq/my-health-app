import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDevice } from '../contexts/DeviceContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Heart, Thermometer, Activity, Droplets, Zap, Battery, BatteryMedium, AlertTriangle, Stethoscope, FileText, CalendarDays } from 'lucide-react';

export default function Dashboard() {
  const { vitals, btConnected, mqttConnected, powerSavingMode, togglePowerSavingMode, autoMode, setAutoMode, connectBluetooth, disconnectBluetooth, connectMQTT, disconnectMQTT } = useDevice();
  const navigate = useNavigate();

  const isAbnormal = (type: string, value: number) => {
    switch(type) {
      case 'hr': return value > 100 || (value > 0 && value < 60);
      case 'temp': return value > 37.5 || (value > 0 && value < 36.0);
      case 'spo2': return value > 0 && value < 95;
      case 'glucose': return value > 140 || (value > 0 && value < 70);
      default: return false;
    }
  };

  const getRiskFactor = () => {
    let score = 0;
    if (vitals.hr > 100 || (vitals.hr > 0 && vitals.hr < 50)) score += 2;
    if (vitals.spo2 > 0 && vitals.spo2 < 95) score += 2;
    if (vitals.glucose > 140 || (vitals.glucose > 0 && vitals.glucose < 70)) score += 1;
    if (vitals.temp > 37.5) score += 1;

    if (score >= 4) return { level: 'High Risk', color: 'text-red-600', bg: 'bg-red-100', icon: <AlertTriangle className="text-red-600" /> };
    if (score >= 2) return { level: 'Moderate Risk', color: 'text-yellow-600', bg: 'bg-yellow-100', icon: <AlertTriangle className="text-yellow-600" /> };
    return { level: 'Low Risk', color: 'text-green-600', bg: 'bg-green-100', icon: <Activity className="text-green-600" /> };
  };

  const risk = getRiskFactor();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col space-y-1">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            Live Monitoring
            <span className="ml-3 relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Real-time data from SmartPatch</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate('/analytics')} className="text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/30">
          <FileText size={16} className="mr-1" /> Report
        </Button>
      </div>

      {/* Risk Factor Card */}
      <Card className={`border-l-4 ${risk.bg.replace('bg-', 'border-')} dark:bg-gray-800`}>
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full ${risk.bg} dark:bg-opacity-20`}>
              {risk.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Current Health Risk Factor</p>
              <p className={`text-lg font-bold ${risk.color}`}>{risk.level}</p>
            </div>
          </div>
          <Button size="sm" onClick={() => navigate('/doctor')} className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
            <Stethoscope size={16} className="mr-2" /> Consult Doctor
          </Button>
          <Button size="sm" onClick={() => navigate('/period-tracker')} className="bg-teal-600 hover:bg-teal-700 text-white shadow-sm">
            <CalendarDays size={16} className="mr-2" /> Cycle Tracker
          </Button>
        </CardContent>
      </Card>

      {/* Connection Controls */}
      <div className="grid grid-cols-2 gap-4">
        <Button 
          variant={btConnected ? "outline" : "default"} 
          onClick={btConnected ? disconnectBluetooth : connectBluetooth}
          className="w-full"
        >
          {btConnected ? "Disconnect BT" : "Connect BT Patch"}
        </Button>
        <Button 
          variant={mqttConnected ? "outline" : "default"} 
          onClick={mqttConnected ? disconnectMQTT : connectMQTT}
          className="w-full"
        >
          {mqttConnected ? "Disconnect MQTT" : "Connect Remote"}
        </Button>
        <Card className="col-span-2 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 border-gray-200 dark:border-gray-700">
          <CardContent className="p-4 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              {powerSavingMode ? <BatteryMedium className="text-green-600 dark:text-green-400" /> : <Battery className="text-blue-600 dark:text-blue-400" />}
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Power Saving Mode</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Reduces sampling rate to save battery</p>
              </div>
            </div>
            <button 
              onClick={togglePowerSavingMode}
              className={`w-12 h-6 rounded-full transition-colors relative ${powerSavingMode ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}
            >
              <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${powerSavingMode ? 'translate-x-6' : ''}`}></span>
            </button>
          </CardContent>
        </Card>
        <Card className="col-span-2 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-4 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <Activity className={autoMode ? "text-blue-600 dark:text-blue-400 animate-pulse" : "text-gray-400 dark:text-gray-500"} />
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Auto Drug Transfer</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Automatically delivers medication based on vitals</p>
              </div>
            </div>
            <button 
              onClick={() => setAutoMode(!autoMode)}
              className={`w-12 h-6 rounded-full transition-colors relative ${autoMode ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}`}
            >
              <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${autoMode ? 'translate-x-6' : ''}`}></span>
            </button>
          </CardContent>
        </Card>
      </div>

      {/* Vitals Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Card className={isAbnormal('hr', vitals.hr) ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''}>
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">Heart Rate</CardTitle>
            <Heart className={`h-4 w-4 ${isAbnormal('hr', vitals.hr) ? 'text-red-500' : 'text-red-400'}`} />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold dark:text-white">{vitals.hr || '--'} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">bpm</span></div>
          </CardContent>
        </Card>

        <Card className={isAbnormal('spo2', vitals.spo2) ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''}>
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">SpO2</CardTitle>
            <Droplets className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold dark:text-white">{vitals.spo2 || '--'} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">%</span></div>
          </CardContent>
        </Card>

        <Card className={isAbnormal('temp', vitals.temp) ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''}>
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">Temperature</CardTitle>
            <Thermometer className="h-4 w-4 text-orange-400" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold dark:text-white">{vitals.temp || '--'} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">°C</span></div>
          </CardContent>
        </Card>

        <Card className={isAbnormal('glucose', vitals.glucose) ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''}>
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">Glucose</CardTitle>
            <Activity className="h-4 w-4 text-purple-400" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold dark:text-white">{vitals.glucose || '--'} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">mg/dL</span></div>
          </CardContent>
        </Card>

        <Card className="col-span-2">
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">ECG (Simulated)</CardTitle>
            <Zap className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold dark:text-white">{vitals.ecg || '--'} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">mV</span></div>
            {/* A real app would draw an ECG wave on a canvas here */}
            <div className="h-10 w-full mt-2 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center overflow-hidden relative">
              {vitals.ecg > 0 ? (
                <div className="w-full h-full flex items-center">
                  <svg viewBox="0 0 100 20" className="w-full h-full stroke-blue-500 fill-none stroke-2">
                    <path d={`M0,10 L20,10 L25,5 L30,15 L35,10 L100,10`} className="animate-pulse" />
                  </svg>
                </div>
              ) : (
                <span className="text-xs text-gray-400 dark:text-gray-500">No Signal</span>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Alerts */}
      {(isAbnormal('hr', vitals.hr) || isAbnormal('spo2', vitals.spo2) || isAbnormal('temp', vitals.temp) || isAbnormal('glucose', vitals.glucose)) && (
        <div className="bg-red-100 dark:bg-red-900/30 border-l-4 border-red-500 p-4 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700 dark:text-red-400 font-medium">
                Abnormal vitals detected! Please check your health status or trigger medication.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
