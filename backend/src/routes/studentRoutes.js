const express = require('express');
const Student = require('../models/Student');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes here require authentication
router.use(auth);

// Create student
router.post('/', async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create student' });
  }
});

// Get all students with search and basic stats
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const query = {};

    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [
        { name: regex },
        { rollNumber: regex },
        { course: regex },
        { batch: regex },
      ];
    }

    const students = await Student.find(query).sort({ createdAt: -1 });

    const totalStudents = await Student.countDocuments(query);
    const activeStudents = await Student.countDocuments({ ...query, status: 'active' });
    const completedStudents = await Student.countDocuments({ ...query, status: 'completed' });

    res.json({
      students,
      stats: {
        totalStudents,
        activeStudents,
        completedStudents,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch students' });
  }
});

// Get single student
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch student' });
  }
});

// Update student
router.put('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update student' });
  }
});

// Delete student
router.delete('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete student' });
  }
});

module.exports = router;