import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/common/Login'
import Register from './components/common/Register';
import LandingPage from './components/common/LandingPage';

// Patient Components
import PatientDashboard from './components/patient/PatientDashboard';
import PatientHome from './components/patient/PatientHome';
import PredictionForm from './components/patient/PredictionForm';
import AppointmentBook from './components/patient/AppointmentBook';
import PatientHistory from './components/patient/PatientHistory';
import PatientNotifications from './components/patient/PatientNotifications';
import PatientPrescriptions from './components/patient/PatientPrescriptions';
import PatientLabReports from './components/patient/PatientLabReports';

// Admin Components
import AdminDashboard from './components/admin/AdminDashboard';
import AdminHome from './components/admin/AdminHome';
import ManageDoctors from './components/admin/ManageDoctors';
import ManageLabs from './components/admin/ManageLabs';
import ManagePatients from './components/admin/ManagePatients';
import SystemReports from './components/admin/SystemReports';

// Doctor Components
import DoctorDashboard from './components/doctor/DoctorDashboard';
import DoctorHome from './components/doctor/DoctorHome';
import DoctorSchedule from './components/doctor/DoctorSchedule';
import DoctorProfile from './components/doctor/DoctorProfile';
import DoctorPatients from './components/doctor/DoctorPatients';
import DoctorAppointments from './components/doctor/DoctorAppointments';
import DoctorConsultation from './components/doctor/DoctorConsultation';
import DoctorPrescriptions from './components/doctor/DoctorPrescriptions';
import DoctorHealthEntry from './components/doctor/DoctorHealthEntry';
import DoctorLabTests from './components/doctor/DoctorLabTests';

// Lab Components
import LabDashboard from './components/lab/LabDashboard';
import LabHome from './components/lab/LabHome';
import LabTasks from './components/lab/LabTasks';
import LabCompleted from './components/lab/LabCompleted';
import LabInventory from './components/lab/LabInventory';

import { useState } from 'react';

function App() {
  const [auth, setAuth] = useState(JSON.parse(localStorage.getItem('user')))
  const role = auth?.role

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Patient Routes */}
        {auth && role === 'patient' && (
          <Route path="/dashboard" element={<PatientDashboard />}>
            <Route index element={<PatientHome />} />
            <Route path="prediction" element={<PredictionForm />} />
            <Route path="book-appointment" element={<AppointmentBook />} />
            <Route path="history" element={<PatientHistory />} />
            <Route path="prescriptions" element={<PatientPrescriptions />} />
            <Route path="reports" element={<PatientLabReports />} />
            <Route path="notifications" element={<PatientNotifications />} />
          </Route>
        )}

        {/* Admin Routes */}
        {auth && role === 'admin' && (
          <Route path="/admin" element={<AdminDashboard />}>
            <Route index element={<AdminHome />} />
            <Route path="manage-doctors" element={<ManageDoctors />} />
            <Route path="manage-labs" element={<ManageLabs />} />
            <Route path="manage-patients" element={<ManagePatients />} />
            <Route path="reports" element={<SystemReports />} />
          </Route>
        )}

        {/* Doctor Routes */}
        {auth && role === 'doctor' && (
          <Route path="/doctor" element={<DoctorDashboard />}>
            <Route index element={<DoctorHome />} />
            <Route path="appointments" element={<DoctorAppointments />} />
            <Route path="patients" element={<DoctorPatients />} />
            <Route path="consultation/:appointmentId" element={<DoctorConsultation />} />
            <Route path="prescriptions" element={<DoctorPrescriptions />} />
            <Route path="health-entry" element={<DoctorHealthEntry />} />
            <Route path="lab-tests" element={<DoctorLabTests />} />
            <Route path="schedule" element={<DoctorSchedule />} />
            <Route path="profile" element={<DoctorProfile />} />
          </Route>
        )}

        {/* Lab Routes */}
        {auth && role === 'lab' && (
          <Route path="/lab" element={<LabDashboard />}>
            <Route index element={<LabHome />} />
            <Route path="tasks" element={<LabTasks />} />
            <Route path="completed" element={<LabCompleted />} />
            <Route path="inventory" element={<LabInventory />} />
          </Route>
        )}

        {/* Default Redirects */}
        <Route path="*" element={
          !auth ? <Navigate to="/login" /> :
            role === 'patient' ? <Navigate to="/dashboard" /> :
              <Navigate to={`/${role}`} />
        } />
      </Routes>
    </BrowserRouter>
  )
}

export default App;

