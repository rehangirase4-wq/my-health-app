import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Activity, BarChart2, Droplet, Brain, User, AlertTriangle, MapPin, X, Dumbbell, Moon, Sun, CalendarDays } from 'lucide-react';
import { useDevice } from '../contexts/DeviceContext';
import { useVitals } from '../contexts/VitalsContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '../components/ui/button';

export default function Layout() {
  const { btConnected, mqttConnected, batteryLevel } = useDevice();
  const { triggerSOS, sosStatus, clearSOS } = useVitals();
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-950 relative transition-colors duration-200">
      {/* Top App Bar */}
      <header className="bg-white dark:bg-gray-900 shadow-sm px-4 py-3 flex justify-between items-center z-10 border-b dark:border-gray-800 transition-colors duration-200">
        <div className="flex items-center space-x-2">
          <h1 className="text-xl font-bold text-teal-600 dark:text-teal-400">OvaSync</h1>
        </div>
        <div className="flex items-center space-x-3 text-sm">
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <div className="flex items-center space-x-1">
            <span className={`w-2 h-2 rounded-full ${btConnected ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}></span>
            <span className="text-gray-600 dark:text-gray-400 hidden sm:inline">BT</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className={`w-2 h-2 rounded-full ${mqttConnected ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}></span>
            <span className="text-gray-600 dark:text-gray-400 hidden sm:inline">MQTT</span>
          </div>
          <div className="text-gray-600 dark:text-gray-400 font-medium">
            {Math.round(batteryLevel)}% 🔋
          </div>
          <Button 
            variant="destructive" 
            size="sm" 
            onClick={() => triggerSOS('manual')}
            className="bg-red-600 hover:bg-red-700 text-white font-bold animate-pulse shadow-lg"
          >
            SOS
          </Button>
        </div>
      </header>

      {/* SOS Modal Overlay */}
      {sosStatus && sosStatus.active && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-6 w-full max-w-sm space-y-4 border-t-8 border-red-600 animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-2 text-red-600 dark:text-red-500">
                <AlertTriangle size={28} className="animate-bounce" />
                <h2 className="text-2xl font-black uppercase tracking-wider">SOS Active</h2>
              </div>
              <button onClick={clearSOS} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-full p-1">
                <X size={20} />
              </button>
            </div>
            
            <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-xl border border-red-100 dark:border-red-900/50 space-y-3">
              <p className="text-red-800 dark:text-red-400 font-medium">
                {sosStatus.type === 'auto' 
                  ? "Critical vitals detected! Auto-SOS triggered." 
                  : "Emergency SOS triggered manually."}
              </p>
              
              <div className="flex items-start space-x-2 text-sm text-red-700 dark:text-red-300 bg-white dark:bg-gray-800 p-3 rounded-lg border border-red-100 dark:border-red-900/50">
                <MapPin size={18} className="mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold">Live Location Sent</p>
                  <p className="font-mono text-xs mt-1">
                    {sosStatus.lat !== 0 ? `${sosStatus.lat.toFixed(5)}, ${sosStatus.lng.toFixed(5)}` : 'Location unavailable'}
                  </p>
                </div>
              </div>
            </div>
            
            <Button onClick={clearSOS} className="w-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-800 dark:hover:bg-gray-700 text-white h-12 text-lg">
              Dismiss Alert
            </Button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 pb-20">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex justify-around py-2 z-20 pb-safe transition-colors duration-200">
        <NavLink to="/" className={({ isActive }) => `flex flex-col items-center ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
          <Activity size={22} />
          <span className="text-[10px] mt-1">Vitals</span>
        </NavLink>
        <NavLink to="/analytics" className={({ isActive }) => `flex flex-col items-center ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
          <BarChart2 size={22} />
          <span className="text-[10px] mt-1">Analytics</span>
        </NavLink>
        <NavLink to="/delivery" className={({ isActive }) => `flex flex-col items-center ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
          <Droplet size={22} />
          <span className="text-[10px] mt-1">Pump</span>
        </NavLink>
        <NavLink to="/fitness" className={({ isActive }) => `flex flex-col items-center ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
          <Dumbbell size={22} />
          <span className="text-[10px] mt-1">Fitness</span>
        </NavLink>
        <NavLink to="/period-tracker" className={({ isActive }) => `flex flex-col items-center ${isActive ? 'text-teal-600 dark:text-teal-400' : 'text-gray-500 dark:text-gray-400'}`}>
          <CalendarDays size={22} />
          <span className="text-[10px] mt-1">Cycle</span>
        </NavLink>
        <NavLink to="/ai" className={({ isActive }) => `flex flex-col items-center ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
          <Brain size={22} />
          <span className="text-[10px] mt-1">Insights</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `flex flex-col items-center ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
          <User size={22} />
          <span className="text-[10px] mt-1">Profile</span>
        </NavLink>
      </nav>
    </div>
  );
}
