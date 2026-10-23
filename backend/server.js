
require('dotenv').config();

const express = require('express');
const cors = require('cors');

require('./db');

const complaintRoutes = require('./routes/complaintRoutes');
const residentRoutes = require('./routes/residentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const visitorRoutes = require('./routes/visitorRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const adminRoutes = require('./routes/adminRoutes');
const workerRoutes = require('./routes/workerRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const serviceRequestRoutes = require('./routes/serviceRequestRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ServiceHub routes
app.use('/workers', workerRoutes);
app.use('/services', serviceRoutes);
app.use('/service-requests', serviceRequestRoutes);
app.use('/assignments', assignmentRoutes);

// Existing routes - retained for compatibility
app.use('/dashboard', dashboardRoutes);
app.use('/vehicles', vehicleRoutes);
app.use('/visitors', visitorRoutes);
app.use('/admins', adminRoutes);
app.use('/complaints', complaintRoutes);
app.use('/residents', residentRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    application: 'ServiceHub API'
  });
});

app.get('/', (req, res) => {
  res.send('ServiceHub Backend Running');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`ServiceHub API running on port ${PORT}`);
});
