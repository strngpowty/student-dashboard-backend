const express = require('express');
const router = express.Router();
const db = require('../db'); 
const authMiddleware = require('../middleware/authMiddleware');
const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const DEFAULT_PROFILE_IMAGE = 'https://res.cloudinary.com/dwfok9izt/image/upload/v1757205870/profile_gqppcp.svg';

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'student-dashboard/profiles',
    format: async (req, file) => 'jpg',
    public_id: (req, file) => {
      return `user-${req.user.id}-${Date.now()}`;
    },
    transformation: [
      { width: 300, height: 300, crop: 'fill', gravity: 'face' },
      { quality: 'auto:good' }
    ]
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const student = await db('students')
      .where({ id: req.user.id })
      .select('id', 'first_name', 'last_name', 'email', 'phone', 'city', 'state', 'country', 'photo_url', 'photo_public_id')
      .first();
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    const profileData = {
      ...student,
      photo_url: student.photo_url || DEFAULT_PROFILE_IMAGE
    };
    
    res.json(profileData);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { first_name, last_name, phone, city, state, country } = req.body;
    
    const updates = {};
    if (first_name) updates.first_name = first_name;
    if (last_name) updates.last_name = last_name;
    if (phone) updates.phone = phone;
    if (city) updates.city = city;
    if (state) updates.state = state;
    if (country) updates.country = country;

    await db('students')
      .where({ id: req.user.id })
      .update(updates);

    const updatedStudent = await db('students')
      .where({ id: req.user.id })
      .select('id', 'first_name', 'last_name', 'email', 'phone', 'city', 'state', 'country', 'photo_url', 'photo_public_id')
      .first();

    const responseData = {
      ...updatedStudent,
      photo_url: updatedStudent.photo_url || DEFAULT_PROFILE_IMAGE
    };

    res.json(responseData);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

router.post('/profile/photo', authMiddleware, upload.single('profilePhoto'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const photoUrl = req.file.path;
    const publicId = req.file.filename;

    await db('students')
      .where({ id: req.user.id })
      .update({ 
        photo_url: photoUrl,
        photo_public_id: publicId
      });

    res.json({ 
      message: 'Profile photo uploaded successfully',
      photoUrl: photoUrl 
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to upload profile photo' });
  }
});

router.delete('/profile/photo', authMiddleware, async (req, res) => {
  try {
    const student = await db('students')
      .where({ id: req.user.id })
      .select('photo_public_id')
      .first();

    if (student.photo_public_id) {
      try {
        await cloudinary.uploader.destroy(student.photo_public_id);
      } catch (cloudinaryError) {
        console.warn('Cloudinary deletion failed:', cloudinaryError);
      }
    }

    await db('students')
      .where({ id: req.user.id })
      .update({ 
        photo_url: null,
        photo_public_id: null
      });

    res.json({ 
      message: 'Profile photo deleted successfully',
      photoUrl: DEFAULT_PROFILE_IMAGE
    });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: 'Failed to delete profile photo' });
  }
});

router.get('/students', authMiddleware, async (req, res) => {
  try {
    const students = await db('students').select('*');
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

router.get('/exams', authMiddleware, async (req, res) => {
  try {
    const exams = await db('exams')
      .where({ student_id: req.user.id })
      .select('*');
    res.json(exams);
  } catch (err) {    
    res.status(500).json({ error: 'Failed to fetch exams' });
  }
});

router.get('/scores', authMiddleware, async (req, res) => {
  try {
    const scores = await db('scores')
      .where({ student_id: req.user.id })
      .select('*');
    res.json(scores);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch scores' });
  }
});

router.get('/notes', authMiddleware, async (req, res) => {
  try {
    const notes = await db('notes')
      .where({ student_id: req.user.id })
      .select('*');
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

router.post('/notes', authMiddleware, async (req, res) => {
  try {
    const { exam_id, note } = req.body;
    
    if (!note) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const [id] = await db('notes').insert({ 
      student_id: req.user.id, 
      exam_id: exam_id || null, 
      note 
    });
    
    const newNote = await db('notes').where({ id }).first();
    res.status(201).json(newNote);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create note' });
  }
});

router.get('/practice_exams', authMiddleware, async (req, res) => {
  try {
    const practiceExams = await db('practice_exams')
      .where({ student_id: req.user.id })
      .select('*');
    res.json(practiceExams);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch practice exams' });
  }
});

module.exports = router;