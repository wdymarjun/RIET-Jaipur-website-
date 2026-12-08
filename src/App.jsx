import React, { useCallback, useEffect, useState } from 'react';
import { LogIn, LogOut, Play, User } from 'lucide-react';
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
import { RietHeaderBanner, RietVideoIntro } from './components/RietCrestLogo';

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
      const results = await Promise.allSettled([
        apiRequest('/academics/departments'),
        apiRequest('/academics/programs'),
        apiRequest('/campus/notices'),
        apiRequest('/campus/events'),
        apiRequest('/placements/overview'),
      ]);
      const [deptRes, progRes, noticeRes, eventRes, placeRes] = results;
      if (deptRes.status === 'fulfilled') setDepartments(deptRes.value.data);
      if (progRes.status === 'fulfilled') setPrograms(progRes.value.data);
      if (noticeRes.status === 'fulfilled') setNotices(noticeRes.value.data);
      if (eventRes.status === 'fulfilled') setEvents(eventRes.value.data);
      if (placeRes.status === 'fulfilled') setPlacementOverview(placeRes.value.data);
    } catch (err) {
      console.error('Failed to bootstrap RIET data:', err);
    }
  }, []);

  useEffect(() => {
    loadBootstrapData();
  }, [loadBootstrapData]);

  // GEAR-DESIGN.md: faded RIET gear turns clockwise on scroll and hides while [data-hide-gear] blocks sit in middle half of screen
  useEffect(() => {
    const gear = document.getElementById('gear');
    if (!gear) return undefined;

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const DEG_PER_PX = 0.06; // turn speed: one full turn every 6000 px
    const EASE = 0.08;       // smaller = slower to catch up
    let angle = window.scrollY * DEG_PER_PX;
    let running = false;
    let rafId = 0;

    function turn() {
      const target = window.scrollY * DEG_PER_PX;
      angle += (target - angle) * EASE;
      gear.style.transform = `rotate(${angle}deg)`;
      running = Math.abs(target - angle) > 0.05;
      if (running) {
        rafId = window.requestAnimationFrame(turn);
      }
    }

    function onScroll() {
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(turn);
      }
    }

    if (!calm) {
      window.addEventListener('scroll', onScroll, { passive: true });
      gear.style.transform = `rotate(${angle}deg)`;
    }

    const covering = new Set();
    const watcher = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) covering.add(e.target);
          else covering.delete(e.target);
        });
        gear.classList.toggle('hidden', covering.size > 0);
      },
      { rootMargin: '-25% 0px -25% 0px' },
    );

    document.querySelectorAll('[data-hide-gear]').forEach((el) => watcher.observe(el));

    return () => {
      if (!calm) {
        window.removeEventListener('scroll', onScroll);
        if (rafId) window.cancelAnimationFrame(rafId);
      }
      watcher.disconnect();
      gear.classList.remove('hidden');
    };
  }, [activeTab]);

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
        {/* Top Masthead holding the exact uploaded original RIET photo blended on #000 */}
        <div className="riet-top-banner-band">
          <div className="container">
            <RietHeaderBanner onNavigateHome={() => navigateTo('home')} />
          </div>
        </div>

        {/* Sticky Dark Frosted Navigation Bar — blends the whole UI background to dark */}
        <header className="site-header">
          <div className="header-inner">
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

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button type="button" className="btn btn-sm" onClick={replayVideoIntro} title="Replay Intro Video">
                <Play size={11} /> Intro
              </button>
              {user ? (
                <>
                  <span className="badge">
                    <User size={12} /> {user.full_name}
                  </span>
                  <button type="button" className="btn btn-sm" onClick={handleLogout}>
                    <LogOut size={13} /> Sign Out
                  </button>
                </>
              ) : (
                <button type="button" className="btn btn-sm" onClick={() => setShowAuthModal(true)}>
                  <LogIn size={13} /> Sign In
                </button>
              )}
            </div>
          </div>
        </header>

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
