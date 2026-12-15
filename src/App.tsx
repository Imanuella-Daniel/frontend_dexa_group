import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import KaryawanDashboardPage from "./pages/KaryawanDashboardPage";
import AdminMonitoringPage from "./pages/AdminMonitoringPage";
import AdminKaryawanPage from "./pages/AdminKaryawanPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/karyawan/absensi" element={<KaryawanDashboardPage />} />
        <Route path="/admin/monitoring" element={<AdminMonitoringPage />} />
        <Route path="/admin/karyawan" element={<AdminKaryawanPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
