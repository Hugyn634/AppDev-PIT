// routes/students.js
// All student-related API endpoints

const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ─── Validation Helper ────────────────────────────────────────────────────────
function validateStudent(data) {
  const { student_number, first_name, last_name, course, year_level } = data;
  const errors = [];

  if (!student_number || student_number.trim() === '')
    errors.push('Student number is required');
  if (!first_name || first_name.trim() === '')
    errors.push('First name is required');
  if (!last_name || last_name.trim() === '')
    errors.push('Last name is required');
  if (!course || course.trim() === '')
    errors.push('Course is required');
  if (!year_level || isNaN(year_level) || year_level < 1 || year_level > 6)
    errors.push('Year level must be a number between 1 and 6');

  return errors;
}

// ─── GET /api/students ────────────────────────────────────────────────────────
// Get all students ordered by last name ASC
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM students ORDER BY last_name ASC'
    );
    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (err) {
    console.error('Error fetching students:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching students',
      error: err.message
    });
  }
});

// ─── GET /api/students/search/:keyword ───────────────────────────────────────
// Search students by name using LIKE
// NOTE: Must be defined BEFORE /:id to avoid route conflict
router.get('/search/:keyword', async (req, res) => {
  try {
    const keyword = `%${req.params.keyword}%`;
    const [rows] = await db.query(
      `SELECT * FROM students
       WHERE last_name LIKE ? OR first_name LIKE ? OR student_number LIKE ?
       ORDER BY last_name ASC`,
      [keyword, keyword, keyword]
    );
    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (err) {
    console.error('Error searching students:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while searching students',
      error: err.message
    });
  }
});

// ─── GET /api/students/:id ────────────────────────────────────────────────────
// Get a single student by ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM students WHERE id = ?',
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Student with ID ${req.params.id} not found`
      });
    }

    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (err) {
    console.error('Error fetching student:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching student',
      error: err.message
    });
  }
});

// ─── POST /api/students ───────────────────────────────────────────────────────
// Add a new student
router.post('/', async (req, res) => {
  const errors = validateStudent(req.body);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  const { student_number, first_name, last_name, course, year_level } = req.body;

  try {
    const [result] = await db.query(
      `INSERT INTO students (student_number, first_name, last_name, course, year_level)
       VALUES (?, ?, ?, ?, ?)`,
      [student_number.trim(), first_name.trim(), last_name.trim(), course.trim(), parseInt(year_level)]
    );

    // Fetch the newly created student to return it
    const [newStudent] = await db.query(
      'SELECT * FROM students WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Student added successfully',
      data: newStudent[0]
    });
  } catch (err) {
    console.error('Error adding student:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Student number already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while adding student',
      error: err.message
    });
  }
});

// ─── PUT /api/students/:id ────────────────────────────────────────────────────
// Update a student record
router.put('/:id', async (req, res) => {
  const errors = validateStudent(req.body);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  const { student_number, first_name, last_name, course, year_level } = req.body;

  try {
    // Check if student exists
    const [existing] = await db.query(
      'SELECT * FROM students WHERE id = ?',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Student with ID ${req.params.id} not found`
      });
    }

    const [result] = await db.query(
      `UPDATE students
       SET student_number = ?, first_name = ?, last_name = ?, course = ?, year_level = ?
       WHERE id = ?`,
      [student_number.trim(), first_name.trim(), last_name.trim(), course.trim(), parseInt(year_level), req.params.id]
    );

    // Fetch updated student
    const [updated] = await db.query(
      'SELECT * FROM students WHERE id = ?',
      [req.params.id]
    );

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: updated[0]
    });
  } catch (err) {
    console.error('Error updating student:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Student number already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while updating student',
      error: err.message
    });
  }
});

// ─── DELETE /api/students/:id ─────────────────────────────────────────────────
// Delete a student record
router.delete('/:id', async (req, res) => {
  try {
    // Check if student exists
    const [existing] = await db.query(
      'SELECT * FROM students WHERE id = ?',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Student with ID ${req.params.id} not found`
      });
    }

    await db.query(
      'DELETE FROM students WHERE id = ?',
      [req.params.id]
    );

    res.status(200).json({
      success: true,
      message: `Student "${existing[0].first_name} ${existing[0].last_name}" deleted successfully`
    });
  } catch (err) {
    console.error('Error deleting student:', err);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting student',
      error: err.message
    });
  }
});

module.exports = router;
