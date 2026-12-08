import React, { useCallback, useEffect, useState } from 'react';
import {
  Home, BookOpen, ClipboardCheck, Briefcase, Bell,
  CreditCard, ShieldAlert, LayoutDashboard, LogIn, LogOut, User
} from 'lucide-react';
import { apiRequest, getStoredUser, setStoredAuth } from './lib/api';
import AuthModal from './components/AuthModal';
import HomeSection from './components/HomeSection';
import AcademicsSection from './components/AcademicsSection';
import AdmissionsSection from './components/AdmissionsSection';
import PlacementsSection from './components/PlacementsSection';
import CampusNoticesEventsSection from './components/CampusNoticesEventsSection';
import FeesDegreeSection from './components/FeesDegreeSection';
import SupportSection from './components/SupportSection';
import AdminDashboardSection from './components/AdminDashboardSection';
import { ScrollProgressBar } from './components/MotionPrimitives';
import { RietHeaderLockup, RietLogoIntroOverlay, pickRandomClip } from './components/RietCrestLogo';

const TABS = [
  { id: 'home', label: 'Campus Home', icon: Home },
  { id: 'academics', label: 'Departments & Programs', icon: BookOpen },
  { id: 'admissions', label: 'Admissions & Tracker', icon: ClipboardCheck },
  { id: 'placements', label: 'Placements Cell', icon: Briefcase },
  { id: 'campus', label: 'Notices & Events', icon: Bell },
  { id: 'fees', label: 'Fees & Degree Portal', icon: CreditCard },
  { id: 'support', label: 'Grievance, Feedback & Contact', icon: ShieldAlert },
  { id: 'admin', label: 'Command Center', icon: LayoutDashboard },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [tabClipClass, setTabClipClass] = useState('clip-iris');
  const [user, setUser] = useState(() => getStoredUser());
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showIntroOverlay, setShowIntroOverlay] = useState(() => !sessionStorage.getItem('riet_intro_seen'));

  function closeIntro() {
    sessionStorage.setItem('riet_intro_seen', '1');
    setShowIntroOverlay(false);
  }

  function navigateWithClip(tabId) {
    setTabClipClass((prev) => pickRandomClip(prev));
    setActiveTab(tabId);
  }

  const [departments, setDepartments] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [notices, setNotices] = useState([]);
  const [events, setEvents] = useState([]);
  const [placementOverview, setPlacementOverview] = useState(null);

  const loadBootstrapData = useCallback(async () => {
    try {
      const [deptRes, progRes, noticeRes, eventRes, placeRes] = await Promise.all([
        apiRequest('/academics/departments'),
        apiRequest('/academics/programs'),
        apiRequest('/campus/notices'),
        apiRequest('/campus/events'),
        apiRequest('/placements/overview'),
      ]);
      setDepartments(deptRes.data);
      setPrograms(progRes.data);
      setNotices(noticeRes.data);
      setEvents(eventRes.data);
      setPlacementOverview(placeRes.data);
    } catch (err) {
      console.error('Failed to bootstrap RIET data:', err);
    }
  }, []);

  useEffect(() => {
    loadBootstrapData();
  }, [loadBootstrapData]);

  function handleAuthSuccess(token, authedUser) {
    setStoredAuth(token, authedUser);
    setUser(authedUser);
  }

  function handleLogout() {
    setStoredAuth('', null);
    setUser(null);
    if (activeTab === 'admin') setActiveTab('home');
  }

  const pinnedNotice = notices.find((n) => n.is_pinned) || notices[0];

  return (
    <div>
      <ScrollProgressBar />

      {/* Institutional Utility Bar */}
      <div className="utility-bar">
        <div className="container utility-inner">
          <div className="code-pills">
            <span className="code-pill">REAP Code: 1025</span>
            <span className="code-pill">CAM: 1025</span>
            <span className="code-pill">RMCAAP: 225</span>
            <span className="code-pill">RMAT: 278</span>
          </div>
          <div>
            Admissions: <strong>9257111214 / 9257111215</strong> · Placements: <strong>9001099902</strong> · Bhankrota, Ajmer Road, Jaipur
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="site-header">
        <div className="container">
          <div className="header-top">
            <RietHeaderLockup
              onNavigateHome={() => navigateWithClip('home')}
              onReplayIntro={() => setShowIntroOverlay(true)}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {user ? (
                <>
                  <span className="badge badge-navy" style={{ padding: '6px 12px', fontSize: 12 }}>
                    <User size={13} /> {user.full_name} ({user.role.toUpperCase()})
                  </span>
                  <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                    <LogOut size={14} /> Sign Out
                  </button>
                </>
              ) : (
                <button className="btn btn-navy" onClick={() => setShowAuthModal(true)}>
                  <LogIn size={15} /> Student / Faculty / Admin Sign In
                </button>
              )}
            </div>
          </div>

          <nav className="nav-tabs" aria-label="Primary sections">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  className={`nav-tab ${activeTab === t.id ? 'active' : ''}`}
                  onClick={() => navigateWithClip(t.id)}
                >
                  <Icon size={15} />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Live Pinned Announcement Ticker */}
      {pinnedNotice && (
        <div className="ticker-bar">
          <div className="container ticker-inner">
            <span className="ticker-badge">
              <span className="live-beacon" aria-hidden="true" />
              Live Notice
            </span>
            <span style={{ fontWeight: 600, color: '#0b192c', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {pinnedNotice.title} — {pinnedNotice.summary}
            </span>
            <button
              className="btn btn-outline btn-sm"
              style={{ marginLeft: 'auto', flexShrink: 0 }}
              onClick={() => setActiveTab('campus')}
            >
              Details
            </button>
          </div>
        </div>
      )}

      {/* Active Section Viewport with Choreographed Stage Entrance */}
      <main className="container main-content">
        <div key={activeTab} className={`tab-stage ${tabClipClass}`}>
          {activeTab === 'home' && (
            <HomeSection
              notices={notices}
              events={events}
              placementOverview={placementOverview}
              onNavigate={navigateWithClip}
            />
          )}
          {activeTab === 'academics' && (
            <AcademicsSection departments={departments} programs={programs} />
          )}
          {activeTab === 'admissions' && (
            <AdmissionsSection programs={programs} />
          )}
          {activeTab === 'placements' && (
            <PlacementsSection
              user={user}
              overview={placementOverview}
              onOpenAuth={() => setShowAuthModal(true)}
            />
          )}
          {activeTab === 'campus' && (
            <CampusNoticesEventsSection
              notices={notices}
              events={events}
              onRefresh={loadBootstrapData}
            />
          )}
          {activeTab === 'fees' && (
            <FeesDegreeSection programs={programs} />
          )}
          {activeTab === 'support' && (
            <SupportSection departments={departments} />
          )}
          {activeTab === 'admin' && (
            <AdminDashboardSection user={user} onGlobalRefresh={loadBootstrapData} />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container grid grid-3">
          <div>
            <h4>Rajasthan Institute of Engineering & Technology</h4>
            <p>
              U/O Chandrawati Education Society · Approved by AICTE, New Delhi & Affiliated to Rajasthan Technical University (RTU), Kota.
            </p>
            <p>Bhankrota, Ajmer Road, Jaipur, Rajasthan</p>
          </div>
          <div>
            <h4>Counselling & Statutory Portals</h4>
            <p>REAP Code: 1025 · CAM: 1025 · RMCAAP: 225 · RMAT: 278</p>
            <p>AICTE Grievance Redressal · ICC · Anti-Ragging Committee</p>
          </div>
          <div>
            <h4>Institutional Contacts</h4>
            <p>Admissions: 9257111214, 9257111215 (inquiry@rietjaipur.ac.in)</p>
            <p>Placements: 9001099902 (tpo@rietjaipur.ac.in)</p>
            <p>Suggestions: chairman@rietjaipur.ac.in</p>
          </div>
        </div>
      </footer>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={handleAuthSuccess}
          departments={departments}
        />
      )}

      <RietLogoIntroOverlay open={showIntroOverlay} onClose={closeIntro} />
    </div>
  );
}
