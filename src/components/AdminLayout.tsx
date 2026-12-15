import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ClipboardCheck, Users } from "lucide-react";
import { getStoredUser } from "../utils/auth";
import AlertBanner from "./AlertBanner";
import DashboardHeader from "./DashboardHeader";
import type { UserProfile } from "../types/auth";

interface AdminLayoutProps {
  title: string;
  activeTab: "monitoring" | "karyawan";
  jumlahKaryawan?: number;
  pesanSukses?: string;
  pesanError?: string;
  children: ReactNode;
}

export default function AdminLayout({ title, activeTab, jumlahKaryawan, pesanSukses = "", pesanError = "", children }: AdminLayoutProps) {
  const navigate = useNavigate();
  const [admin] = useState<UserProfile | null>(getStoredUser);

  useEffect(() => {
    if (!admin) {
      navigate("/login");
      return;
    }
    if (admin.peran !== "ADMIN_HRD") {
      navigate("/karyawan/absensi");
    }
  }, [admin, navigate]);

  if (!admin || admin.peran !== "ADMIN_HRD") {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <DashboardHeader title={title} user={admin} subtitleField="jabatan" maxWidthClass="max-w-6xl" />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <AlertBanner pesanSukses={pesanSukses} pesanError={pesanError} />

        <nav aria-label="Menu Admin HRD" className="flex gap-2 bg-white p-1.5 rounded-xl border border-slate-200 w-fit shadow-sm">
          <Link
            to="/admin/monitoring"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
              activeTab === "monitoring" ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            Monitoring Absensi
          </Link>
          <Link
            to="/admin/karyawan"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
              activeTab === "karyawan" ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Users className="w-4 h-4" />
            Data Karyawan{typeof jumlahKaryawan === "number" ? ` (${jumlahKaryawan})` : ""}
          </Link>
        </nav>

        {children}
      </main>
    </div>
  );
}
