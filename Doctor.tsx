import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Calendar, MessageCircle, Phone, Star, User, CheckCircle2, MapPin } from 'lucide-react';

const DOCTORS = [
  { id: 1, name: 'Dr. Sarah Jenkins', specialty: 'Endocrinologist', rating: 4.9, experience: '12 Years', available: 'Today', image: 'https://i.pravatar.cc/150?img=47' },
  { id: 2, name: 'Dr. Rajesh Kumar', specialty: 'Cardiologist', rating: 4.8, experience: '15 Years', available: 'Tomorrow', image: 'https://i.pravatar.cc/150?img=11' },
  { id: 3, name: 'Dr. Emily Chen', specialty: 'Gynecologist', rating: 4.9, experience: '8 Years', available: 'Today', image: 'https://i.pravatar.cc/150?img=44' },
];

export default function Doctor() {
  const [booking, setBooking] = useState<number | null>(null);
  const [success, setSuccess] = useState(false);

  const handleBook = (id: number) => {
    setBooking(id);
    setTimeout(() => {
      setBooking(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col space-y-2">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Consult a Doctor</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Book an appointment or get live consultation</p>
      </div>

      {success && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 p-4 rounded-xl flex items-center space-x-3">
          <CheckCircle2 className="text-green-500" />
          <div>
            <p className="font-bold">Appointment Confirmed!</p>
            <p className="text-sm">The doctor's clinic will contact you shortly.</p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {DOCTORS.map(doc => (
          <Card key={doc.id} className="overflow-hidden border-gray-200 dark:border-gray-800">
            <CardContent className="p-0">
              <div className="p-4 flex items-start space-x-4">
                <img src={doc.image} alt={doc.name} className="w-16 h-16 rounded-full object-cover border-2 border-gray-100 dark:border-gray-800" referrerPolicy="no-referrer" />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-lg">{doc.name}</h3>
                      <p className="text-blue-600 dark:text-blue-400 font-medium text-sm">{doc.specialty}</p>
                    </div>
                    <div className="flex items-center space-x-1 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-lg">
                      <Star size={14} className="text-orange-500 fill-orange-500" />
                      <span className="text-xs font-bold text-orange-700 dark:text-orange-400">{doc.rating}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                    <span className="flex items-center"><User size={12} className="mr-1" /> {doc.experience}</span>
                    <span className="flex items-center"><Calendar size={12} className="mr-1" /> {doc.available}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-800/50 p-3 flex space-x-2 border-t border-gray-100 dark:border-gray-800">
                <Button 
                  variant="outline" 
                  className="flex-1 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700"
                  onClick={() => window.location.href = `tel:+1234567890`}
                >
                  <Phone size={16} className="mr-2" /> Call
                </Button>
                <Button 
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => handleBook(doc.id)}
                  disabled={booking === doc.id}
                >
                  {booking === doc.id ? 'Booking...' : 'Book Visit'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-100 dark:border-blue-800 mt-6">
        <CardContent className="p-5 flex items-center space-x-4">
          <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full text-blue-600 dark:text-blue-400">
            <MessageCircle size={24} />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 dark:text-white">Live Chat Consultation</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Chat with an available general physician instantly.</p>
          </div>
          <Button className="bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-gray-700">
            Start Chat
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
