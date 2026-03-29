import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { User, LogOut, FileText, Settings, ExternalLink } from 'lucide-react';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Profile</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Manage your account and medical history</p>
      </div>

      <Card>
        <CardContent className="p-6 flex items-center space-x-4">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-full h-full rounded-full" referrerPolicy="no-referrer" />
            ) : (
              <User size={32} />
            )}
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{user?.displayName || 'User'}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <Button variant="outline" className="w-full justify-start h-12 px-4 dark:text-gray-200" onClick={() => navigate('/history')}>
          <FileText className="mr-3 h-5 w-5 text-gray-500 dark:text-gray-400" />
          Medical History
        </Button>
        <Button variant="outline" className="w-full justify-start h-12 px-4 dark:text-gray-200">
          <Settings className="mr-3 h-5 w-5 text-gray-500 dark:text-gray-400" />
          App Settings
        </Button>
        <Button variant="outline" className="w-full justify-start h-12 px-4 dark:text-gray-200" onClick={() => window.open('https://arshad-shah1.github.io/OvaSyncHealth/', '_blank')}>
          <ExternalLink className="mr-3 h-5 w-5 text-pink-500 dark:text-pink-400" />
          OvaSync Health Portal
        </Button>
        <Button variant="destructive" className="w-full justify-start h-12 px-4 mt-8" onClick={logout}>
          <LogOut className="mr-3 h-5 w-5" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
