
import React, { useState, useEffect } from 'react';

interface SettingsViewProps {
  onRequestPermission: () => Promise<boolean>;
  onClearHistory: () => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ onRequestPermission, onClearHistory }) => {
  const [notifyEnabled, setNotifyEnabled] = useState(false);

  useEffect(() => {
    if ('Notification' in window) {
      setNotifyEnabled(Notification.permission === 'granted');
    }
  }, []);

  const handleToggleNotify = async () => {
    if (!notifyEnabled) {
      const granted = await onRequestPermission();
      setNotifyEnabled(granted);
    } else {
      setNotifyEnabled(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <header className="mb-8">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-xs text-[#F5F5DC]/50">Configure your JobPulse experience</p>
      </header>

      <section className="mb-8 space-y-4">
        <h2 className="text-[10px] uppercase tracking-[0.2em] text-[#F5F5DC]/40 font-bold px-1">Notifications</h2>
        <div className="bg-[#1a1a1a] rounded-3xl p-4 divide-y divide-[#F5F5DC]/5">
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="font-semibold">Push Notifications</p>
              <p className="text-[11px] text-[#F5F5DC]/40">Alert as soon as jobs are found</p>
            </div>
            <button
              onClick={handleToggleNotify}
              className={`w-12 h-6 rounded-full transition-all relative ${notifyEnabled ? 'bg-[#F5F5DC]' : 'bg-[#121212] border border-[#F5F5DC]/20'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full transition-all ${notifyEnabled ? 'right-1 bg-[#121212]' : 'left-1 bg-[#F5F5DC]/40'}`}></div>
            </button>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="font-semibold">Filter Strictness</p>
              <p className="text-[11px] text-[#F5F5DC]/40">Using AI to analyze JDs</p>
            </div>
            <span className="text-xs font-bold opacity-60">Max</span>
          </div>
        </div>
      </section>

      <section className="mb-8 space-y-4">
        <h2 className="text-[10px] uppercase tracking-[0.2em] text-[#F5F5DC]/40 font-bold px-1">System</h2>
        <div className="bg-[#1a1a1a] rounded-3xl p-4 divide-y divide-[#F5F5DC]/5">
          <div className="flex items-center justify-between py-3">
            <p className="font-semibold">Background Sync</p>
            <span className="text-xs text-green-500 font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              Active
            </span>
          </div>
          <div className="flex items-center justify-between py-3">
            <p className="font-semibold">Frequency</p>
            <span className="text-xs font-bold text-[#F5F5DC] bg-[#F5F5DC]/10 px-2 py-1 rounded-md">Every 5 min</span>
          </div>
          <button
            onClick={onClearHistory}
            className="w-full text-left py-3 text-red-500 font-bold text-sm active:opacity-50 transition-opacity"
          >
            Clear Search History
          </button>
        </div>
      </section>

      <div className="text-center mt-12">
        <div className="w-16 h-16 bg-[#1a1a1a] rounded-2xl mx-auto mb-4 border border-[#F5F5DC]/10 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-4 border-[#F5F5DC] border-t-transparent animate-spin"></div>
        </div>
        <p className="text-lg font-bold">JobPulse</p>
        <p className="text-[10px] text-[#F5F5DC]/30 uppercase tracking-[0.3em]">Built for the Hunt</p>
      </div>
    </div>
  );
};

export default SettingsView;
