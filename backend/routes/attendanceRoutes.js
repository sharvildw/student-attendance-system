const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

router.post('/', async (req, res) => {
  try {
    const { studentId, status, date } = req.body;
    
    if (!studentId || !status) {
      return res.status(400).json({ error: 'Student ID and status are required' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const attendanceDate = date ? new Date(date) : new Date();
    attendanceDate.setHours(0, 0, 0, 0);

    const existingAttendance = await Attendance.findOne({
      studentId,
      date: {
        $gte: attendanceDate,
        $lt: new Date(attendanceDate.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    if (existingAttendance) {
      existingAttendance.status = status;
      await existingAttendance.save();
      return res.json(existingAttendance);
    }

    const attendance = new Attendance({
      studentId,
      status,
      date: attendanceDate
    });
    await attendance.save();
    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { date } = req.query;
    let query = {};

    if (date) {
      const searchDate = new Date(date);
      searchDate.setHours(0, 0, 0, 0);
      const nextDate = new Date(searchDate.getTime() + 24 * 60 * 60 * 1000);
      query.date = { $gte: searchDate, $lt: nextDate };
    }

    const attendance = await Attendance.find(query)
      .populate('studentId', 'name rollNumber class')
      .sort({ date: -1 });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/report', async (req, res) => {
  try {
    const students = await Student.find();
    const attendance = await Attendance.find();

    const report = students.map(student => {
      const studentAttendance = attendance.filter(
        a => a.studentId.toString() === student._id.toString()
      );
      const totalDays = studentAttendance.length;
      const presentDays = studentAttendance.filter(a => a.status === 'Present').length;
      const percentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(2) : 0;

      return {
        student,
        totalDays,
        presentDays,
        absentDays: totalDays - presentDays,
        percentage
      };
    });

    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/report/:studentId', async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const attendance = await Attendance.find({ studentId: req.params.studentId });
    const totalDays = attendance.length;
    const presentDays = attendance.filter(a => a.status === 'Present').length;
    const percentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(2) : 0;

    res.json({
      student,
      attendance,
      totalDays,
      presentDays,
      absentDays: totalDays - presentDays,
      percentage
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;