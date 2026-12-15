import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";
import HospitalsPage from "./pages/HospitalsPage";
import AccessLogPage from "./pages/AccessLogPage";

import PatientDashboard from "./pages/patient/Dashboard";
import PatientProfile from "./pages/patient/Profile";
import FindDoctors from "./pages/patient/FindDoctors";
import PatientAppointments from "./pages/patient/Appointments";
import PatientRecords from "./pages/patient/Records";
import PatientPrescriptions from "./pages/patient/Prescriptions";

import DoctorDashboard from "./pages/doctor/Dashboard";
import DoctorProfilePage from "./pages/doctor/Profile";
import DoctorAvailability from "./pages/doctor/Availability";
import DoctorPatientRecord from "./pages/doctor/PatientRecord";

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "doctor") return <Navigate to="/app/doctor" replace />;
  return <Navigate to="/app/patient" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomeRedirect />} />

        {/* patient routes */}
        <Route
          path="patient"
          element={
            <ProtectedRoute roles={["patient"]}>
              <PatientDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="patient/profile"
          element={
            <ProtectedRoute roles={["patient"]}>
              <PatientProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="patient/find-doctors"
          element={
            <ProtectedRoute roles={["patient"]}>
              <FindDoctors />
            </ProtectedRoute>
          }
        />
        <Route
          path="patient/appointments"
          element={
            <ProtectedRoute roles={["patient"]}>
              <PatientAppointments />
            </ProtectedRoute>
          }
        />
        <Route
          path="patient/records"
          element={
            <ProtectedRoute roles={["patient"]}>
              <PatientRecords />
            </ProtectedRoute>
          }
        />
        <Route
          path="patient/prescriptions"
          element={
            <ProtectedRoute roles={["patient"]}>
              <PatientPrescriptions />
            </ProtectedRoute>
          }
        />

        {/* doctor routes */}
        <Route
          path="doctor"
          element={
            <ProtectedRoute roles={["doctor"]}>
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="doctor/profile"
          element={
            <ProtectedRoute roles={["doctor"]}>
              <DoctorProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="doctor/availability"
          element={
            <ProtectedRoute roles={["doctor"]}>
              <DoctorAvailability />
            </ProtectedRoute>
          }
        />
        <Route
          path="doctor/patient/:patientId"
          element={
            <ProtectedRoute roles={["doctor"]}>
              <DoctorPatientRecord />
            </ProtectedRoute>
          }
        />

        {/* shared */}
        <Route path="hospitals" element={<HospitalsPage />} />
        <Route path="audit" element={<AccessLogPage />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
