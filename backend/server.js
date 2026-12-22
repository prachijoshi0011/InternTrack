
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Application database structure
const applicationSchema = new mongoose.Schema({
  company: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true
  },
  status: {
    type: String,
    default: 'Applied'
  }
});

const Application = mongoose.model('Application', applicationSchema);

// Convert MongoDB documents into frontend-friendly objects
function formatApplication(app) {
  return {
    id: app._id.toString(),
    company: app.company,
    role: app.role,
    date: app.date,
    status: app.status
  };
}

// Test route
app.get('/', (req, res) => {
  res.send('InternTrack Backend is running!');
});

// GET: Fetch all applications
app.get('/api/applications', async (req, res) => {
  try {
    const applications = await Application.find().sort({ _id: -1 });
    res.json(applications.map(formatApplication));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Add a new application
app.post('/api/applications', async (req, res) => {
  try {
    const application = new Application(req.body);
    const savedApplication = await application.save();

    res.status(201).json(formatApplication(savedApplication));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT: Update an application
app.put('/api/applications/:id', async (req, res) => {
  try {
    const updatedApplication = await Application.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedApplication) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json(formatApplication(updatedApplication));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE: Remove an application
app.delete('/api/applications/:id', async (req, res) => {
  try {
    const deletedApplication = await Application.findByIdAndDelete(
      req.params.id
    );

    if (!deletedApplication) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Connect to MongoDB and start the server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected successfully!');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
  });
