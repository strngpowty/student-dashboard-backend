const bcrypt = require('bcryptjs');

exports.seed = async function (knex) {
  await knex('scores').del();
  await knex('notes').del();
  await knex('practice_exams').del();
  await knex('exams').del();
  await knex('students').del();

  const hashedPassword = await bcrypt.hash('password123', 10);

  // ✅ For MySQL: Insert and then get the ID separately
  await knex('students').insert({
    first_name: 'Jennie',
    last_name: 'RubyJane',
    email: 'jrubyj@bp.com',
    password: hashedPassword,
    phone: '+1234567890',
    city: 'New York',
    state: 'NY',
    country: 'USA',
    photo_url: null,
    photo_public_id: null
  });

  // ✅ Get the inserted student ID (MySQL compatible)
  const student = await knex('students').where({ email: 'jrubyj@bp.com' }).first();
  const studentId = student.id;

  // Insert exams
  await knex('exams').insert([
    {
      student_id: studentId,
      exam_name: 'Mathematics Final',
      status: 'completed',
      score: 85,
      taken_at: new Date('2024-01-15')
    },
    {
      student_id: studentId,
      exam_name: 'Physics Midterm',
      status: 'completed', 
      score: 92,
      taken_at: new Date('2024-02-20')
    },
    {
      student_id: studentId,
      exam_name: 'Chemistry Final',
      status: 'current',
      score: null,
      taken_at: null
    }
  ]);

  // Get exam IDs for notes
  const exams = await knex('exams').where({ student_id: studentId });
  const mathExam = exams.find(e => e.exam_name === 'Mathematics Final');
  const physicsExam = exams.find(e => e.exam_name === 'Physics Midterm');

  await knex('practice_exams').insert([
    {
      student_id: studentId,
      exam_name: 'Math Practice Test 1',
      status: 'completed',
      score: 78,
      taken_at: new Date('2024-01-10')
    },
    {
      student_id: studentId,
      exam_name: 'Physics Practice Test 1',
      status: 'completed',
      score: 88,
      taken_at: new Date('2024-02-15')
    },
    {
      student_id: studentId, 
      exam_name: 'Chemistry Practice Test 1',
      status: 'new',
      score: null,
      taken_at: null
    }
  ]);

  await knex('notes').insert([
    {
      student_id: studentId,
      exam_id: mathExam.id,
      note: 'Need to review calculus concepts. Struggled with optimization problems.'
    },
    {
      student_id: studentId,
      exam_id: physicsExam.id, 
      note: 'Excellent performance in mechanics. Keep up the good work!'
    },
    {
      student_id: studentId,
      exam_id: null,
      note: 'Remember to schedule study sessions for upcoming chemistry exam.'
    }
  ]);

  await knex('scores').insert([
    {
      student_id: studentId,
      exam_type: 'Mathematics',
      highest_score: 85,
      last_score: 85
    },
    {
      student_id: studentId,
      exam_type: 'Physics', 
      highest_score: 92,
      last_score: 92
    },
    {
      student_id: studentId,
      exam_type: 'Chemistry',
      highest_score: 0,
      last_score: 0
    }
  ]);
};