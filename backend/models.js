import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const str = { type: String, required: true, trim: true };
const num = { type: Number, required: true, min: 1 };
const ref = (r) => ({ type: Schema.Types.ObjectId, ref: r });

export const User = model('User', new Schema({
  name: str,
  username: { ...str, unique: true },
  password: str,
  role: { type: String, enum: ['admin', 'officer', 'student'], required: true },
  status: { type: String, enum: ['pending', 'approved'], default: 'approved' },
}));
export const Student = model('Student', new Schema({
  roll: { ...str, unique: true },
  name: str,
  dept: str,
  semester: num,
  status: { type: String, enum: ['pending', 'approved'], default: 'approved' },
}, { timestamps: true }));
export const Subject = model('Subject', new Schema({ code: { ...str, unique: true }, name: str, dept: str, semester: num }));
export const Hall = model('Hall', new Schema({ building: str, floor: str, name: str, rows: num, cols: num }));
export const Exam = model('Exam', new Schema({ title: str, date: str, start: str, end: str,
  subjects: [ref('Subject')], halls: [ref('Hall')],
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  seats: [{ _id: false, student: ref('Student'), hall: ref('Hall'), row: Number, col: Number }] }, { timestamps: true }));
export const Audit = model('Audit', new Schema({ user: String, action: String }, { timestamps: true }));
