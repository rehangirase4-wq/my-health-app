import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Minus, Droplets, CalendarDays, Info } from 'lucide-react';
import { format, addDays, subDays, differenceInDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, addMonths, subMonths, eachDayOfInterval, isWithinInterval } from 'date-fns';

interface PeriodConfig {
  lastPeriodDate: string;
  cycleLength: number;
  periodLength: number;
}

export default function PeriodTracker() {
  const { user } = useAuth();
  const [config, setConfig] = useState<PeriodConfig>({
    lastPeriodDate: format(new Date(), 'yyyy-MM-dd'),
    cycleLength: 28,
    periodLength: 5
  });
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (!user) return;

    const docRef = doc(db, `users/${user.uid}/config/period`);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setConfig(docSnap.data() as PeriodConfig);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const updateConfig = async (newConfig: Partial<PeriodConfig>) => {
    if (!user) return;
    const updated = { ...config, ...newConfig };
    setConfig(updated);
    try {
      await setDoc(doc(db, `users/${user.uid}/config/period`), updated);
    } catch (error) {
      console.error("Error updating period config:", error);
    }
  };

  const lastDate = new Date(config.lastPeriodDate);
  const nextDate = addDays(lastDate, config.cycleLength);
  const today = new Date();
  
  // Calculate days until next period
  const daysUntil = differenceInDays(nextDate, today);
  
  // Calculate current day of cycle
  const dayOfCycle = (differenceInDays(today, lastDate) % config.cycleLength) + 1;

  const getPhase = (day: number) => {
    if (day >= 1 && day <= config.periodLength) return { name: 'Menstrual Phase', color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30' };
    if (day > config.periodLength && day < 14) return { name: 'Follicular Phase', color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' };
    if (day === 14) return { name: 'Ovulation Phase', color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' };
    if (day > 14) return { name: 'Luteal Phase', color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/30' };
    return { name: 'Follicular Phase', color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' };
  };

  // Proliferative phase is roughly day 6 to 14
  const isProliferative = dayOfCycle >= 6 && dayOfCycle <= 14;

  const currentPhase = getPhase(dayOfCycle);

  // Calendar logic
  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between px-2 mb-4">
        <h3 className="text-lg font-bold dark:text-white">{format(currentMonth, 'MMMM yyyy')}</h3>
        <div className="flex space-x-2">
          <Button variant="outline" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
            <ChevronLeft size={20} />
          </Button>
          <Button variant="outline" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            <ChevronRight size={20} />
          </Button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <div className="grid grid-cols-7 mb-2">
        {days.map(day => (
          <div key={day} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = day;
        
        // Check if day is in period
        const diff = differenceInDays(cloneDay, lastDate);
        const cycleDay = (diff % config.cycleLength + config.cycleLength) % config.cycleLength + 1;
        const isPeriod = cycleDay >= 1 && cycleDay <= config.periodLength;
        const isOvulation = cycleDay === 14;

        days.push(
          <div
            key={day.toString()}
            className={`relative h-12 flex items-center justify-center text-sm transition-all
              ${!isSameMonth(day, monthStart) ? 'text-gray-300 dark:text-gray-600' : 'text-gray-900 dark:text-white'}
              ${isSameDay(day, today) ? 'font-bold' : ''}
            `}
          >
            {isSameDay(day, today) && (
              <div className="absolute inset-1 border-2 border-blue-500 rounded-full"></div>
            )}
            {isPeriod && (
              <div className="absolute inset-1 bg-red-500/20 rounded-full"></div>
            )}
            {isOvulation && (
              <div className="absolute inset-1 bg-purple-500/20 rounded-full"></div>
            )}
            <span className="relative z-10">{format(day, 'd')}</span>
            {isPeriod && <div className="absolute bottom-1 w-1 h-1 bg-red-500 rounded-full"></div>}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div>{rows}</div>;
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading...</div>;
  }

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="bg-teal-600 dark:bg-teal-800 -mx-4 -mt-4 p-6 text-white shadow-lg">
        <h2 className="text-2xl font-bold">Period Cycle Tracker</h2>
        <div className="mt-8 text-center">
          <div className="text-6xl font-black">{daysUntil > 0 ? daysUntil : 0}</div>
          <div className="text-xl opacity-90 mt-2">days until next period</div>
        </div>
      </div>

      <div className="px-1 space-y-6">
        {/* Current Status */}
        <Card className="border-none shadow-md bg-white dark:bg-gray-900">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`p-3 rounded-2xl ${currentPhase.bg}`}>
                  <Droplets className={currentPhase.color} size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Current Phase</p>
                  <p className={`text-lg font-bold ${currentPhase.color}`}>{currentPhase.name}</p>
                </div>
              </div>
              {isProliferative && (
                <div className="bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full border border-blue-100 dark:border-blue-800">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Proliferative</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Last Period Date */}
        <Card className="border-none shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold flex items-center">
              <CalendarIcon className="mr-2 text-teal-600" size={20} />
              Last Period Date
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl flex items-center justify-between">
              <span className="font-medium text-gray-700 dark:text-gray-200">
                {format(lastDate, 'MMMM d, yyyy')}
              </span>
              <Input 
                type="date" 
                className="w-auto border-none bg-transparent focus:ring-0 text-teal-600 font-bold"
                value={config.lastPeriodDate}
                onChange={(e) => updateConfig({ lastPeriodDate: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Cycle Length */}
        <Card className="border-none shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold flex items-center">
              <CalendarDays className="mr-2 text-teal-600" size={20} />
              Cycle Length
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <Button 
              variant="outline" 
              size="icon" 
              className="rounded-full h-12 w-12 border-teal-100 dark:border-teal-900"
              onClick={() => updateConfig({ cycleLength: Math.max(20, config.cycleLength - 1) })}
            >
              <Minus size={20} className="text-teal-600" />
            </Button>
            <div className="bg-teal-50 dark:bg-teal-900/30 px-8 py-3 rounded-2xl">
              <span className="text-3xl font-black text-teal-700 dark:text-teal-400">{config.cycleLength}</span>
              <span className="ml-2 text-teal-600 dark:text-teal-500 font-medium">days</span>
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              className="rounded-full h-12 w-12 border-teal-100 dark:border-teal-900"
              onClick={() => updateConfig({ cycleLength: Math.min(45, config.cycleLength + 1) })}
            >
              <Plus size={20} className="text-teal-600" />
            </Button>
          </CardContent>
        </Card>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="border-none shadow-md">
            <CardContent className="p-4 text-center">
              <Droplets className="mx-auto mb-2 text-red-500" size={24} />
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Last Period</p>
              <p className="text-lg font-black text-gray-900 dark:text-white mt-1">{format(lastDate, 'MMM d')}</p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-md">
            <CardContent className="p-4 text-center">
              <CalendarIcon className="mx-auto mb-2 text-teal-500" size={24} />
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">Next Period</p>
              <p className="text-lg font-black text-gray-900 dark:text-white mt-1">{format(nextDate, 'MMM d')}</p>
            </CardContent>
          </Card>
        </div>

        {/* Calendar */}
        <Card className="border-none shadow-md overflow-hidden">
          <CardContent className="p-4">
            {renderHeader()}
            {renderDays()}
            {renderCells()}
          </CardContent>
          <div className="bg-gray-50 dark:bg-gray-800 p-3 flex justify-around text-[10px] uppercase font-bold tracking-tighter text-gray-500 border-t dark:border-gray-700">
            <div className="flex items-center"><div className="w-2 h-2 bg-red-500 rounded-full mr-1"></div> Period</div>
            <div className="flex items-center"><div className="w-2 h-2 bg-purple-500 rounded-full mr-1"></div> Ovulation</div>
            <div className="flex items-center"><div className="w-2 h-2 border border-blue-500 rounded-full mr-1"></div> Today</div>
          </div>
        </Card>

        {/* Phase Info */}
        <Card className="border-none shadow-md bg-teal-50 dark:bg-teal-900/20">
          <CardContent className="p-4 flex items-start space-x-3">
            <Info className="text-teal-600 dark:text-teal-400 mt-0.5" size={20} />
            <div>
              <h4 className="font-bold text-teal-900 dark:text-teal-100">About {currentPhase.name}</h4>
              <p className="text-sm text-teal-800 dark:text-teal-300 mt-1">
                {currentPhase.name === 'Menstrual Phase' && "Your period has started. Focus on rest and hydration."}
                {currentPhase.name === 'Follicular Phase' && "Estrogen levels are rising. You might feel more energetic."}
                {currentPhase.name === 'Ovulation Phase' && "The most fertile time of your cycle. High energy levels."}
                {currentPhase.name === 'Luteal Phase' && "Progesterone is high. You might experience PMS symptoms."}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
