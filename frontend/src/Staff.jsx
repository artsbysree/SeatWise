import { useEffect, useState } from 'react';
import { api, downloadFile } from './api.js';
import { OwlMascot, FloatingPencil } from './Illustrations.jsx';

const fields = {
  students: ['roll', 'name', 'dept', 'semester'],
  subjects: ['code', 'name', 'dept', 'semester'],
  halls: ['building', 'floor', 'name', 'rows', 'cols'],
};

const NUMERIC_FIELDS = new Set(['semester', 'rows', 'cols']);

const RECORD_META = {
  students: {
    icon: '🎒',
    title: 'Students',
    singular: 'student',
    desc: 'Add students to generate login accounts and seat them automatically.',
    emptyTitle: 'No students added yet',
    emptyHint: 'Use the form above to enroll your first student record.',
  },
  subjects: {
    icon: '📚',
    title: 'Subjects',
    singular: 'subject',
    desc: 'Manage department subjects so exams know which students are eligible.',
    emptyTitle: 'No subjects added yet',
    emptyHint: 'Add a subject above before creating an exam schedule.',
  },
  halls: {
    icon: '🏫',
    title: 'Halls',
    singular: 'hall',
    desc: 'Define room grids by rows and columns to match your physical exam halls.',
    emptyTitle: 'No halls added yet',
    emptyHint: 'Register an exam hall above to start allocating seats.',
  },
};

const FIELD_HINTS = {
  roll: 'e.g. CSD001',
  code: 'e.g. CS301',
  name: 'Full name',
  dept: 'e.g. CSD',
  semester: '1–50',
  building: 'e.g. Block A',
  floor: 'e.g. 2',
  rows: '1–50',
  cols: '1–50',
};

const FIELD_LABELS = {
  roll: 'Roll number',
  code: 'Subject code',
  name: 'Name',
  dept: 'Department',
  semester: 'Semester',
  building: 'Building',
  floor: 'Floor',
  rows: 'Rows',
  cols: 'Columns',
};

function useList(path) {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  const load = () =>
    api(path)
      .then(setList)
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, [path]);
  const act = async (fn) => {
    setError('');
    try {
      await fn();
      await load();
      return true;
    } catch (e) {
      setError(e.message);
    }
  };
  return { list, error, act };
}

export function Records({ type }) {
  const { list, error, act } = useList(type);
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({});
  const [notice, setNotice] = useState('');
  const meta = RECORD_META[type];
  const cols = fields[type];

  const resetForm = () => {
    setEditing(null);
    setDraft({});
  };

  const startEdit = (row) => {
    setNotice('');
    setEditing(row);
    const values = {};
    cols.forEach((f) => {
      values[f] = row[f] ?? '';
    });
    setDraft(values);
    document.getElementById(`add-${type}-heading`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    setNotice('');
    const payload = Object.fromEntries(cols.map((f) => [f, draft[f] ?? '']));
    if (editing) {
      const ok = await act(() => api(`${type}/${editing._id}`, 'PUT', payload));
      if (ok) {
        setNotice(`Updated ${meta.singular} "${payload.name || payload.roll || payload.code}".`);
        resetForm();
      }
    } else {
      const ok = await act(() => api(type, 'POST', payload));
      if (ok) {
        setNotice(`Added ${meta.singular} "${payload.name || payload.roll || payload.code}".`);
        resetForm();
      }
    }
  };

  const handleDelete = async (row) => {
    setNotice('');
    if (await act(() => api(`${type}/${row._id}`, 'DELETE'))) {
      if (editing?._id === row._id) resetForm();
      setNotice(`Deleted ${meta.singular} "${row.name || row.roll || row.code}".`);
    }
  };

  const shown = filter.trim()
    ? list.filter((r) =>
        cols.some((f) => String(r[f] ?? '').toLowerCase().includes(filter.trim().toLowerCase()))
      )
    : list;

  // Dynamic CSS variable labels for mobile stacked-table mode
  const labelVars = Object.fromEntries(
    cols.map((f, idx) => [`--label-${idx + 1}`, `"${FIELD_LABELS[f] || f}"`])
  );

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h2>
            <span aria-hidden="true">{meta.icon}</span> {meta.title}
          </h2>
          <p className="subtitle">{meta.desc}</p>
        </div>
        <span className="pill">
          {list.length} {list.length === 1 ? meta.singular : type}
        </span>
      </div>

      <section
        className={`card-form ${editing ? 'card-editing' : ''}`}
        aria-labelledby={`add-${type}-heading`}
      >
        <div className="form-heading-row">
          <h3 id={`add-${type}-heading`}>
            {editing
              ? `✏️ Edit ${meta.singular}: ${editing.roll || editing.code || editing.name}`
              : `Add ${meta.singular}`}
          </h3>
          {editing && (
            <button type="button" className="btn-sm" onClick={resetForm}>
              Cancel edit
            </button>
          )}
        </div>
        <form onSubmit={submitForm} className="record-form">
          {cols.map((f) => {
            const isNum = NUMERIC_FIELDS.has(f);
            const id = `${type}-${f}`;
            return (
              <div className="field" key={f}>
                <label htmlFor={id}>{FIELD_LABELS[f] || f}</label>
                <input
                  id={id}
                  name={f}
                  type={isNum ? 'number' : 'text'}
                  inputMode={isNum ? 'numeric' : undefined}
                  min={isNum ? 1 : undefined}
                  max={isNum ? 50 : undefined}
                  placeholder={FIELD_HINTS[f] || f}
                  value={draft[f] ?? ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, [f]: e.target.value }))}
                  required
                />
              </div>
            );
          })}
          <div className="field field-action">
            <button type="submit" className="btn-primary">
              {editing ? 'Save changes' : `+ Add ${meta.singular}`}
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
            <span aria-hidden="true">📭</span> {meta.emptyTitle}
          </h3>
          <p>{meta.emptyHint}</p>
        </div>
      ) : (
        <section className="table-section">
          <div className="table-toolbar">
            <search>
              <label htmlFor={`filter-${type}`} className="visually-hidden">
                Filter {type}
              </label>
              <input
                id={`filter-${type}`}
                type="search"
                className="search-input"
                placeholder={`Filter ${type}…`}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </search>
            {filter.trim() && (
              <span className="hint">
                Showing {shown.length} of {list.length}
              </span>
            )}
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby={`table-caption-${type}`}
            className="table-wrapper"
          >
            <table className="data-table" style={labelVars}>
              <caption id={`table-caption-${type}`} className="visually-hidden">
                {meta.title} directory
              </caption>
              <thead>
                <tr>
                  {cols.map((f) => (
                    <th key={f} scope="col">
                      {FIELD_LABELS[f] || f}
                    </th>
                  ))}
                  {type === 'halls' && <th scope="col">Capacity</th>}
                  <th scope="col" className="col-action">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r._id} className={editing?._id === r._id ? 'tr-editing' : ''}>
                    {cols.map((f, idx) =>
                      idx === 0 ? (
                        <th key={f} scope="row">
                          {r[f]}
                        </th>
                      ) : (
                        <td key={f}>{r[f]}</td>
                      )
                    )}
                    {type === 'halls' && (
                      <td className="td-cap">{Number(r.rows) * Number(r.cols)} seats</td>
                    )}
                    <td className="col-action">
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn-sm"
                          aria-label={`Edit ${r.name || r.roll || r.code}`}
                          onClick={() => startEdit(r)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-danger-outline btn-sm"
                          aria-label={`Delete ${r.name || r.roll || r.code}`}
                          onClick={() => handleDelete(r)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={cols.length + (type === 'halls' ? 2 : 1)} className="empty-row">
                      <span aria-hidden="true">🔍</span> No {type} match “{filter}”.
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

function csv(exam) {
  const rows = [
    ['roll', 'name', 'dept', 'hall', 'row', 'column'],
    ...exam.seats.map((s) => [
      s.student.roll,
      s.student.name,
      s.student.dept,
      s.hall.name,
      s.row + 1,
      s.col + 1,
    ]),
  ];
  const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' })
  );
  a.download = `${exam.title}.csv`;
  a.click();
}

function Planner({ exam, act }) {
  const [pick, setPick] = useState(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    setPick(null);
    setQ('');
  }, [exam._id]);

  const depts = [...new Set(exam.seats.map((s) => s.student.dept))].sort();
  const isLocked = exam.status === 'published';
  const query = q.trim().toLowerCase();

  const pickedSeat = pick ? exam.seats.find((x) => x.student._id === pick) : null;
  const matchCount = query
    ? exam.seats.filter((x) =>
        `${x.student.roll} ${x.student.name}`.toLowerCase().includes(query)
      ).length
    : 0;

  const choose = (id) => {
    if (isLocked) return;
    if (!pick || pick === id) return setPick(pick ? null : id);
    act(() => api(`exams/${exam._id}/swap`, 'POST', { a: pick, b: id }));
    setPick(null);
  };

  return (
    <section className="planner" aria-labelledby="planner-heading">
      <div className="planner-head">
        <div>
          <h3 id="planner-heading">
            <span aria-hidden="true">🪑</span> Seating Plan — {exam.title}
          </h3>
          <p className="hint">
            {isLocked
              ? '🔒 Published & locked. Seats can no longer be swapped.'
              : '🔄 Click any two occupied seats to swap them (same department cannot sit side by side).'}
          </p>
        </div>
        <span className={`status-pill ${isLocked ? 'published' : 'draft'}`}>
          {isLocked ? '✅ Published' : '📝 Draft'}
        </span>
      </div>

      {exam.seats.length === 0 ? (
        <div className="empty-card compact">
          <FloatingPencil size={68} />
          <h4>
            <span aria-hidden="true">🪑</span> No seats allocated yet
          </h4>
          <p>
            Click <strong>Allocate seats</strong> on this exam card to arrange students across the selected halls.
          </p>
        </div>
      ) : (
        <>
          <div className="planner-toolbar">
            <search className="planner-search">
              <label htmlFor="seat-search" className="visually-hidden">
                Search roll number or name in seating plan
              </label>
              <input
                id="seat-search"
                type="search"
                className="search-input"
                placeholder="Highlight roll number or name…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              {query && (
                <span className="match-pill">
                  {matchCount} match{matchCount === 1 ? '' : 'es'}
                </span>
              )}
            </search>

            {depts.length > 0 && (
              <div className="dept-legend" aria-label="Department colors">
                {depts.map((dept, i) => (
                  <span key={dept} className={`dept-chip d${i % 5}`}>
                    {dept}
                  </span>
                ))}
              </div>
            )}
          </div>

          {pickedSeat && (
            <div className="swap-banner" role="status">
              <span>
                <span aria-hidden="true">✨</span> Selected{' '}
                <strong>{pickedSeat.student.roll}</strong> ({pickedSeat.student.name}) — click another seat to swap.
              </span>
              <button type="button" className="btn-sm" onClick={() => setPick(null)}>
                Cancel
              </button>
            </div>
          )}

          {exam.halls.map((h) => {
            const total = h.rows * h.cols;
            const filled = exam.seats.filter((x) => x.hall._id === h._id).length;
            return (
              <div className="hall-card" key={h._id}>
                <div className="hall-header">
                  <h4>
                    <span aria-hidden="true">🏫</span> {h.building} · {h.name}
                  </h4>
                  <span className="pill">
                    {filled} / {total} seats filled
                  </span>
                </div>

                <div
                  tabIndex={0}
                  role="region"
                  aria-label={`Seating grid for ${h.building} ${h.name}`}
                  className="grid-scroll"
                >
                  <div className="grid-board">
                    <div className="blackboard">Blackboard / Invigilator Desk</div>

                    <div
                      className="grid-with-headers"
                      style={{
                        gridTemplateColumns: `2.4rem repeat(${h.cols}, minmax(5.5rem, 1fr))`,
                      }}
                    >
                      <span className="corner-label" aria-hidden="true" />
                      {Array.from({ length: h.cols }, (_, c) => (
                        <span key={`c-${c}`} className="axis-label col-label">
                          C{c + 1}
                        </span>
                      ))}

                      {Array.from({ length: h.rows }, (_, r) => (
                        <div className="grid-row-contents" key={`r-${r}`}>
                          <span className="axis-label row-label">R{r + 1}</span>
                          {Array.from({ length: h.cols }, (_, c) => {
                            const s = exam.seats.find(
                              (x) => x.hall._id === h._id && x.row === r && x.col === c
                            );
                            if (!s) {
                              return (
                                <span key={`${r}-${c}`} className="seat empty">
                                  Empty
                                </span>
                              );
                            }
                            const { _id, roll, name, dept } = s.student;
                            const isPicked = pick === _id;
                            const isHit =
                              Boolean(query) &&
                              `${roll} ${name}`.toLowerCase().includes(query);
                            const deptCls = `d${depts.indexOf(dept) % 5}`;
                            return (
                              <button
                                key={`${r}-${c}`}
                                type="button"
                                title={`${name} (${dept}) — Row ${r + 1}, Col ${c + 1}`}
                                onClick={() => choose(_id)}
                                disabled={isLocked}
                                aria-pressed={isLocked ? undefined : isPicked}
                                className={`seat ${deptCls} ${isPicked ? 'picked' : ''} ${
                                  isHit ? 'hit' : ''
                                } ${isLocked ? 'locked' : ''}`}
                              >
                                <span className="seat-roll">{roll}</span>
                                <small className="seat-dept">{dept}</small>
                                <span className="seat-name">{name}</span>
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </>
      )}
    </section>
  );
}

export function Exams() {
  const { list, error, act } = useList('exams');
  const subjects = useList('subjects').list;
  const halls = useList('halls').list;
  const [open, setOpen] = useState(null);
  const [dlError, setDlError] = useState('');

  const handleDownload = async (path, fallback) => {
    setDlError('');
    try {
      await downloadFile(path, fallback);
    } catch (err) {
      setDlError(err.message);
    }
  };

  const create = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const body = {
      ...Object.fromEntries(data),
      subjects: data.getAll('subjects'),
      halls: data.getAll('halls'),
    };
    if (await act(() => api('exams', 'POST', body))) form.reset();
  };

  const exam = list.find((e) => e._id === open);
  const post = (id, what) => act(() => api(`exams/${id}/${what}`, 'POST'));
  const publishedCount = list.filter((e) => e.status === 'published').length;

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h2>
            <span aria-hidden="true">📋</span> Exams
          </h2>
          <p className="subtitle">
            Schedule exams, allocate non-adjacent department seating, fine-tune seats and publish.
          </p>
        </div>
        <div className="pill-group">
          <span className="pill">{list.length} total</span>
          <span className="pill pill-brass">{publishedCount} published</span>
        </div>
      </div>

      <section className="card-form" aria-labelledby="create-exam-heading">
        <h3 id="create-exam-heading">Create a new exam</h3>
        <form onSubmit={create} className="exam-form">
          <div className="exam-fields">
            <div className="field field-wide">
              <label htmlFor="exam-title">Exam title</label>
              <input id="exam-title" name="title" placeholder="e.g. Midterm Algorithms" required />
            </div>
            <div className="field">
              <label htmlFor="exam-date">Date</label>
              <input id="exam-date" name="date" type="date" required />
            </div>
            <div className="field">
              <label htmlFor="exam-start">Start time</label>
              <input id="exam-start" name="start" type="time" required />
            </div>
            <div className="field">
              <label htmlFor="exam-end">End time</label>
              <input id="exam-end" name="end" type="time" required />
            </div>
          </div>

          <div className="exam-checks">
            <fieldset className="chip-group">
              <legend>
                <span aria-hidden="true">📚</span> Subjects
              </legend>
              {subjects.length ? (
                <div className="chips">
                  {subjects.map((s) => (
                    <label key={s._id} className="check-chip">
                      <input type="checkbox" name="subjects" value={s._id} />
                      <span>
                        <strong>{s.code}</strong>
                        {s.dept ? ` · ${s.dept}` : ''}
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="hint">No subjects yet — add some under the Subjects tab.</p>
              )}
            </fieldset>

            <fieldset className="chip-group">
              <legend>
                <span aria-hidden="true">🏫</span> Halls
              </legend>
              {halls.length ? (
                <div className="chips">
                  {halls.map((h) => (
                    <label key={h._id} className="check-chip">
                      <input type="checkbox" name="halls" value={h._id} />
                      <span>
                        <strong>{h.name}</strong> ({h.rows * h.cols})
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="hint">No halls yet — add some under the Halls tab.</p>
              )}
            </fieldset>
          </div>

          <div className="form-footer">
            <button type="submit" className="btn-primary">
              + Create exam
            </button>
          </div>
        </form>
      </section>

      {(error || dlError) && (
        <p className="error" role="alert">
          <span aria-hidden="true">⚠️</span> {error || dlError}
        </p>
      )}

      {list.length === 0 ? (
        <div className="empty-card">
          <OwlMascot size={96} />
          <h3>
            <span aria-hidden="true">📝</span> No exams scheduled yet
          </h3>
          <p>Use the form above to schedule your first exam and allocate seats.</p>
        </div>
      ) : (
        <div className="exam-list">
          {list.map((e) => {
            const isDraft = e.status === 'draft';
            const isOpen = open === e._id;
            return (
              <article className={`row ${isOpen ? 'row-open' : ''}`} key={e._id}>
                <div className="row-info">
                  <div className="row-title-line">
                    <b>{e.title}</b>
                    <span className={`status-pill ${isDraft ? 'draft' : 'published'}`}>
                      {isDraft ? '📝 Draft' : '✅ Published'}
                    </span>
                    {e.seats.length > 0 && (
                      <span className="pill pill-sm">{e.seats.length} seated</span>
                    )}
                  </div>
                  <p className="row-meta">
                    {e.date} · {e.start} – {e.end}
                    {e.halls.length ? ` · ${e.halls.map((h) => h.name).join(', ')}` : ''}
                  </p>
                </div>

                <div className="row-actions">
                  <button
                    type="button"
                    className={isOpen ? 'btn-active' : ''}
                    onClick={() => setOpen(e._id)}
                  >
                    View plan
                  </button>
                  {isDraft && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(e._id);
                          post(e._id, 'allocate');
                        }}
                      >
                        Allocate seats
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => post(e._id, 'publish')}
                      >
                        Publish
                      </button>
                      <button
                        type="button"
                        className="btn-danger-outline"
                        onClick={() => act(() => api(`exams/${e._id}`, 'DELETE'))}
                      >
                        Delete
                      </button>
                    </>
                  )}
                  {e.seats.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          handleDownload(`exams/${e._id}/seating.pdf`, `${e.title}_seating.pdf`)
                        }
                      >
                        <span aria-hidden="true">📄</span> Seating PDF
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDownload(`exams/${e._id}/export.xlsx`, `${e.title}_seating.xlsx`)
                        }
                      >
                        <span aria-hidden="true">📊</span> Excel
                      </button>
                      <button type="button" onClick={() => csv(e)}>
                        CSV
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {exam && <Planner exam={exam} act={act} />}
    </main>
  );
}
