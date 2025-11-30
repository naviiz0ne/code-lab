const express = require('express');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

// Mark attendance for a date
router.post('/', async (req, res) => {
  try {
    const { studentId, date, status, remarks } = req.body;

    if (!studentId || !date) {
      return res
        .status(400)
        .json({ message: 'studentId and date are required' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const record = await Attendance.findOneAndUpdate(
      { student: studentId, date },
      { status: status || 'present', remarks: remarks || '' },
      { upsert: true, new: true, runValidators: true }
    ).populate('student');

    res.status(201).json(record);
  } catch (err) {
    res
      .status(400)
      .json({ message: err.message || 'Failed to mark attendance' });
  }
});

// Get attendance by date or student
router.get('/', async (req, res) => {
  try {
    const { date, studentId } = req.query;
    const query = {};

    if (date) {
      query.date = new Date(date);
    }
    if (studentId) {
      query.student = studentId;
    }

    const records = await Attendance.find(query)
      .populate('student', 'name rollNumber course batch')
      .sort({ date: -1 });

    res.json(records);
  } catch (err) {
    res
      .status(500)
      .json({ message: err.message || 'Failed to fetch attendance' });
  }
});

module.exports = router;