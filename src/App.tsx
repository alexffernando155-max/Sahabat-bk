import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  ClipboardList,
  Compass,
  FileHeart,
  Home,
  UserCircle2,
  WifiOff,
} from 'lucide-react';
import { AuthGate } from './components/AuthGate';
import { CounselingView } from './components/CounselingView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HistoryView } from './components/HistoryView';
import { HomeView, type NavTab } from './components/HomeView';
import { ProfileAndSchoolView } from './components/ProfileAndSchoolView';
import { RiasecQuizView } from './components/RiasecQuizView';
import { RiasecResultView } from './components/RiasecResultView';
import { SickNoticeView } from './components/SickNoticeView';
import type { RiasecCalculationResult } from './domain/riasec';
import { useSahabatBkData } from './services/bkStore';
import type { SavedRiasecResult, UserRole } from './types/models';

function getInitialAutostartRole(): UserRole | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const auto = params.get('autostart');
  if (auto === '1' || auto === 'siswa') return 'siswa';
  if (auto === 'guru' || auto === 'guru_bk') return 'guru_bk';
  return null;
}

function SahabatBkShell() {
  const autostartRole = useMemo(() => getInitialAutostartRole(), []);
  const store = useSahabatBkData(autostartRole);

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedRiasecResult, setSelectedRiasecResult] = useState<SavedRiasecResult | null>(null);
  const [quizActive, setQuizActive] = useState<boolean>(false);

  if (store.mode === 'unauthenticated' || !store.currentUser) {
    return (
      <AuthGate
        onGoogleLogin={store.loginWithGoogle}
        onEnterSandbox={(role) => {
          store.enterSandbox(role);
          setActiveTab('home');
        }}
        authBusy={store.authBusy}
        authError={store.authError}
      />
    );
  }

  const user = store.currentUser;
  const pendingCounselingCount = store.counselingRequests.filter(
    (r) => r.status === 'menunggu' || r.status === 'diusulkan',
  ).length;
  const pendingSickCount = store.sickNotices.filter((s) => s.status === 'menunggu').length;
  const latestResult = store.riasecResults[0] ?? null;

  const handleNavigate = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab === 'riasec') {
      if (latestResult && !quizActive) {
        setSelectedRiasecResult(latestResult);
      } else {
        setQuizActive(true);
      }
    }
  };

  const handleCompleteQuiz = async (calc: RiasecCalculationResult) => {
    const saved = await store.saveRiasecResult(calc);
    setSelectedRiasecResult(saved);
    setQuizActive(false);
    setActiveTab('riasec');
  };

  const navItems: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Beranda', icon: <Home className="w-5 h-5" /> },
    { id: 'riasec', label: 'Minat', icon: <Compass className="w-5 h-5" /> },
    { id: 'counseling', label: 'Bimbingan', icon: <CalendarClock className="w-5 h-5" /> },
    { id: 'sick', label: 'Izin Sakit', icon: <FileHeart className="w-5 h-5" /> },
    { id: 'history', label: 'Riwayat', icon: <ClipboardList className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-20 md:pb-8">
      {/* Top Bar Contract: Brand Wordmark — 5 concise nav links — 1 primary profile action */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
          >
            <img
              src="/src/assets/images/sahabat_bk_logo_1796640972734.jpg"
              alt="Logo Sahabat BK"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover border border-slate-200"
            />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              Sahabat BK
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-6" aria-label="Navigasi utama">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    isActive
                      ? 'text-blue-700 border-blue-700 font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => handleNavigate('profile')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'profile'
                ? 'bg-violet-700 text-white'
                : 'bg-blue-700 hover:bg-blue-800 text-white'
            }`}
          >
            <UserCircle2 className="w-4 h-4" />
            <span>{user.role === 'guru_bk' ? 'Profil Guru BK' : 'Profil Saya'}</span>
          </button>
        </div>
      </header>

      {/* Penanganan Offline */}
      {!store.isOnline && (
        <div
          role="status"
          className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs font-medium text-amber-900 flex items-center justify-center gap-2"
        >
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>
            Koneksi internet terputus. Perubahan disimpan sementara dan akan disinkronkan saat
            terhubung kembali.
          </span>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'home' && (
          <HomeView
            user={user}
            school={store.school}
            announcements={store.announcements}
            notifications={store.notifications}
            pendingCounselingCount={pendingCounselingCount}
            pendingSickCount={pendingSickCount}
            latestRiasecCode={latestResult?.dominantCode || null}
            onNavigate={handleNavigate}
            onPublishAnnouncement={store.publishAnnouncement}
            onDeleteAnnouncement={store.deleteAnnouncement}
            onMarkNotificationRead={store.markNotificationRead}
          />
        )}

        {activeTab === 'riasec' && (
          quizActive || !selectedRiasecResult ? (
            <RiasecQuizView
              onComplete={handleCompleteQuiz}
              onCancel={() => {
                if (latestResult) {
                  setSelectedRiasecResult(latestResult);
                  setQuizActive(false);
                } else {
                  setActiveTab('home');
                }
              }}
            />
          ) : (
            <RiasecResultView
              result={selectedRiasecResult}
              onRetake={() => {
                setSelectedRiasecResult(null);
                setQuizActive(true);
              }}
              onBookCounseling={() => setActiveTab('counseling')}
            />
          )
        )}

        {activeTab === 'counseling' && (
          <CounselingView
            user={user}
            counselors={store.counselors}
            slots={store.slots}
            requests={store.counselingRequests}
            onCreateRequest={store.createCounselingRequest}
            onRespondRequest={store.respondCounselingRequest}
            onStudentReplyProposal={store.studentReplyProposal}
            onAddSlot={store.addSlot}
            onToggleSlot={store.toggleSlotAvailability}
            onDeleteSlot={store.deleteSlot}
          />
        )}

        {activeTab === 'sick' && (
          <SickNoticeView
            user={user}
            notices={store.sickNotices}
            onSubmitNotice={store.createSickNotice}
            onConfirmNotice={store.confirmSickNotice}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            user={user}
            riasecResults={store.riasecResults}
            counselingRequests={store.counselingRequests}
            sickNotices={store.sickNotices}
            onOpenRiasecResult={(res) => {
              setSelectedRiasecResult(res);
              setQuizActive(false);
              setActiveTab('riasec');
            }}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileAndSchoolView
            mode={store.mode}
            user={user}
            school={store.school}
            counselors={store.counselors}
            onUpdateProfile={store.updateProfile}
            onSaveSchool={store.saveSchool}
            onAddCounselor={store.addCounselor}
            onDeleteCounselor={store.deleteCounselor}
            onSwitchSandboxRole={store.enterSandbox}
            onLogout={store.logout}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Navigasi bawah seluler"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 h-14"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                isActive ? 'text-blue-700' : 'text-slate-500'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SahabatBkShell />
    </ErrorBoundary>
  );
}
