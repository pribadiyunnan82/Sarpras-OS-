import React, { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';
import { NavSection } from './types/sarpras';
import { SarprasProvider, useSarpras } from './services/sarprasStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { AssetsView } from './components/AssetsView';
import { RoomsView } from './components/RoomsView';
import { LoansView } from './components/LoansView';
import { MaintenanceView } from './components/MaintenanceView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';

const THEME_KEY = 'sarpras_os_theme_v1';

function formatSyncErrorMessage(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed.error) {
        const op = parsed.operationType ? ` (${parsed.operationType}${parsed.path ? ` · ${parsed.path}` : ''})` : '';
        return `Sinkronisasi Cloud terkendala${op}: ${parsed.error}`;
      }
    } catch {
      // Fallback to raw message if not valid JSON
    }
  }
  return trimmed;
}

const SarprasWorkspace: React.FC = () => {
  const { syncError, clearSyncError, storageMode, refreshCloudData, enterLocalMode } = useSarpras();
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [sectionSearch, setSectionSearch] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem(THEME_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(THEME_KEY, 'light');
    }
  }, [isDark]);

  const handleNavigate = (section: NavSection, searchQuery = '') => {
    setSectionSearch(searchQuery);
    setActiveSection(section);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(sec) => handleNavigate(sec, '')}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeSection={activeSection}
          onSelectSection={handleNavigate}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          isDark={isDark}
          onToggleDark={() => setIsDark((prev) => !prev)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {syncError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden"
            >
              <div className="flex items-start gap-3 min-w-0">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-amber-900 dark:text-amber-100 break-words">
                    {formatSyncErrorMessage(syncError)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {storageMode === 'cloud' && (
                  <>
                    <button
                      type="button"
                      onClick={() => void refreshCloudData()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-amber-900 dark:text-amber-100 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Coba Lagi
                    </button>
                    <button
                      type="button"
                      onClick={enterLocalMode}
                      className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      Mode Lokal
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={clearSyncError}
                  aria-label="Tutup peringatan"
                  className="inline-flex items-center justify-center rounded-lg p-1.5 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {activeSection === 'dashboard' && (
            <DashboardView onNavigate={(sec) => handleNavigate(sec, '')} />
          )}
          {activeSection === 'assets' && <AssetsView initialSearch={sectionSearch} />}
          {activeSection === 'rooms' && <RoomsView initialSearch={sectionSearch} />}
          {activeSection === 'loans' && <LoansView initialSearch={sectionSearch} />}
          {activeSection === 'maintenance' && (
            <MaintenanceView initialSearch={sectionSearch} />
          )}
          {activeSection === 'reports' && (
            <ReportsView onNavigate={(sec) => handleNavigate(sec, '')} />
          )}
          {activeSection === 'settings' && <SettingsView />}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <SarprasProvider>
        <SarprasWorkspace />
      </SarprasProvider>
    </ErrorBoundary>
  );
}
