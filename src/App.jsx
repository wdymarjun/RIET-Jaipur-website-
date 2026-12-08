import React, { useCallback, useEffect, useState } from 'react';
import { LogIn, LogOut, User } from 'lucide-react';
import { apiRequest, getStoredUser, setStoredAuth } from './lib/api';
import AuthModal from './components/AuthModal';
import ScrollStoryHome from './components/ScrollStoryHome';
import AcademicsSection from './components/AcademicsSection';
import AdmissionsSection from './components/AdmissionsSection';
import PlacementsSection from './components/PlacementsSection';
import CampusNoticesEventsSection from './components/CampusNoticesEventsSection';
import FeesDegreeSection from './components/FeesDegreeSection';
import SupportSection from './components/SupportSection';
import AdminDashboardSection from './components/AdminDashboardSection';
import { RietHeaderLockup, RietVideoIntro } from './components/RietCrestLogo';

const TABS = [
  { id: 'home', label: 'Overview' },
  { id: 'academics', label: 'Programmes' },
  { id: 'admissions', label: 'Admissions' },
  { id: 'placements', label: 'Placements' },
  { id: 'campus', label: 'Notices & Events' },
  { id: 'fees', label: 'Fees & Degrees' },
  { id: 'support', label: 'Grievance' },
  { id: 'admin', label: 'Portal' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(() => getStoredUser());
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [introOpen, setIntroOpen] = useState(() => !sessionStorage.getItem('riet_video_intro_seen'));
  const [introExiting, setIntroExiting] = useState(false);
  const [sweepKey, setSweepKey] = useState(1);

  const [departments, setDepartments] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [notices, setNotices] = useState([]);
  const [events, setEvents] = useState([]);
  const [placementOverview, setPlacementOverview] = useState(null);

  function beginIntroExit() {
    setIntroExiting(true);
    setSweepKey((k) => k + 1);
  }

  function finishIntro() {
    sessionStorage.setItem('riet_video_intro_seen', '1');
    setIntroOpen(false);
    setIntroExiting(false);
  }

  function replayVideoIntro() {
    setIntroExiting(false);
    setIntroOpen(true);
  }

  function navigateTo(tabId) {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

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

  const siteBlurred = introOpen && !introExiting;

  return (
    <div>
      {/* Entire Website Shell: blurs in slowly while the opening video blurs out */}
      <div className={`site-blur-shell ${siteBlurred ? 'is-blurred-behind' : 'is-focused'}`}>
        {/* Authentic 3-Tier RIET Jaipur Header Matching Original Design & Colors */}
        <header className="site-header">
          {/* Tier 1: Crimson Top Utility Bar (#b51f24) */}
          <div className="riet-topbar">
            <div className="riet-topbar-inner">
              <div className="riet-topbar-links">
                <button type="button" className="riet-topbar-btn" onClick={() => navigateTo('fees')}>
                  Upload Payment Details / Pay Fees
                </button>
              </div>
              <div className="riet-topbar-links">
                <button type="button" className="riet-topbar-btn" onClick={() => navigateTo('home')}>Virtual Tour</button>
                <button type="button" className="riet-topbar-btn" onClick={() => navigateTo('campus')}>Sports &amp; Events</button>
                <button type="button" className="riet-topbar-btn" onClick={() => navigateTo('placements')}>Career</button>
                <button type="button" className="riet-topbar-btn" onClick={() => navigateTo('support')}>Contact Us</button>
                <button type="button" className="riet-topbar-btn" onClick={() => navigateTo('campus')}>ICCCT</button>
                {user ? (
                  <button type="button" className="riet-topbar-btn" onClick={handleLogout}>
                    <LogOut size={11} style={{ verticalAlign: 'middle' }} /> {user.full_name} (Sign Out)
                  </button>
                ) : (
                  <button type="button" className="riet-topbar-btn" onClick={() => setShowAuthModal(true)}>
                    <LogIn size={11} style={{ verticalAlign: 'middle' }} /> Portal Sign In
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Tier 2: Crisp White Brand Masthead with Original RIET Crest, Typography & 3 Seals */}
          <div className="riet-masthead-wrap">
            <div className="header-inner">
              <RietHeaderLockup
                onNavigateHome={() => navigateTo('home')}
                onReplayIntro={replayVideoIntro}
              />
            </div>
          </div>
        </header>

        {/* Tier 3: Sticky Light Grey Nav Bar with Signature Gold Apply CTA */}
        <div className="riet-nav-bar">
          <div className="riet-nav-inner">
            <nav className="nav-links" aria-label="Primary sections">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`nav-link ${activeTab === t.id ? 'active' : ''}`}
                  onClick={() => navigateTo(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </nav>
            <button
              type="button"
              className="riet-nav-gold-cta"
              onClick={() => navigateTo('admissions')}
            >
              Apply Now · REAP 1025
            </button>
          </div>
        </div>

        {/* Original Gold Announcement Banner */}
        <div className="riet-gold-strip">
          RIET is now ranked 1 ENGINEERING COLLEGE in RTU RANKING for Electrical engineering · REAP Code: 1025 · CAM: 1025 · RMCAAP: 225 · RMAT: 278
        </div>

        {/* Right-Edge Vertical Crimson REAP Rail */}
        <div className="riet-side-reap-rail">
          <button type="button" className="riet-side-tab" onClick={() => navigateTo('admissions')}>Enquire Now</button>
          <button type="button" className="riet-side-tab" onClick={() => navigateTo('admissions')}>REAP Code: 1025</button>
          <button type="button" className="riet-side-tab" onClick={() => navigateTo('admissions')}>CAM:1025 RMCAAP:225</button>
        </div>

      {/* Main Content: Full-bleed scroll-story on Home, wide portal area on inner tabs */}
      {activeTab === 'home' ? (
        <main>
          <ScrollStoryHome
            programs={programs}
            departments={departments}
            notices={notices}
            events={events}
            sweepKey={sweepKey}
            onNavigate={navigateTo}
          />
        </main>
      ) : (
        <main className="container" data-portal-area style={{ paddingTop: '3rem', paddingBottom: '6rem' }}>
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
        </main>
      )}

      {/* Minimal Footer with explicit DESIGN.md disclaimer */}
      <footer className="footer">
        <div className="container grid grid-3">
          <div>
            <h4>RIET Jaipur</h4>
            <p>Bhankrota, Ajmer Road, Jaipur · Est. 2000 · REAP 1025</p>
            <p style={{ color: 'var(--text)', fontWeight: 600 }}>
              Student project. Not the official RIET website.
            </p>
          </div>
          <div>
            <h4>Counselling Codes</h4>
            <p>REAP: 1025 · CAM: 1025 · RMCAAP: 225 · RMAT: 278</p>
          </div>
          <div>
            <h4>Institutional Reference Contacts</h4>
            <p>Admissions: 9257111214, 9257111215 · inquiry@rietjaipur.ac.in</p>
            <p>Placements: 9001099902 · tpo@rietjaipur.ac.in</p>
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
      </div>

      <RietVideoIntro
        open={introOpen}
        exiting={introExiting}
        onBeginExit={beginIntroExit}
        onFinish={finishIntro}
      />
    </div>
  );
}
