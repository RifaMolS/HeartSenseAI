const express = require('express');
const router = express.Router();
const heartController = require('../controller/heartcontroller');

router.post('/register', heartController.register);
router.post('/login', heartController.login);

// Appointment Routes
router.get('/getDoctors', heartController.getDoctors);
router.post('/bookAppointment', heartController.bookAppointment);
router.get('/patientAppointments/:patient_id', heartController.getPatientAppointments);
router.get('/doctorAppointments/:loginId', heartController.getDoctorAppointments);
router.post('/updateAppointmentStatus', heartController.updateAppointmentStatus);
router.get('/getLabs', heartController.getApprovedLabs);

// Doctor Availability Routes
router.post('/doctor/setAvailability', heartController.setAvailability);
router.get('/doctor/getAvailability/:loginId', heartController.getAvailability);
router.post('/doctor/deleteAvailability', heartController.deleteAvailability);
router.get('/doctor/getSlots/:loginId', heartController.getDoctorSlots);
router.get('/doctor/profile/:loginId', heartController.getDoctorProfile);
router.post('/doctor/updateProfile', heartController.updateDoctorProfile);

// Doctor - New Features Routes
router.get('/ai/predict/:appointmentId', heartController.getAIprediction);
router.post('/doctor/startConsult', heartController.startConsult);
router.post('/doctor/addPrescription', heartController.addPrescription);
router.get('/doctor/prescriptions/:doctor_id', heartController.getDoctorPrescriptions);

router.post('/doctor/addHealthRecord', heartController.addHealthRecord);
router.get('/doctor/healthRecords/:doctor_id', heartController.getDoctorHealthRecords);

router.post('/doctor/assignLabTest', heartController.assignLabTest);
router.get('/doctor/labTests/:doctor_id', heartController.getDoctorLabTests);

// Lab Routes
router.get('/lab/tasks/:lab_id', heartController.getLabTasks);
router.post('/lab/completeTask', heartController.completeLabTask);

// Patient - Data Access Routes
router.get('/patient/prescriptions/:patient_id', heartController.getPatientPrescriptions);
router.get('/patient/healthRecords/:patient_id', heartController.getPatientHealthRecords);
router.get('/patient/labTests/:patient_id', heartController.getPatientLabTests);
router.post('/patient/chooseLab', heartController.patientChooseLab);
router.get('/patient/contact/:patient_id', heartController.getPatientContactById);

// Notification Routes
router.get('/patient/notifications/:userId', heartController.getNotifications);
router.get('/doctor/notifications/:userId', heartController.getNotifications);
router.get('/lab/notifications/:userId', heartController.getNotifications);
router.get('/admin/notifications/:userId', heartController.getNotifications);

// Admin Routes
router.get('/admin/getAllDoctors', heartController.getAllDoctors);
router.post('/admin/updateDoctorStatus', heartController.updateDoctorStatus);
router.get('/admin/getAllLabs', heartController.getAllLabs);
router.post('/admin/updateLabStatus', heartController.updateLabStatus);
router.get('/admin/getAllPatients', heartController.getAllPatients);

// Lab Inventory Routes
router.get('/lab/inventory/:lab_id', heartController.getInventory);
router.post('/lab/addInventory', heartController.addInventory);
router.delete('/lab/deleteInventory/:id', heartController.deleteInventory);
router.post('/lab/updateInventoryStatus', heartController.updateInventoryStatus);

module.exports = router;
