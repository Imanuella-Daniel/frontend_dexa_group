import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { clearAuthSession } from "../utils/auth";
import type { UserProfile } from "../types/auth";

interface DashboardHeaderProps {
  title: string;
  user: UserProfile | null;
  subtitleField?: "departemen" | "jabatan";
  maxWidthClass?: "max-w-5xl" | "max-w-6xl";
  onLogout?: () => void;
}

export default function DashboardHeader({ title, user, subtitleField = "departemen", maxWidthClass = "max-w-5xl", onLogout }: DashboardHeaderProps) {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }
    clearAuthSession();
    navigate("/login");
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className={`${maxWidthClass} mx-auto px-4 py-3.5 flex items-center justify-between`}>
        <div>
          <h1 className="text-lg font-bold text-slate-900">{title}</h1>
          <p className="text-xs text-slate-500">
            {user?.nama} ({user?.nip}) • {user?.[subtitleField]}
          </p>
        </div>
        <button onClick={handleLogout} className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg font-medium transition cursor-pointer">
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>
    </header>
  );
}
