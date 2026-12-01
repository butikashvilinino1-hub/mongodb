import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './db.js';
import Student from './student.model.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// JSON Middleware
app.use(express.json());

// Test GET Endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Server is running' });
});

// Get all students
app.get('/students', async (req, res) => {
  try {
    const students = await Student.find();
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students', error: error.message });
  }
});

// Get student by ID
app.get('/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json(student);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }
    res.status(500).json({ message: 'Error fetching student', error: error.message });
  }
});

// Create a new student
app.post('/students', async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: 'Request body cannot be empty' });
    }

    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid student data', error: error.message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Student already exists', error: error.message });
    }
    res.status(500).json({ message: 'Error creating student', error: error.message });
  }
});

// Update student by ID
app.put('/students/:id', async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: 'Request body cannot be empty' });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json(updatedStudent);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid student ID or data', error: error.message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Duplicate field value', error: error.message });
    }
    res.status(500).json({ message: 'Error updating student', error: error.message });
  }
});

// Delete student by ID
app.delete('/students/:id', async (req, res) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);

    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json({ message: 'Student deleted successfully', student: deletedStudent });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }
    res.status(500).json({ message: 'Error deleting student', error: error.message });
  }
});

// Connect to Database and start server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
