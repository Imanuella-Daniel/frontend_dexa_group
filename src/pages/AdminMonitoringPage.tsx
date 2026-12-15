import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Filter } from "lucide-react";
import api from "../api/axios";
import { formatJam } from "../utils/formatters";
import AdminLayout from "../components/AdminLayout";
import FotoPreviewModal from "../components/FotoPreviewModal";
import type { AbsensiItem } from "../types/absensi";
import TombolLihatFoto from "../components/TombolLihatFoto";
import StatusAbsensiBadge from "../components/StatusAbsensiBadge";

export default function AdminMonitoringPage() {
  const [daftarAbsensi, setDaftarAbsensi] = useState<AbsensiItem[]>([]);
  const [semuaDepartemen, setSemuaDepartemen] = useState<string[]>([]);
  const [filterTanggal, setFilterTanggal] = useState("");
  const [filterDepartemen, setFilterDepartemen] = useState("");
  const [loadingAbsensi, setLoadingAbsensi] = useState(true);
  const [fotoModal, setFotoModal] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState("");

  const ambilAbsensi = useCallback((tanggal = "", departemen = "") => {
    const params: Record<string, string> = {};
    if (tanggal) params.tanggal = tanggal;
    if (departemen) params.departemen = departemen;

    return api
      .get<AbsensiItem[]>("/absensi/monitoring", { params })
      .then(({ data }) => {
        setDaftarAbsensi(data);
        if (!tanggal && !departemen) {
          const unik = Array.from(new Set(data.map((item) => item.departemen))).filter(Boolean);
          setSemuaDepartemen(unik);
        }
      })
      .catch(() => {
        setPesanError("Gagal memuat data monitoring absensi.");
      })
      .finally(() => {
        setLoadingAbsensi(false);
      });
  }, []);

  useEffect(() => {
    void ambilAbsensi();
  }, [ambilAbsensi]);

  const handleFilterAbsensi = (e: FormEvent) => {
    e.preventDefault();
    setLoadingAbsensi(true);
    setPesanError("");
    void ambilAbsensi(filterTanggal, filterDepartemen);
  };

  const resetFilter = () => {
    setFilterTanggal("");
    setFilterDepartemen("");
    setLoadingAbsensi(true);
    setPesanError("");
    void ambilAbsensi("", "");
  };

  return (
    <AdminLayout title="Admin HRD — Monitoring WFH" activeTab="monitoring" pesanError={pesanError}>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-bold text-slate-900 text-base">Laporan Kehadiran WFH</h2>
            <p className="text-xs text-slate-500 mt-0.5">Pantau jam masuk, jam pulang, status keterlambatan, dan bukti foto karyawan.</p>
          </div>

          <form onSubmit={handleFilterAbsensi} className="flex flex-wrap items-end gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal</label>
              <input
                type="date"
                value={filterTanggal}
                onChange={(e) => setFilterTanggal(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Departemen</label>
              <select
                value={filterDepartemen}
                onChange={(e) => setFilterDepartemen(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Semua Departemen</option>
                {semuaDepartemen.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition cursor-pointer">
              <Filter className="w-3.5 h-3.5" />
              Filter
            </button>
            {(filterTanggal || filterDepartemen) && (
              <button type="button" onClick={resetFilter} className="px-3 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-600 text-sm rounded-lg transition cursor-pointer">
                Reset
              </button>
            )}
          </form>
        </div>

        {loadingAbsensi ? (
          <div className="p-8 text-center text-sm text-slate-500">Memuat data absensi...</div>
        ) : daftarAbsensi.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">Tidak ada data absensi yang sesuai filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Tanggal</th>
                  <th className="px-5 py-3">Karyawan</th>
                  <th className="px-5 py-3">Departemen</th>
                  <th className="px-5 py-3">Jam Masuk</th>
                  <th className="px-5 py-3">Jam Pulang</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-center">Bukti Foto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {daftarAbsensi.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-medium text-slate-900">{item.tanggal_absen}</td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">{item.nama_karyawan}</div>
                      <div className="text-xs text-slate-500">{item.nip_karyawan}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{item.departemen}</td>
                    <td className="px-5 py-3.5 text-slate-700">{formatJam(item.jam_masuk)}</td>
                    <td className="px-5 py-3.5 text-slate-700">{formatJam(item.jam_pulang)}</td>
                    <td className="px-5 py-3.5">
                      <StatusAbsensiBadge status={item.status} />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <TombolLihatFoto namaFoto={item.nama_foto} onPreview={setFotoModal} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <FotoPreviewModal imageUrl={fotoModal} onClose={() => setFotoModal(null)} />
    </AdminLayout>
  );
}
