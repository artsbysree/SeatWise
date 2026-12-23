import { useEffect, useState } from 'react';
import { api, downloadFile } from './api.js';
import { HeaderLogoMark, OwlMascot, StudentCharacter, FloatingBooks } from './Illustrations.jsx';

const INSTRUCTIONS = [
  'Carry this printed hall ticket along with a valid college photo identity card.',
  'Report to your assigned exam hall at least 15 minutes before the start time.',
  'Sit only at the seat number shown on this hall ticket.',
  'Mobile phones, smartwatches, and unauthorized study materials are not permitted.',
  'Follow all directions given by the invigilator during the examination.',
];

function localTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function isUpcoming(exam) {
  const today = localTodayISO();
  return exam.date >= today;
}

export function StudentDashboard({ user }) {
  const [profile, setProfile] = useState(null);
  const [exams, setExams] = useState([]);
  const [error, setError] = useState('');
  const [pdfBusy, setPdfBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([api('me/profile'), api('me/exams')]).then(([profRes, examRes]) => {
      if (!active) return;
      if (profRes.status === 'fulfilled') setProfile(profRes.value);
      if (examRes.status === 'fulfilled') setExams(examRes.value);
      const firstErr =
        profRes.status === 'rejected'
          ? profRes.reason?.message
          : examRes.status === 'rejected'
            ? examRes.reason?.message
            : '';
      if (firstErr) setError(firstErr);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const display = profile || {
    name: user.name,
    roll: user.username,
    dept: '—',
    semester: '—',
  };

  const upcoming = exams.filter(isUpcoming);
  const past = exams.filter((e) => !isUpcoming(e));
  const orderedExams = [...upcoming, ...past];

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    setError('');
    setPdfBusy(true);
    try {
      await downloadFile('me/hall-ticket.pdf', `${display.roll}_hall_ticket.pdf`);
    } catch (err) {
      setError(err.message);
    } finally {
      setPdfBusy(false);
    }
  };

  const jumpToTicket = () => {
    document.getElementById('hall-ticket-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="page student-page">
      <div className="welcome-banner no-print">
        <div>
          <p className="eyebrow">
            <span aria-hidden="true">🎒</span> Student Dashboard
          </p>
          <h2>
            Welcome back, {display.name} <span aria-hidden="true">👋</span>
          </h2>
          <p className="subtitle">
            Your student profile, upcoming exam schedule, and printable hall ticket are all in one place.
          </p>
        </div>
        <div className="banner-art" aria-hidden="true">
          <FloatingBooks className="floater-inline" size={74} />
          <OwlMascot size={90} />
        </div>
      </div>

      {error && (
        <p className="error no-print" role="alert">
          <span aria-hidden="true">⚠️</span> {error}
        </p>
      )}

      {loading ? (
        <div className="empty-card no-print">
          <p>Loading your dashboard…</p>
        </div>
      ) : (
        <>
          <div className="student-grid no-print">
            {/* Profile Card */}
            <section className="profile-card" aria-labelledby="profile-heading">
              <div className="profile-card-top">
                <span className="profile-tag">
                  <span aria-hidden="true">🪪</span> Student ID Card
                </span>
                <span className="status-pill published">Active</span>
              </div>

              <div className="profile-identity">
                <div className="profile-avatar" aria-hidden="true">
                  <StudentCharacter size={92} />
                </div>
                <div className="profile-name-block">
                  <h3 id="profile-heading">{display.name}</h3>
                  <p className="profile-roll">{display.roll}</p>
                </div>
              </div>

              <dl className="profile-details">
                <div>
                  <dt>Name</dt>
                  <dd>{display.name}</dd>
                </div>
                <div>
                  <dt>Roll Number</dt>
                  <dd>{display.roll}</dd>
                </div>
                <div>
                  <dt>Department</dt>
                  <dd>{display.dept}</dd>
                </div>
                <div>
                  <dt>Semester</dt>
                  <dd>{display.semester !== '—' ? `Semester ${display.semester}` : '—'}</dd>
                </div>
              </dl>

              <div className="profile-summary">
                <div className="mini-stat">
                  <strong>{upcoming.length}</strong>
                  <span>Upcoming</span>
                </div>
                <div className="mini-stat">
                  <strong>{exams.length}</strong>
                  <span>Published</span>
                </div>
              </div>

              {exams.length > 0 && (
                <div className="profile-actions">
                  <button
                    type="button"
                    className="btn-primary btn-block"
                    onClick={handleDownloadPdf}
                    disabled={pdfBusy}
                  >
                    <span aria-hidden="true">📥</span>{' '}
                    {pdfBusy ? 'Generating PDF…' : 'Download PDF ticket'}
                  </button>
                  <button type="button" className="btn-block" onClick={handlePrint}>
                    <span aria-hidden="true">🖨️</span> Print hall ticket
                  </button>
                  <button type="button" className="btn-block" onClick={jumpToTicket}>
                    <span aria-hidden="true">🎫</span> View hall ticket
                  </button>
                </div>
              )}
            </section>

            {/* Upcoming Exams Section */}
            <section className="upcoming-section" aria-labelledby="upcoming-heading">
              <div className="section-head">
                <div>
                  <h3 id="upcoming-heading">
                    <span aria-hidden="true">📅</span> Upcoming exams
                  </h3>
                  <p className="hint">Your published exam halls, timings, and assigned seats</p>
                </div>
                <span className="pill">
                  {upcoming.length} upcoming
                </span>
              </div>

              {exams.length === 0 ? (
                <div className="empty-card">
                  <OwlMascot size={102} />
                  <h4>
                    <span aria-hidden="true">🕊️</span> No published exams yet
                  </h4>
                  <p>
                    Once your exam officer publishes a seating plan, your hall, timing, and seat will appear right here.
                  </p>
                </div>
              ) : (
                <div className="upcoming-list">
                  {orderedExams.map((e, i) => {
                    const up = isUpcoming(e);
                    return (
                      <article className={`exam-tile ${up ? '' : 'exam-past'}`} key={`${e.title}-${e.date}-${i}`}>
                        <div className="exam-tile-body">
                          <div className="exam-tile-top">
                            <h4>{e.title}</h4>
                            <span className={`status-pill ${up ? 'published' : 'draft'}`}>
                              {up ? '📅 Upcoming' : 'Completed'}
                            </span>
                          </div>
                          <dl className="exam-tile-meta">
                            <div>
                              <dt>Date</dt>
                              <dd>{formatDate(e.date)}</dd>
                            </div>
                            <div>
                              <dt>Timing</dt>
                              <dd>
                                {e.start} – {e.end}
                              </dd>
                            </div>
                            <div>
                              <dt>Hall</dt>
                              <dd>
                                {e.building}, Floor {e.floor}, Hall {e.hall}
                              </dd>
                            </div>
                          </dl>
                        </div>
                        <div className="exam-tile-seat">
                          <span className="ticket-seat-label">Seat</span>
                          <strong>{e.seat}</strong>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Official Printable Hall Ticket */}
          <section
            id="hall-ticket-section"
            className="hall-ticket-section"
            aria-labelledby="hall-ticket-heading"
          >
            <div className="section-head no-print">
              <div>
                <h3 id="hall-ticket-heading">
                  <span aria-hidden="true">🎫</span> Printable Hall Ticket
                </h3>
                <p className="hint">
                  Print this admit card cleanly on A4 paper—navigation and dashboard chrome are hidden automatically when printing.
                </p>
              </div>
              <div className="pill-group">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={pdfBusy}
                >
                  <span aria-hidden="true">📥</span>{' '}
                  {pdfBusy ? 'Generating…' : 'Download PDF'}
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handlePrint}
                >
                  <span aria-hidden="true">🖨️</span> Print hall ticket
                </button>
              </div>
            </div>

            <article className="admit-card">
              <header className="admit-header">
                <div className="admit-brand">
                  <HeaderLogoMark />
                  <div>
                    <p className="admit-kicker">SeatWise · Examination Cell</p>
                    <h3>Official Examination Hall Ticket</h3>
                  </div>
                </div>
                <div className="admit-badge">
                  <span>Roll No.</span>
                  <strong>{display.roll}</strong>
                </div>
              </header>

              <div className="admit-student">
                <dl className="admit-student-grid">
                  <div>
                    <dt>Student Name</dt>
                    <dd>{display.name}</dd>
                  </div>
                  <div>
                    <dt>Roll Number</dt>
                    <dd>{display.roll}</dd>
                  </div>
                  <div>
                    <dt>Department</dt>
                    <dd>{display.dept}</dd>
                  </div>
                  <div>
                    <dt>Semester</dt>
                    <dd>{display.semester !== '—' ? `Semester ${display.semester}` : '—'}</dd>
                  </div>
                </dl>
              </div>

              <div className="admit-exams">
                <h4>Examination Schedule &amp; Seating</h4>
                {exams.length > 0 ? (
                  <div className="admit-table-wrap">
                    <table className="admit-table">
                      <thead>
                        <tr>
                          <th scope="col">Exam Title</th>
                          <th scope="col">Date</th>
                          <th scope="col">Timing</th>
                          <th scope="col">Hall &amp; Location</th>
                          <th scope="col">Seat</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orderedExams.map((e, i) => (
                          <tr key={`${e.title}-${e.date}-${i}`}>
                            <td>
                              <strong>{e.title}</strong>
                            </td>
                            <td>{formatDate(e.date)}</td>
                            <td>
                              {e.start} – {e.end}
                            </td>
                            <td>
                              {e.building}, Floor {e.floor}, Hall {e.hall}
                            </td>
                            <td className="admit-seat-cell">
                              <strong>{e.seat}</strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="admit-empty">
                    No exams have been published for your roll number yet.
                  </p>
                )}
              </div>

              <div className="admit-instructions">
                <h4>Instructions for Candidates</h4>
                <ol>
                  {INSTRUCTIONS.map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
                </ol>
              </div>

              <div className="admit-signatures">
                <div className="sig-box">
                  <div className="sig-line" />
                  <span>Student&apos;s Signature</span>
                </div>
                <div className="sig-box">
                  <div className="sig-line" />
                  <span>Invigilator&apos;s Signature</span>
                </div>
                <div className="sig-box">
                  <div className="sig-line" />
                  <span>Controller of Examinations</span>
                </div>
              </div>
            </article>
          </section>
        </>
      )}
    </main>
  );
}
