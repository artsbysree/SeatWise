import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Student, Subject, Hall, Exam, Audit } from './models.js';

await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User, Student, Subject, Hall, Exam, Audit].map((m) => m.deleteMany()));
const user = async (username, password, role, name = username) =>
  User.create({ username, name, role, password: await bcrypt.hash(password, 10) });
await user('admin', 'admin123', 'admin');
await user('officer', 'officer123', 'officer');
for (const dept of ['CSD', 'ECE', 'MECH']) {
  await Subject.create({ code: `${dept}501`, name: `${dept} Core`, dept, semester: 5 });
  for (let i = 1; i <= 8; i++) {
    const roll = `${dept}${String(i).padStart(3, '0')}`;
    await Student.create({ roll, name: `Student ${roll}`, dept, semester: 5 });
    await user(roll, roll, 'student');
  }
}
await Hall.create([{ building: 'Main', floor: '1', name: 'A101', rows: 4, cols: 5 }, { building: 'Main', floor: '1', name: 'A102', rows: 4, cols: 5 }]);
console.log('Seeded');
await mongoose.disconnect();
