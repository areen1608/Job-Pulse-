
import React, { useState, useEffect, useCallback } from 'react';
import { JobMonitor, JobPosting, AppTab, JobFilters } from './types';
import { checkJobsWithGemini } from './services/geminiService';

// Components
import Dashboard from './components/Dashboard';
import MonitorsList from './components/MonitorsList';
import NotificationsView from './components/NotificationsView';
import SettingsView from './components/SettingsView';
import NavigationBar from './components/NavigationBar';
import Onboarding from './components/Onboarding';

const App: React.FC = () => {
  const [hasOnboarded, setHasOnboarded] = useState<boolean>(() => {
    return localStorage.getItem('has_onboarded') === 'true';
  });

  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');

  const [monitors, setMonitors] = useState<JobMonitor[]>(() => {
    const saved = localStorage.getItem('job_monitors');
    return saved ? JSON.parse(saved) : [];
  });

  const [jobs, setJobs] = useState<JobPosting[]>(() => {
    const saved = localStorage.getItem('job_postings');
    return saved ? JSON.parse(saved) : [];
  });

  const [isScanning, setIsScanning] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('job_monitors', JSON.stringify(monitors));
  }, [monitors]);

  useEffect(() => {
    localStorage.setItem('job_postings', JSON.stringify(jobs));
  }, [jobs]);

  useEffect(() => {
    localStorage.setItem('has_onboarded', hasOnboarded.toString());
  }, [hasOnboarded]);

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) return false;

    if (Notification.permission === 'granted') return true;

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  };

  const triggerNotification = (job: JobPosting, filters: JobFilters) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        // Construct a strict proof string for the user
        const proof = `${filters.workType} • ${filters.experience} • ${filters.jobType}`;

        const notif = new Notification(`🎯 Perfect Match: ${job.title}`, {
          body: `${job.company}\n${proof}\n${job.summary || 'Tap to apply'}`,
          icon: 'https://ui-avatars.com/api/?name=JP&background=F5F5DC&color=121212&size=192&rounded=true&bold=true',
          tag: job.id,
          vibrate: [200, 100, 200, 100, 200],
          requireInteraction: true,
        } as any);

        notif.onclick = (e) => {
          e.preventDefault();
          window.open(job.url, '_blank');
          notif.close();
        };
      } catch (e) {
        console.error("Notification failed:", e);
      }
    }
  };

  const runScanningCycle = useCallback(async () => {
    if (isScanning || !hasOnboarded || monitors.length === 0) return;

    setIsScanning(true);
    console.log(`[${new Date().toLocaleTimeString()}] Starting strict filtering cycle...`);

    const activeMonitors = monitors.filter(m => m.isActive);
    let allNewJobs: JobPosting[] = [];

    try {
      for (const monitor of activeMonitors) {
        const foundJobs = await checkJobsWithGemini(monitor);
        // We trigger notification immediately per monitor to ensure the right filters are passed

        const existingIds = new Set(jobs.map(j => `${j.title.toLowerCase()}-${j.company.toLowerCase()}`));
        const uniqueNew = foundJobs.filter(j => !existingIds.has(`${j.title.toLowerCase()}-${j.company.toLowerCase()}`));

        if (uniqueNew.length > 0) {
          uniqueNew.forEach(job => triggerNotification(job, monitor.filters));
          allNewJobs = [...allNewJobs, ...uniqueNew];
        }

        setMonitors(prev => prev.map(m => m.id === monitor.id ? { ...m, lastChecked: Date.now() } : m));
      }

      if (allNewJobs.length > 0) {
        setJobs(prev => {
          const combined = [...allNewJobs, ...prev];
          // Keep deduplication strict based on URL or Title+Company
          const unique = Array.from(new Map(combined.map(item => [item.url, item])).values());
          return unique.slice(0, 50);
        });
      }
    } catch (error) {
      console.error("Scanning cycle failed:", error);
    } finally {
      setIsScanning(false);
    }
  }, [monitors, isScanning, hasOnboarded, jobs]);

  useEffect(() => {
    if (!hasOnboarded) return;

    runScanningCycle();

    const timer = setInterval(() => {
      runScanningCycle();
    }, 300000); // Every 5 minutes to avoid quota limits 

    return () => {
      clearInterval(timer);
    };
  }, [runScanningCycle, hasOnboarded]);

  const addMonitor = (url: string, platform: any, keywords: string, filters: JobFilters = { workType: 'Any', jobType: 'Any', experience: 'Any' }) => {
    const newMonitor: JobMonitor = {
      id: Date.now().toString(),
      url,
      platform,
      keywords,
      filters,
      isActive: true,
      lastChecked: Date.now()
    };
    setMonitors(prev => [newMonitor, ...prev]);
  };

  const deleteMonitor = (id: string) => {
    setMonitors(prev => prev.filter(m => m.id !== id));
  };

  const toggleMonitor = (id: string) => {
    setMonitors(prev => prev.map(m => m.id === id ? { ...m, isActive: !m.isActive } : m));
  };

  const markJobsAsRead = () => {
    setJobs(prev => prev.map(j => ({ ...j, isNew: false })));
  };

  const handleClearHistory = () => {
    setJobs([]);
    localStorage.removeItem('job_postings');
  };

  const handleOnboardingComplete = (newMonitors: JobMonitor[]) => {
    setMonitors(newMonitors);
    setHasOnboarded(true);
    requestNotificationPermission().then(granted => {
      if (granted) {
        new Notification("Strict Monitoring Active", {
          body: "We will only notify you for 100% matches.",
          icon: 'https://ui-avatars.com/api/?name=JP&background=F5F5DC&color=121212&size=192&rounded=true&bold=true'
        });
      }
    });
  };

  if (!hasOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="flex flex-col h-screen bg-[#121212] text-[#F5F5DC]">
      {/* Status Bar */}
      <div className="h-8 flex items-center justify-between px-4 text-[10px] opacity-60">
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${isScanning ? 'bg-green-500 animate-pulse' : 'bg-[#F5F5DC]/30'}`}></div>
          <span>Strict Monitor Active</span>
        </div>
        <div className="flex gap-2 items-center">
          {isScanning ? (
            <span className="text-green-500 font-medium">Filtering noise...</span>
          ) : (
            <span>Scanning in 1m</span>
          )}
          <span className="ml-2 font-mono">
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      <main className="flex-1 overflow-y-auto pb-24 px-4 pt-4">
        {activeTab === 'dashboard' && (
          <Dashboard
            jobs={jobs}
            isScanning={isScanning}
            onScanNow={runScanningCycle}
            monitors={monitors}
          />
        )}
        {activeTab === 'monitors' && (
          <MonitorsList
            monitors={monitors}
            onAdd={addMonitor}
            onDelete={deleteMonitor}
            onToggle={toggleMonitor}
          />
        )}
        {activeTab === 'notifications' && (
          <NotificationsView
            jobs={jobs}
            onMarkRead={markJobsAsRead}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsView
            onRequestPermission={requestNotificationPermission}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      <NavigationBar activeTab={activeTab} setActiveTab={setActiveTab} newCount={jobs.filter(j => j.isNew).length} />
    </div>
  );
};

export default App;
