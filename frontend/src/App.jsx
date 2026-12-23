import { useEffect, useState } from 'react';
import { api } from './api.js';
import { Records, Exams } from './Staff.jsx';
import { StudentDashboard } from './Student.jsx';
import { AdminDashboard, Approvals, AuditLog, Officers } from './Admin.jsx';
import { PasswordDialog } from './PasswordDialog.jsx';
import {
  HeaderLogoMark,
  OwlMascot,
  StudentCharacter,
  FloatingBooks,
  FloatingPencil,
} from './Illustrations.jsx';

const STAFF_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'exams', label: 'Exams', icon: '📋' },
  { id: 'students', label: 'Students', icon: '🎒' },
  { id: 'subjects', label: 'Subjects', icon: '📚' },
  { id: 'halls', label: 'Halls', icon: '🏫' },
];

const ADMIN_TABS = [
  { id: 'approvals', label: 'Approvals', icon: '✅' },
  { id: 'officers', label: 'Officers', icon: '🛡️' },
  { id: 'audit', label: 'Audit', icon: '🕵️' },
];

export const Tickets = ({ list }) => (
  <div className="tickets">
    {list.map((t, i) => (
      <article className="ticket" key={i}>
        <div className="ticket-main">
          <div className="ticket-eyebrow">
            <span aria-hidden="true">🎟️</span> Exam Hall Pass
          </div>
          <h3>{t.title}</h3>
          <p className="ticket-student">
            <strong>{t.roll}</strong>
            {t.name ? ` · ${t.name}` : ''}
          </p>
          <dl className="ticket-meta">
            <div>
              <dt>Date</dt>
              <dd>{t.date}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>
                {t.start} – {t.end}
              </dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>
                {t.building}, Floor {t.floor}, Hall {t.hall}
              </dd>
            </div>
          </dl>
        </div>
        <div className="ticket-seat">
          <span className="ticket-seat-label">Seat</span>
          <strong>{t.seat}</strong>
        </div>
      </article>
    ))}
  </div>
);

function Home({ onLogin }) {
  const [found, setFound] = useState();
  const [searchedRoll, setSearchedRoll] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [loginError, setLoginError] = useState('');
  const [signupError, setSignupError] = useState('');
  const [signupDone, setSignupDone] = useState('');
  const [lookupBusy, setLookupBusy] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [signupBusy, setSignupBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showSignupPw, setShowSignupPw] = useState(false);

  const handleLookup = async (e) => {
    e.preventDefault();
    setLookupError('');
    setLookupBusy(true);
    const { roll } = Object.fromEntries(new FormData(e.target));
    const trimmed = roll.trim();
    try {
      setFound(await api(`lookup/${encodeURIComponent(trimmed)}`));
      setSearchedRoll(trimmed);
    } catch (x) {
      setFound();
      setSearchedRoll('');
      setLookupError(x.message);
    } finally {
      setLookupBusy(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    const body = Object.fromEntries(new FormData(e.target));
    try {
      onLogin(await api('login', 'POST', body));
    } catch (x) {
      setLoginError(x.message);
    } finally {
      setLoginBusy(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setSignupError('');
    setSignupDone('');
    setSignupBusy(true);
    const form = e.target;
    const body = Object.fromEntries(new FormData(form));
    try {
      const res = await api('signup', 'POST', body);
      setSignupDone(res.message || 'Sign-up submitted! Please wait for admin approval.');
      form.reset();
    } catch (x) {
      setSignupError(x.message);
    } finally {
      setSignupBusy(false);
    }
  };

  const switchMode = (mode) => {
    setAuthMode(mode);
    setLoginError('');
    setSignupError('');
    if (mode === 'login') setSignupDone('');
  };

  return (
    <main className="hero">
      <div className="hero-floaters" aria-hidden="true">
        <FloatingBooks className="floater floater-books" size={96} />
        <FloatingPencil className="floater floater-pencil" size={78} />
      </div>

      <section className="hero-main" aria-labelledby="hero-title">
        <p className="eyebrow">
          <span aria-hidden="true">✨</span> Student Exam Seat Finder
        </p>
        <h1 id="hero-title">
          Find your seat before the bell <span aria-hidden="true">🔔</span>
        </h1>
        <p className="hero-lead">
          Enter your roll number to see your exam hall, timing and assigned seat in seconds.
        </p>

        <search>
          <form className="lookup" onSubmit={handleLookup} aria-label="Find your exam seat">
            <label htmlFor="roll-lookup" className="visually-hidden">
              Roll number
            </label>
            <input
              id="roll-lookup"
              name="roll"
              placeholder="Roll number, e.g. CSD001"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck="false"
              enterKeyHint="search"
              required
            />
            <button type="submit" disabled={lookupBusy}>
              {lookupBusy ? 'Searching…' : 'Find my seat'}
            </button>
          </form>
        </search>

        {lookupError && (
          <p className="error" role="alert">
            <span aria-hidden="true">⚠️</span> {lookupError}
          </p>
        )}

        {found ? (
          <div className="lookup-results">
            <div className="results-bar">
              <span>
                {found.length
                  ? `Showing ${found.length} published exam${found.length > 1 ? 's' : ''} for ${searchedRoll}`
                  : `Results for ${searchedRoll}`}
              </span>
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setFound();
                  setSearchedRoll('');
                  setLookupError('');
                }}
              >
                Clear search
              </button>
            </div>
            {found.length ? (
              <Tickets list={found} />
            ) : (
              <div className="empty-card">
                <OwlMascot size={104} />
                <h3>
                  <span aria-hidden="true">📭</span> No seating published yet
                </h3>
                <p>No seating has been published for {searchedRoll} yet. Check back closer to exam day!</p>
              </div>
            )}
          </div>
        ) : (
          <div className="campus-scene" aria-hidden="true">
            <div className="scene-characters">
              <StudentCharacter size={146} />
              <div className="scene-owl-wrap">
                <span className="speech-bubble">Ready for exam day!</span>
                <OwlMascot size={116} />
              </div>
            </div>
            <div className="desks-card">
              <div className="desks-caption">
                <span>Sample Hall Grid</span>
                <span className="desk-legend">
                  <i /> Desk <i className="yours" /> Your seat
                </span>
              </div>
              <div className="desks">
                {Array.from({ length: 32 }, (_, i) => (
                  <span key={i} className={i === 19 ? 'yours' : ''} />
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <aside className="login-wrap" aria-labelledby="auth-heading">
        <div className="login-owl" aria-hidden="true">
          <OwlMascot size={82} />
        </div>
        <section className="login">
          <div className="auth-tabs" role="tablist" aria-label="Account access">
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'login'}
              className={authMode === 'login' ? 'active' : ''}
              onClick={() => switchMode('login')}
            >
              <span aria-hidden="true">🎓</span> Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'signup'}
              className={authMode === 'signup' ? 'active' : ''}
              onClick={() => switchMode('signup')}
            >
              <span aria-hidden="true">📝</span> Sign up
            </button>
          </div>

          {authMode === 'login' ? (
            <>
              <div className="login-head">
                <h2 id="auth-heading">
                  <span aria-hidden="true">🎓</span> Log in
                </h2>
                <p className="hint">Students, exam officers &amp; administrators</p>
              </div>

              <form onSubmit={handleLogin} aria-labelledby="auth-heading">
                <div className="field">
                  <label htmlFor="login-username">Username</label>
                  <input
                    id="login-username"
                    name="username"
                    placeholder="e.g. CSD001 or admin"
                    autoComplete="username"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck="false"
                    enterKeyHint="next"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="login-password">Password</label>
                  <div className="pw-wrap">
                    <input
                      id="login-password"
                      name="password"
                      type={showPw ? 'text' : 'password'}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      enterKeyHint="done"
                      required
                    />
                    <button
                      type="button"
                      className="pw-toggle"
                      aria-pressed={showPw}
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPw((v) => !v)}
                    >
                      {showPw ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="error" role="alert">
                    <span aria-hidden="true">⚠️</span> {loginError}
                  </p>
                )}

                <button type="submit" className="btn-primary btn-block" disabled={loginBusy}>
                  {loginBusy ? 'Signing in…' : 'Log in'}
                </button>
              </form>

              <p className="login-tip">
                <span aria-hidden="true">💡</span> New student? Use the <strong>Sign up</strong> tab above to request an account.
              </p>
            </>
          ) : (
            <>
              <div className="login-head">
                <h2 id="auth-heading">
                  <span aria-hidden="true">📝</span> Student Sign up
                </h2>
                <p className="hint">Accounts stay pending until approved by an admin</p>
              </div>

              {signupDone ? (
                <div className="signup-success" role="status">
                  <p className="notice">
                    <span aria-hidden="true">✅</span> {signupDone}
                  </p>
                  <button
                    type="button"
                    className="btn-primary btn-block"
                    onClick={() => switchMode('login')}
                  >
                    Back to Log in
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSignup} aria-labelledby="auth-heading">
                  <div className="field">
                    <label htmlFor="signup-roll">Roll number</label>
                    <input
                      id="signup-roll"
                      name="roll"
                      placeholder="e.g. CSD009"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck="false"
                      enterKeyHint="next"
                      required
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="signup-name">Full name</label>
                    <input
                      id="signup-name"
                      name="name"
                      placeholder="Your full name"
                      autoComplete="name"
                      enterKeyHint="next"
                      required
                    />
                  </div>

                  <div className="signup-row">
                    <div className="field">
                      <label htmlFor="signup-dept">Department</label>
                      <input
                        id="signup-dept"
                        name="dept"
                        placeholder="e.g. CSD"
                        enterKeyHint="next"
                        required
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="signup-semester">Semester</label>
                      <input
                        id="signup-semester"
                        name="semester"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={50}
                        placeholder="1–50"
                        enterKeyHint="next"
                        required
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="signup-password">Password (minimum 8 characters)</label>
                    <div className="pw-wrap">
                      <input
                        id="signup-password"
                        name="password"
                        type={showSignupPw ? 'text' : 'password'}
                        placeholder="At least 8 characters"
                        autoComplete="new-password"
                        minLength={8}
                        enterKeyHint="done"
                        required
                      />
                      <button
                        type="button"
                        className="pw-toggle"
                        aria-pressed={showSignupPw}
                        aria-label={showSignupPw ? 'Hide password' : 'Show password'}
                        onClick={() => setShowSignupPw((v) => !v)}
                      >
                        {showSignupPw ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>

                  {signupError && (
                    <p className="error" role="alert">
                      <span aria-hidden="true">⚠️</span> {signupError}
                    </p>
                  )}

                  <button type="submit" className="btn-primary btn-block" disabled={signupBusy}>
                    {signupBusy ? 'Submitting…' : 'Create student account'}
                  </button>
                </form>
              )}

              <p className="login-tip">
                <span aria-hidden="true">⏳</span> Only student accounts can be created here. An admin must approve your roll number before you can log in or be seated.
              </p>
            </>
          )}
        </section>
      </aside>
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('dashboard');
  const [motionPaused, setMotionPaused] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);

  useEffect(() => {
    api('me').then(setUser).catch(() => {});
  }, []);

  const handleLogin = (u) => {
    setUser(u);
    setTab('dashboard');
  };

  const logout = async () => {
    await api('logout', 'POST');
    setUser(null);
    setPwOpen(false);
    setTab('dashboard');
  };

  const visibleTabs =
    user && user.role !== 'student'
      ? user.role === 'admin'
        ? [...STAFF_TABS, ...ADMIN_TABS]
        : STAFF_TABS
      : [];

  return (
    <div className={`app-shell ${motionPaused ? 'motion-paused' : ''}`}>
      <header className="topbar">
        <div className="brand">
          <HeaderLogoMark />
          <div className="brand-text">
            <b>SeatWise</b>
            <span className="brand-sub">Classic Exam Portal</span>
          </div>
        </div>

        {visibleTabs.length > 0 && (
          <nav className="nav-tabs" aria-label="Admin sections">
            {visibleTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                className={tab === t.id ? 'on' : ''}
                aria-current={tab === t.id ? 'page' : undefined}
                onClick={() => setTab(t.id)}
              >
                <span aria-hidden="true">{t.icon}</span> {t.label}
              </button>
            ))}
          </nav>
        )}

        {user && (
          <div className="user-bar">
            <span className="user-chip">
              <span className="role-dot" aria-hidden="true" />
              <span>{user.name}</span>
              <small>{user.role}</small>
            </span>
            <button
              type="button"
              className="out"
              onClick={() => setPwOpen(true)}
            >
              <span aria-hidden="true">🔑</span> Password
            </button>
            <button type="button" className="out" onClick={logout}>
              Log out
            </button>
          </div>
        )}
      </header>

      <div className="app-content">
        {!user ? (
          <Home onLogin={handleLogin} />
        ) : user.role === 'student' ? (
          <StudentDashboard user={user} />
        ) : tab === 'dashboard' ? (
          <AdminDashboard user={user} onNavigate={setTab} />
        ) : tab === 'exams' ? (
          <Exams />
        ) : tab === 'approvals' && user.role === 'admin' ? (
          <Approvals />
        ) : tab === 'officers' && user.role === 'admin' ? (
          <Officers />
        ) : tab === 'audit' && user.role === 'admin' ? (
          <AuditLog />
        ) : (
          <Records key={tab} type={tab} />
        )}
      </div>

      <PasswordDialog open={pwOpen} onClose={() => setPwOpen(false)} />

      <footer className="footer no-print">
        <p>
          <span aria-hidden="true">🦉</span> SeatWise · Calm, clear seating for every exam day
        </p>
        <button
          type="button"
          className="motion-toggle"
          onClick={() => setMotionPaused((v) => !v)}
        >
          {motionPaused ? 'Play motion' : 'Pause motion'}
        </button>
      </footer>
    </div>
  );
}
