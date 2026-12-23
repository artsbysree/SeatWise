import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cors from 'cors';
import cookies from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User, Student, Subject, Hall, Exam, Audit } from './models.js';
import { allocate, breaksRule } from './alloc.js';
import { writeHallTicketPDF, writeSeatingChartPDF, writeExamExcel } from './exports.js';

const { MONGO_URI, JWT_SECRET, PORT = 5000, CLIENT_URL } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in .env');
const app = express();
app.use(helmet(), cors({ origin: CLIENT_URL, credentials: true }), express.json(), cookies());

const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const log = (req, action) => Audit.create({ user: req.user.username, action });
const auth = (...roles) => (req, res, next) => {
  try { req.user = jwt.verify(req.cookies.token, JWT_SECRET); }
  catch { return res.status(401).json({ error: 'Please log in' }); }
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Not allowed' });
  next();
};
const staff = auth('admin', 'officer');
const admin = auth('admin');

app.post('/api/login', async (req, res) => {
  const { username, password } = z.object({ username: z.string(), password: z.string() }).parse(req.body);
  const u = await User.findOne({ username });
  if (!u || !(await bcrypt.compare(password, u.password))) fail(401, 'Wrong username or password');
  if (u.status === 'pending') fail(403, 'Your account is pending admin approval');
  const user = { username: u.username, name: u.name, role: u.role };
  res.cookie('token', jwt.sign(user, JWT_SECRET, { expiresIn: '8h' }),
    { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 288e5 });
  res.json(user);
});

app.post('/api/signup', async (req, res) => {
  const data = z.object({
    roll: z.string().trim().min(1, 'Roll number is required'),
    name: z.string().trim().min(1, 'Name is required'),
    dept: z.string().trim().min(1, 'Department is required'),
    semester: z.coerce.number().int().min(1, 'Semester must be 1–50').max(50, 'Semester must be 1–50'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
  }).parse(req.body);

  const [studentExists, userExists] = await Promise.all([
    Student.exists({ roll: data.roll }),
    User.exists({ username: data.roll }),
  ]);
  if (studentExists || userExists) fail(409, 'That roll number is already registered');

  const passwordHash = await bcrypt.hash(data.password, 10);
  const student = await Student.create({
    roll: data.roll,
    name: data.name,
    dept: data.dept,
    semester: data.semester,
    status: 'pending',
  });
  try {
    await User.create({
      name: data.name,
      username: data.roll,
      password: passwordHash,
      role: 'student',
      status: 'pending',
    });
  } catch (err) {
    await Student.findByIdAndDelete(student._id);
    throw err;
  }
  await Audit.create({ user: data.roll, action: 'student signup requested' });
  res.status(201).json({
    ok: true,
    status: 'pending',
    message: 'Sign-up submitted! Please wait for admin approval before logging in.',
  });
});
app.post('/api/logout', (req, res) => res.clearCookie('token').json({ ok: true }));
app.get('/api/me', auth('admin', 'officer', 'student'), (req, res) => res.json(req.user));

const text = z.string().trim().min(1);
const count = z.coerce.number().int().min(1).max(50);
const resources = {
  students: [Student, z.object({ roll: text, name: text, dept: text, semester: count })],
  subjects: [Subject, z.object({ code: text, name: text, dept: text, semester: count })],
  halls: [Hall, z.object({ building: text, floor: text, name: text, rows: count, cols: count })],
};
for (const [path, [Model, schema]] of Object.entries(resources)) {
  app.get(`/api/${path}`, staff, async (req, res) => {
    const query = path === 'students' ? { status: { $ne: 'pending' } } : {};
    res.json(await Model.find(query).lean());
  });
  app.post(`/api/${path}`, staff, async (req, res) => {
    const doc = await Model.create(schema.parse(req.body));
    if (path === 'students') // first password is the roll number
      await User.create({ name: doc.name, username: doc.roll, password: await bcrypt.hash(doc.roll, 10), role: 'student', status: 'approved' });
    await log(req, `added ${path} ${doc._id}`);
    res.status(201).json(doc);
  });
  app.put(`/api/${path}/:id`, staff, async (req, res) => {
    const parsed = schema.parse(req.body);
    const existing = await Model.findById(req.params.id) || fail(404, 'Record not found');
    if (path === 'halls') {
      const usedExams = await Exam.find({ 'seats.hall': existing._id }).select('seats').lean();
      for (const ex of usedExams) {
        for (const s of ex.seats) {
          if (String(s.hall) === String(existing._id) && (s.row >= parsed.rows || s.col >= parsed.cols)) {
            fail(409, 'Cannot shrink hall below assigned seats');
          }
        }
      }
    }
    const oldRoll = existing.roll;
    if (path === 'students' && parsed.roll !== oldRoll) {
      if (await User.exists({ username: parsed.roll })) fail(409, 'That roll number is already used by an account');
    }
    Object.assign(existing, parsed);
    await existing.save();
    if (path === 'students') {
      await User.updateOne(
        { username: oldRoll, role: 'student' },
        { $set: { username: existing.roll, name: existing.name } }
      );
    }
    await log(req, `updated ${path} ${existing._id}`);
    res.json(existing);
  });
  app.delete(`/api/${path}/:id`, staff, async (req, res) => {
    const field = { students: 'seats.student', subjects: 'subjects', halls: 'halls' }[path];
    if (await Exam.exists({ [field]: req.params.id })) fail(409, 'Used in an exam. Delete that exam first.');
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (path === 'students' && doc) await User.deleteOne({ username: doc.roll, role: 'student' });
    await log(req, `deleted ${path} ${req.params.id}`);
    res.json({ ok: true });
  });
}

const full = (q) => q.populate('subjects halls seats.student seats.hall');
const draft = async (id) => {
  const exam = await Exam.findById(id) || fail(404, 'Exam not found');
  if (exam.status === 'published') fail(409, 'Plan is published and locked');
  return exam;
};
const eligible = async (exam) => {
  const subjects = await Subject.find({ _id: { $in: exam.subjects } });
  return Student.find({
    status: { $ne: 'pending' },
    $or: subjects.map(({ dept, semester }) => ({ dept, semester })),
  }).lean();
};

app.get('/api/exams', staff, async (req, res) => res.json(await full(Exam.find().sort('date start'))));
app.post('/api/exams', staff, async (req, res) => {
  const time = z.string().regex(/^\d\d:\d\d$/);
  const data = z.object({
    title: text, date: z.string().date(), start: time, end: time,
    subjects: z.array(text).min(1), halls: z.array(text).min(1)
  })
    .refine((d) => d.start < d.end, 'End time must be after start time').parse(req.body);
  const groups = (list) => list.map((s) => `${s.dept}-${s.semester}`);
  const mine = groups(await Subject.find({ _id: { $in: data.subjects } }));
  const overlap = await Exam.find({ date: data.date, start: { $lt: data.end }, end: { $gt: data.start } }).populate('subjects');
  for (const e of overlap) {
    if (groups(e.subjects).some((g) => mine.includes(g))) fail(409, `Students clash with "${e.title}"`);
    if (e.halls.some((h) => data.halls.includes(String(h)))) fail(409, `Hall clash with "${e.title}"`);
  }
  const exam = await Exam.create(data);
  await log(req, `created exam ${exam.title}`);
  res.status(201).json(exam);
});
app.delete('/api/exams/:id', staff, async (req, res) => {
  await (await draft(req.params.id)).deleteOne();
  res.json({ ok: true });
});
app.post('/api/exams/:id/allocate', staff, async (req, res) => {
  const exam = await draft(req.params.id);
  const found = await Hall.find({ _id: { $in: exam.halls } }).lean();
  const students = await eligible(exam);
  if (!students.length) fail(400, 'No eligible students');
  const { seats, unseated } = allocate(students, found);
  if (unseated) fail(400, `Insufficient capacity: ${unseated} students cannot be seated. Add a hall.`);
  exam.seats = seats;
  await exam.save();
  await log(req, `allocated ${exam.title}`);
  res.json({ ok: true });
});

const deptMap = async (exam) => Object.fromEntries((await eligible(exam)).map((s) => [String(s._id), s.dept]));
app.post('/api/exams/:id/swap', staff, async (req, res) => {
  const { a, b } = z.object({ a: text, b: text }).parse(req.body);
  const exam = await draft(req.params.id);
  const x = exam.seats.find((s) => String(s.student) === a), y = exam.seats.find((s) => String(s.student) === b);
  if (!x || !y) fail(404, 'Seat not found');
  [x.student, y.student] = [y.student, x.student];
  if (breaksRule(exam.seats, await deptMap(exam))) fail(400, 'Swap would seat the same department side by side');
  await exam.save();
  await log(req, `swapped seats in ${exam.title}`);
  res.json({ ok: true });
});
app.post('/api/exams/:id/publish', staff, async (req, res) => {
  const exam = await draft(req.params.id);
  const depts = await deptMap(exam);
  const seated = new Set(exam.seats.map((s) => String(s.student)));
  if (!seated.size || seated.size !== Object.keys(depts).length || !Object.keys(depts).every((id) => seated.has(id))
    || breaksRule(exam.seats, depts)) fail(400, 'Plan is out of date or invalid. Allocate again.');
  exam.status = 'published';
  await exam.save();
  await log(req, `published ${exam.title}`);
  res.json({ ok: true });
});

const seatsFor = async (roll) => {
  const student = await Student.findOne({ roll, status: { $ne: 'pending' } }) || fail(404, 'No student with that roll number');
  const exams = await full(Exam.find({ status: 'published', 'seats.student': student._id }).sort('date start'));
  return exams.map((e) => {
    const s = e.seats.find((x) => String(x.student._id) === String(student._id));
    return {
      roll, name: student.name, title: e.title, date: e.date, start: e.start, end: e.end,
      building: s.hall.building, floor: s.hall.floor, hall: s.hall.name, seat: `R${s.row + 1}-C${s.col + 1}`
    };
  });
};
app.get('/api/me/profile', auth('student'), async (req, res) => {
  const student = await Student.findOne({ roll: req.user.username })
    .select('roll name dept semester -_id')
    .lean() || fail(404, 'Student profile not found');
  res.json(student);
});
app.get('/api/me/exams', auth('student'), async (req, res) => res.json(await seatsFor(req.user.username)));
app.get('/api/lookup/:roll', async (req, res) =>
  res.json((await seatsFor(req.params.roll)).map(({ name, ...rest }) => rest)));
app.post('/api/me/password', auth('admin', 'officer', 'student'), async (req, res) => {
  const { currentPassword, newPassword } = z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  }).parse(req.body);
  const u = await User.findOne({ username: req.user.username }) || fail(404, 'Account not found');
  if (!(await bcrypt.compare(currentPassword, u.password))) fail(400, 'Current password is incorrect');
  if (currentPassword === newPassword) fail(400, 'New password must be different from current password');
  u.password = await bcrypt.hash(newPassword, 10);
  await u.save();
  await log(req, 'changed own password');
  res.json({ ok: true });
});

app.get('/api/me/hall-ticket.pdf', auth('student'), async (req, res) => {
  const student = await Student.findOne({ roll: req.user.username })
    .select('roll name dept semester -_id')
    .lean() || fail(404, 'Student profile not found');
  const exams = await seatsFor(req.user.username);
  writeHallTicketPDF(res, student, exams);
});

app.get('/api/exams/:id/seating.pdf', staff, async (req, res) => {
  const exam = await full(Exam.findById(req.params.id)) || fail(404, 'Exam not found');
  writeSeatingChartPDF(res, exam);
});

app.get('/api/exams/:id/export.xlsx', staff, async (req, res) => {
  const exam = await full(Exam.findById(req.params.id)) || fail(404, 'Exam not found');
  await writeExamExcel(res, exam);
});

app.get('/api/dashboard', staff, async (req, res) => {
  const [byDept, examAgg, hallAgg, subjects, officers, students, pendingStudents] = await Promise.all([
    Student.aggregate([
      { $match: { status: { $ne: 'pending' } } },
      { $group: { _id: '$dept', students: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Exam.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Hall.aggregate([
      { $group: { _id: null, count: { $sum: 1 }, capacity: { $sum: { $multiply: ['$rows', '$cols'] } } } },
    ]),
    Subject.countDocuments(),
    User.countDocuments({ role: 'officer' }),
    Student.countDocuments({ status: { $ne: 'pending' } }),
    Student.countDocuments({ status: 'pending' }),
  ]);
  const draftExams = examAgg.find((e) => e._id === 'draft')?.count || 0;
  const publishedExams = examAgg.find((e) => e._id === 'published')?.count || 0;
  const hallStats = hallAgg[0] || { count: 0, capacity: 0 };
  res.json({
    counts: {
      students,
      pendingStudents,
      subjects,
      halls: hallStats.count,
      capacity: hallStats.capacity,
      exams: draftExams + publishedExams,
      draftExams,
      publishedExams,
      officers,
    },
    departments: byDept.map((d) => ({ dept: d._id, students: d.students })),
  });
});

app.get('/api/approvals', admin, async (req, res) => {
  const pending = await Student.find({ status: 'pending' })
    .select('roll name dept semester createdAt')
    .sort({ createdAt: -1 })
    .lean();
  res.json(pending);
});

app.post('/api/approvals/:id/approve', admin, async (req, res) => {
  const student = await Student.findOne({ _id: req.params.id, status: 'pending' })
    || fail(404, 'Pending sign-up not found');
  student.status = 'approved';
  await student.save();
  await User.updateOne(
    { username: student.roll, role: 'student' },
    { $set: { status: 'approved', name: student.name } }
  );
  await log(req, `approved student ${student.roll}`);
  res.json({ ok: true });
});

app.delete('/api/approvals/:id', admin, async (req, res) => {
  const student = await Student.findOneAndDelete({ _id: req.params.id, status: 'pending' })
    || fail(404, 'Pending sign-up not found');
  await User.deleteOne({ username: student.roll, role: 'student', status: 'pending' });
  await log(req, `rejected student signup ${student.roll}`);
  res.json({ ok: true });
});

app.get('/api/audit', admin, async (req, res) => {
  const raw = Number(req.query.limit) || 100;
  const limit = Math.min(Math.max(raw, 1), 200);
  const logs = await Audit.find().sort({ createdAt: -1 }).limit(limit).lean();
  res.json(logs);
});

app.get('/api/officers', admin, async (req, res) => {
  const list = await User.find({ role: 'officer' }).select('username name role').sort('username').lean();
  res.json(list);
});

app.post('/api/officers', admin, async (req, res) => {
  const data = z.object({
    name: text,
    username: text.min(3, 'Username must be at least 3 characters'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  }).parse(req.body);
  const doc = await User.create({
    name: data.name,
    username: data.username,
    password: await bcrypt.hash(data.password, 10),
    role: 'officer',
  });
  await log(req, `created officer ${doc.username}`);
  res.status(201).json({ _id: doc._id, username: doc.username, name: doc.name, role: doc.role });
});

app.delete('/api/officers/:id', admin, async (req, res) => {
  const doc = await User.findOneAndDelete({ _id: req.params.id, role: 'officer' });
  if (!doc) fail(404, 'Officer account not found');
  await log(req, `deleted officer ${doc.username}`);
  res.json({ ok: true });
});

app.get('/api/stats', staff, async (req, res) => res.json(await Student.aggregate([
  { $group: { _id: '$dept', students: { $sum: 1 } } }, { $sort: { _id: 1 } }])));

app.use((err, req, res, next) => {
  if (err instanceof z.ZodError) return res.status(400).json({ error: err.issues.map((i) => `${i.path} ${i.message}`).join(', ') });
  if (err.code === 11000) return res.status(409).json({ error: 'That record already exists' });
  if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid id' });
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Server error' });
});
import { fileURLToPath } from 'node:url';
const distPath = fileURLToPath(new URL('../frontend/dist', import.meta.url));
app.use(express.static(distPath));

app.get('/', (req, res) => {
  res.send('Seatwise API is running!');
});

await mongoose.connect(MONGO_URI);
app.listen(PORT, '0.0.0.0', () => console.log(`API on ${PORT}`));
