import { useEffect, useState } from 'react';
import { api } from './api.js';
import { OwlMascot, FloatingBooks } from './Illustrations.jsx';

const BAR_CLASSES = ['bar-d0', 'bar-d1', 'bar-d2', 'bar-d3', 'bar-d4'];

export function AdminDashboard({ user, onNavigate }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    api('dashboard')
      .then(setData)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const counts = data?.counts;
  const departments = data?.departments || [];
  const totalStudents = counts?.students || 0;
  const maxDept = Math.max(1, ...departments.map((d) => d.students));

  return (
    <main className="page">
      <div className="welcome-banner">
        <div>
          <p className="eyebrow">
            <span aria-hidden="true">📊</span>{' '}
            {user.role === 'admin' ? 'Administrator Overview' : 'Exam Officer Overview'}
          </p>
          <h2>
            <span aria-hidden="true">🏛️</span> Dashboard
          </h2>
          <p className="subtitle">
            Live campus counts and students per department powered by MongoDB aggregation.
          </p>
        </div>
        <div className="banner-art" aria-hidden="true">
          <FloatingBooks className="floater-inline" size={72} />
          <OwlMascot size={86} />
        </div>
      </div>

      {error && (
        <p className="error" role="alert">
          <span aria-hidden="true">⚠️</span> {error}
        </p>
      )}

      {!data && !error ? (
        <div className="empty-card">
          <p>Loading dashboard statistics…</p>
        </div>
      ) : (
        counts && (
          <>
            <section className="kpi-grid" aria-label="Campus summary counts">
              <article className="kpi-card">
                <span className="kpi-icon" aria-hidden="true">🎒</span>
                <div>
                  <p className="kpi-label">Students</p>
                  <strong className="kpi-value">{counts.students}</strong>
                  <p className="kpi-sub">
                    Across {departments.length} dept{departments.length === 1 ? '' : 's'}
                  </p>
                </div>
              </article>

              <article className="kpi-card">
                <span className="kpi-icon" aria-hidden="true">📚</span>
                <div>
                  <p className="kpi-label">Subjects</p>
                  <strong className="kpi-value">{counts.subjects}</strong>
                  <p className="kpi-sub">Active courses</p>
                </div>
              </article>

              <article className="kpi-card">
                <span className="kpi-icon" aria-hidden="true">🏫</span>
                <div>
                  <p className="kpi-label">Halls</p>
                  <strong className="kpi-value">{counts.halls}</strong>
                  <p className="kpi-sub">{counts.capacity} total seats</p>
                </div>
              </article>

              <article className="kpi-card kpi-brass">
                <span className="kpi-icon" aria-hidden="true">📋</span>
                <div>
                  <p className="kpi-label">Exams</p>
                  <strong className="kpi-value">{counts.exams}</strong>
                  <p className="kpi-sub">
                    {counts.publishedExams} published · {counts.draftExams} draft
                  </p>
                </div>
              </article>
            </section>

            <section className="dash-panels">
              <article className="dash-card" aria-labelledby="dept-heading">
                <div className="section-head">
                  <div>
                    <h3 id="dept-heading">
                      <span aria-hidden="true">🎓</span> Students per Department
                    </h3>
                    <p className="hint">Aggregated live from enrolled student records</p>
                  </div>
                  <button type="button" className="btn-sm" onClick={load}>
                    Refresh
                  </button>
                </div>

                {departments.length === 0 ? (
                  <div className="empty-card compact">
                    <p>No students enrolled yet.</p>
                  </div>
                ) : (
                  <>
                    <ul className="dept-bars" aria-label="Department student counts">
                      {departments.map((d, idx) => {
                        const pct = totalStudents
                          ? Math.round((d.students / totalStudents) * 100)
                          : 0;
                        const barWidth = Math.max(6, Math.round((d.students / maxDept) * 100));
                        return (
                          <li key={d.dept} className="dept-bar-row">
                            <div className="dept-bar-label">
                              <strong>{d.dept}</strong>
                              <span>
                                {d.students} student{d.students === 1 ? '' : 's'} ({pct}%)
                              </span>
                            </div>
                            <div className="dept-bar-track" aria-hidden="true">
                              <span
                                className={`dept-bar-fill ${BAR_CLASSES[idx % BAR_CLASSES.length]}`}
                                style={{ width: `${barWidth}%` }}
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
              </article>

              <article className="dash-card" aria-labelledby="quick-heading">
                <div className="section-head">
                  <div>
                    <h3 id="quick-heading">
                      <span aria-hidden="true">⚡</span> Quick Actions
                    </h3>
                    <p className="hint">Jump straight into daily tasks</p>
                  </div>
                </div>
                <div className="quick-actions">
                  <button type="button" onClick={() => onNavigate('exams')}>
                    <span aria-hidden="true">📋</span> Manage Exams &amp; Exports
                  </button>
                  <button type="button" onClick={() => onNavigate('students')}>
                    <span aria-hidden="true">🎒</span> Add or Edit Students
                  </button>
                  <button type="button" onClick={() => onNavigate('subjects')}>
                    <span aria-hidden="true">📚</span> Manage Subjects
                  </button>
                  <button type="button" onClick={() => onNavigate('halls')}>
                    <span aria-hidden="true">🏫</span> Configure Exam Halls
                  </button>
                  {user.role === 'admin' && (
                    <>
                      <button type="button" onClick={() => onNavigate('approvals')}>
                        <span aria-hidden="true">✅</span> Pending Approvals ({counts.pendingStudents || 0})
                      </button>
                      <button type="button" onClick={() => onNavigate('officers')}>
                        <span aria-hidden="true">🛡️</span> Manage Officers ({counts.officers})
                      </button>
                      <button type="button" onClick={() => onNavigate('audit')}>
                        <span aria-hidden="true">🕵️</span> View Audit Log
                      </button>
                    </>
                  )}
                </div>
              </article>
            </section>
          </>
        )
      )}
    </main>
  );
}

export function Approvals() {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setError('');
    setLoading(true);
    api('approvals')
      .then(setList)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (student) => {
    setError('');
    setNotice('');
    try {
      await api(`approvals/${student._id}/approve`, 'POST');
      setNotice(`Approved ${student.name} (${student.roll}). They can now log in and be seated.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const reject = async (student) => {
    setError('');
    setNotice('');
    try {
      await api(`approvals/${student._id}`, 'DELETE');
      setNotice(`Rejected and removed sign-up request for ${student.roll}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h2>
            <span aria-hidden="true">✅</span> Student Approvals
          </h2>
          <p className="subtitle">
            Review self-registered student sign-ups. Pending accounts cannot log in or appear in seat allocation until approved.
          </p>
        </div>
        <div className="pill-group">
          <span className="pill pill-brass">
            {list.length} pending
          </span>
          <button type="button" className="btn-sm" onClick={load}>
            Refresh
          </button>
        </div>
      </div>

      {notice && (
        <p className="notice" role="status">
          <span aria-hidden="true">✅</span> {notice}
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          <span aria-hidden="true">⚠️</span> {error}
        </p>
      )}

      {loading ? (
        <div className="empty-card">
          <p>Loading pending sign-ups…</p>
        </div>
      ) : list.length === 0 ? (
        <div className="empty-card">
          <OwlMascot size={96} />
          <h3>
            <span aria-hidden="true">🎉</span> All caught up!
          </h3>
          <p>No student sign-ups are waiting for approval right now.</p>
        </div>
      ) : (
        <section className="table-section">
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="approvals-caption"
            className="table-wrapper"
          >
            <table
              className="data-table"
              style={{
                '--label-2': '"Name"',
                '--label-3': '"Department"',
                '--label-4': '"Semester"',
                '--label-5': '"Requested"',
              }}
            >
              <caption id="approvals-caption" className="visually-hidden">
                Pending student sign-up requests
              </caption>
              <thead>
                <tr>
                  <th scope="col">Roll Number</th>
                  <th scope="col">Name</th>
                  <th scope="col">Department</th>
                  <th scope="col">Semester</th>
                  <th scope="col">Requested</th>
                  <th scope="col" className="col-action">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s._id}>
                    <th scope="row">{s.roll}</th>
                    <td>{s.name}</td>
                    <td>{s.dept}</td>
                    <td>Semester {s.semester}</td>
                    <td className="audit-time">
                      {s.createdAt ? new Date(s.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="col-action">
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          aria-label={`Approve ${s.roll}`}
                          onClick={() => approve(s)}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn-danger-outline btn-sm"
                          aria-label={`Reject ${s.roll}`}
                          onClick={() => reject(s)}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

export function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setError('');
    setLoading(true);
    api('audit?limit=150')
      .then(setLogs)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const q = filter.trim().toLowerCase();
  const shown = q
    ? logs.filter((l) => `${l.user} ${l.action}`.toLowerCase().includes(q))
    : logs;

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h2>
            <span aria-hidden="true">🕵️</span> Audit Log
          </h2>
          <p className="subtitle">
            Admin-only history of logins, edits, allocations, publications, and account changes.
          </p>
        </div>
        <div className="pill-group">
          <span className="pill">{logs.length} entries</span>
          <button type="button" className="btn-sm" onClick={load}>
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <p className="error" role="alert">
          <span aria-hidden="true">⚠️</span> {error}
        </p>
      )}

      {loading ? (
        <div className="empty-card">
          <p>Loading audit log…</p>
        </div>
      ) : logs.length === 0 ? (
        <div className="empty-card">
          <OwlMascot size={92} />
          <h3>
            <span aria-hidden="true">📭</span> No audit events yet
          </h3>
          <p>Administrative actions will appear here automatically as they occur.</p>
        </div>
      ) : (
        <section className="table-section">
          <div className="table-toolbar">
            <search>
              <label htmlFor="audit-filter" className="visually-hidden">
                Filter audit log
              </label>
              <input
                id="audit-filter"
                type="search"
                className="search-input"
                placeholder="Filter by user or action…"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </search>
            {q && (
              <span className="hint">
                Showing {shown.length} of {logs.length}
              </span>
            )}
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="audit-caption"
            className="table-wrapper"
          >
            <table
              className="data-table"
              style={{ '--label-2': '"User"', '--label-3': '"Action"' }}
            >
              <caption id="audit-caption" className="visually-hidden">
                System audit log
              </caption>
              <thead>
                <tr>
                  <th scope="col">Time</th>
                  <th scope="col">User</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((entry) => (
                  <tr key={entry._id}>
                    <th scope="row" className="audit-time">
                      {entry.createdAt
                        ? new Date(entry.createdAt).toLocaleString()
                        : '—'}
                    </th>
                    <td>
                      <span className="pill pill-sm">{entry.user}</span>
                    </td>
                    <td>{entry.action}</td>
                  </tr>
                ))}
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={3} className="empty-row">
                      <span aria-hidden="true">🔍</span> No entries match “{filter}”.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

export function Officers() {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showPw, setShowPw] = useState(false);

  const load = () =>
    api('officers')
      .then(setList)
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    const form = e.target;
    const body = Object.fromEntries(new FormData(form));
    try {
      await api('officers', 'POST', body);
      form.reset();
      setNotice(`Officer account "${body.username}" created.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (officer) => {
    setError('');
    setNotice('');
    try {
      await api(`officers/${officer._id}`, 'DELETE');
      setNotice(`Officer account "${officer.username}" deleted.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h2>
            <span aria-hidden="true">🛡️</span> Officer Accounts
          </h2>
          <p className="subtitle">
            Admin-only management of exam officer accounts who can manage records, exams, and seating plans.
          </p>
        </div>
        <span className="pill">
          {list.length} officer{list.length === 1 ? '' : 's'}
        </span>
      </div>

      <section className="card-form" aria-labelledby="add-officer-heading">
        <h3 id="add-officer-heading">Create officer account</h3>
        <form onSubmit={add} className="record-form">
          <div className="field">
            <label htmlFor="officer-name">Full name</label>
            <input id="officer-name" name="name" placeholder="e.g. Exam Officer" required />
          </div>
          <div className="field">
            <label htmlFor="officer-username">Username</label>
            <input
              id="officer-username"
              name="username"
              placeholder="e.g. officer2"
              minLength={3}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck="false"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="officer-password">Password (6+ chars)</label>
            <div className="pw-wrap">
              <input
                id="officer-password"
                name="password"
                type={showPw ? 'text' : 'password'}
                placeholder="Min 6 characters"
                minLength={6}
                autoComplete="new-password"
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
          <div className="field field-action">
            <button type="submit" className="btn-primary">
              + Add officer
            </button>
          </div>
        </form>
      </section>

      {notice && (
        <p className="notice" role="status">
          <span aria-hidden="true">✅</span> {notice}
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          <span aria-hidden="true">⚠️</span> {error}
        </p>
      )}

      {list.length === 0 ? (
        <div className="empty-card">
          <OwlMascot size={92} />
          <h3>
            <span aria-hidden="true">📭</span> No officer accounts yet
          </h3>
          <p>Use the form above to add an exam officer account.</p>
        </div>
      ) : (
        <section className="table-section">
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="officers-caption"
            className="table-wrapper"
          >
            <table
              className="data-table"
              style={{ '--label-2': '"Name"', '--label-3': '"Role"' }}
            >
              <caption id="officers-caption" className="visually-hidden">
                Exam officer accounts
              </caption>
              <thead>
                <tr>
                  <th scope="col">Username</th>
                  <th scope="col">Name</th>
                  <th scope="col">Role</th>
                  <th scope="col" className="col-action">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((o) => (
                  <tr key={o._id}>
                    <th scope="row">{o.username}</th>
                    <td>{o.name}</td>
                    <td>
                      <span className="pill pill-brass pill-sm">{o.role}</span>
                    </td>
                    <td className="col-action">
                      <button
                        type="button"
                        className="btn-danger-outline btn-sm"
                        aria-label={`Delete officer ${o.username}`}
                        onClick={() => remove(o)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
