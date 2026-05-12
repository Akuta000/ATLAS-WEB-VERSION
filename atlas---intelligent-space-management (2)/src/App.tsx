import React, { useState, useEffect } from 'react';
import { PhoneFrame } from './components/PhoneFrame';
import { BottomNav, TabType } from './components/BottomNav';
import { SplashScreen } from './screens/SplashScreen';
import { LoginScreen } from './screens/LoginScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MapScreen } from './screens/MapScreen';
import { ScanScreen } from './screens/ScanScreen';
import { LogScreen } from './screens/LogScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { TestScanScreen } from './screens/TestScanScreen';
import { User, LogEntry } from './types';
import { AnimatePresence, motion } from 'motion/react';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'splash' | 'login' | 'main' | 'test-scan'>('splash');
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const handleGetStarted = () => {
    setCurrentScreen('login');
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      // Admin could potentially start elsewhere, but let's stick to main
      setCurrentScreen('main');
    } else {
      setCurrentScreen('main');
    }
  };

  const handleOpenTestScan = () => {
    setCurrentScreen('test-scan');
  };

  const handleRoomSelect = (roomId: string) => {
    setSelectedRoomId(roomId);
    setActiveTab('scan');
  };

  const addLog = (log: LogEntry) => {
    setLogs(prev => [log, ...prev]);
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'home': return <HomeScreen user={currentUser} onRoomSelect={handleRoomSelect} />;
      case 'map': return <MapScreen onRoomSelect={handleRoomSelect} />;
      case 'scan': return <ScanScreen user={currentUser} setUser={setCurrentUser} addLog={addLog} initialRoomId={selectedRoomId} clearInitialRoom={() => setSelectedRoomId(null)} />;
      case 'log': return <LogScreen user={currentUser} logs={logs} />;
      case 'profile': return <ProfileScreen user={currentUser} setUser={setCurrentUser} onLogout={() => setCurrentScreen('splash')} onOpenTestScan={handleOpenTestScan} />;
      default: return <HomeScreen user={currentUser} onRoomSelect={handleRoomSelect} />;
    }
  };

  return (
    <PhoneFrame className="font-sans">
      <AnimatePresence mode="wait">
        {currentScreen === 'splash' && (
          <motion.div
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1"
          >
            <SplashScreen onGetStarted={handleGetStarted} />
          </motion.div>
        )}

        {currentScreen === 'login' && (
          <motion.div
            key="login"
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className="flex-1"
          >
            <LoginScreen onLogin={handleLogin} onBack={() => setCurrentScreen('splash')} />
          </motion.div>
        )}

        {currentScreen === 'main' && (
          <motion.div
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col h-full bg-bg"
          >
            <div className="flex-1 overflow-hidden">
              {renderTab()}
            </div>
            <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
          </motion.div>
        )}

        {currentScreen === 'test-scan' && (
          <motion.div
            key="test-scan"
            initial={{ y: 500, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 500, opacity: 0 }}
            className="flex-1"
          >
            <TestScanScreen onBack={() => setCurrentScreen('main')} />
          </motion.div>
        )}
      </AnimatePresence>
    </PhoneFrame>
  );
}
