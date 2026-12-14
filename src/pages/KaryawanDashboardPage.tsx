import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, Upload, CheckCircle2, Camera, Calendar, Image as ImageIcon, Loader2 } from "lucide-react";
import api, { getApiErrorMessage } from "../api/axios";
import { getStoredUser } from "../utils/auth";
import { formatJam } from "../utils/formatters";
import AlertBanner from "../components/AlertBanner";
import DashboardHeader from "../components/DashboardHeader";
import FotoPreviewModal from "../components/FotoPreviewModal";
import type { UserProfile } from "../types/auth";
import type { AbsensiItem } from "../types/absensi";

export default function KaryawanDashboardPage() {
  const navigate = useNavigate();
  const [user] = useState<UserProfile | null>(getStoredUser);
  const [riwayat, setRiwayat] = useState<AbsensiItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [foto, setFoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");
  const [fotoModal, setFotoModal] = useState<string | null>(null);

  const [waktuSekarang, setWaktuSekarang] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setWaktuSekarang(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const ambilRiwayat = useCallback(() => {
    return api
      .get<AbsensiItem[]>("/absensi/riwayat-saya")
      .then(({ data }) => {
        setRiwayat(data);
      })
      .catch(() => {
        setPesanError("Gagal memuat riwayat absensi.");
      })
      .finally(() => {
        setLoadingData(false);
      });
  }, []);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.peran !== "KARYAWAN") {
      navigate("/admin/monitoring");
      return;
    }

    void ambilRiwayat();
  }, [ambilRiwayat, navigate, user]);

  const tanggalHariIni = new Date().toISOString().split("T")[0];
  const absenHariIni = riwayat.find((item) => item.tanggal_absen === tanggalHariIni);

  const handlePilihFoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
      setPesanError("Format foto harus JPG, JPEG, atau PNG.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPesanError("Ukuran foto maksimal 5 MB.");
      return;
    }

    setPesanError("");
    setFoto(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleClockIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!foto) {
      setPesanError("Silakan unggah foto bukti WFH terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    setPesanError("");
    setPesanSukses("");

    try {
      const formData = new FormData();
      formData.append("foto", foto);

      await api.post("/absensi/clock-in", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setPesanSukses("Absen masuk (Clock-In) berhasil dicatat!");
      setFoto(null);
      setPreviewUrl(null);
      setLoadingData(true);
      await ambilRiwayat();
    } catch (err: unknown) {
      setPesanError(getApiErrorMessage(err, "Gagal melakukan clock-in."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleClockOut = async () => {
    setSubmitting(true);
    setPesanError("");
    setPesanSukses("");

    try {
      await api.patch("/absensi/clock-out");
      setPesanSukses("Absen pulang (Clock-Out) berhasil dicatat!");
      setLoadingData(true);
      await ambilRiwayat();
    } catch (err: unknown) {
      setPesanError(getApiErrorMessage(err, "Gagal melakukan clock-out."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <DashboardHeader title="Portal Absensi WFH" user={user} subtitleField="departemen" maxWidthClass="max-w-5xl" />

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <AlertBanner pesanSukses={pesanSukses} pesanError={pesanError} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-blue-600 text-sm font-semibold mb-2">
                <Clock className="w-4 h-4" />
                <span>Waktu Server Lokal</span>
              </div>
              <div className="text-3xl font-bold text-slate-900 tracking-tight">
                {waktuSekarang.toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </div>
              <p className="text-sm text-slate-500 mt-1">
                {waktuSekarang.toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Status Hari Ini:</span>
                {!absenHariIni ? (
                  <span className="font-medium text-amber-600">Belum Clock-In</span>
                ) : absenHariIni.jam_pulang ? (
                  <span className="font-medium text-emerald-600">Selesai Kerja</span>
                ) : (
                  <span className="font-medium text-blue-600">Sedang Bekerja (WFH)</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Jam Masuk:</span>
                <span className="font-semibold text-slate-800">{absenHariIni ? formatJam(absenHariIni.jam_masuk) : "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Jam Pulang:</span>
                <span className="font-semibold text-slate-800">{absenHariIni ? formatJam(absenHariIni.jam_pulang) : "-"}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            {!absenHariIni ? (
              <form onSubmit={handleClockIn} className="space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Absen Masuk (Clock-In WFH)</h2>
                  <p className="text-xs text-slate-500">Unggah foto selfie atau ruang kerja Anda sebagai bukti kehadiran WFH.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Foto Bukti WFH <span className="text-red-500">*</span>
                  </label>
                  <label className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer transition bg-slate-50">
                    {previewUrl ? (
                      <div className="relative w-full flex flex-col items-center">
                        <img src={previewUrl} alt="Preview Bukti WFH" className="max-h-48 rounded-lg object-contain" />
                        <span className="text-xs text-blue-600 font-medium mt-2">Klik untuk ganti foto ({foto?.name})</span>
                      </div>
                    ) : (
                      <>
                        <Camera className="w-8 h-8 text-slate-400 mb-1.5" />
                        <span className="text-sm font-medium text-slate-700">Pilih Foto Bukti Kerja</span>
                        <span className="text-xs text-slate-400 mt-0.5">JPG, JPEG, atau PNG (Maks. 5 MB)</span>
                      </>
                    )}
                    <input type="file" accept="image/png, image/jpeg, image/jpg" onChange={handlePilihFoto} className="hidden" />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Mengirim Absensi...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Clock-In Sekarang
                    </>
                  )}
                </button>
              </form>
            ) : !absenHariIni.jam_pulang ? (
              <div className="h-full flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Anda Sudah Clock-In Hari Ini</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Tercatat masuk pukul <span className="font-semibold">{formatJam(absenHariIni.jam_masuk)}</span> dengan status{" "}
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                        absenHariIni.status === "TEPAT_WAKTU" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {absenHariIni.status === "TEPAT_WAKTU" ? "Tepat Waktu" : "Terlambat"}
                    </span>
                    .
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClockOut}
                  disabled={submitting}
                  className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Memproses Clock-Out...
                    </>
                  ) : (
                    <>
                      <Clock className="w-4 h-4" />
                      Clock-Out (Absen Pulang)
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-6">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-2" />
                <h2 className="text-base font-bold text-slate-900">Absensi Hari Ini Telah Selesai</h2>
                <p className="text-sm text-slate-500 mt-1 max-w-md">
                  Terima kasih! Anda tercatat masuk pukul <strong>{formatJam(absenHariIni.jam_masuk)}</strong> dan pulang pukul <strong>{formatJam(absenHariIni.jam_pulang)}</strong>.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h2 className="font-bold text-slate-900 text-base">Riwayat Kehadiran Saya</h2>
            </div>
            <span className="text-xs text-slate-500">Total: {riwayat.length} hari</span>
          </div>

          {loadingData ? (
            <div className="p-8 text-center text-sm text-slate-500">Memuat riwayat...</div>
          ) : riwayat.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">Belum ada catatan absensi.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Tanggal</th>
                    <th className="px-6 py-3">Jam Masuk</th>
                    <th className="px-6 py-3">Jam Pulang</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-center">Bukti Foto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {riwayat.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-6 py-3.5 font-medium text-slate-900">{item.tanggal_absen}</td>
                      <td className="px-6 py-3.5 text-slate-700">{formatJam(item.jam_masuk)}</td>
                      <td className="px-6 py-3.5 text-slate-700">{formatJam(item.jam_pulang)}</td>
                      <td className="px-6 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${item.status === "TEPAT_WAKTU" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                          {item.status === "TEPAT_WAKTU" ? "Tepat Waktu" : "Terlambat"}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => setFotoModal(`http://localhost:3001/uploads/${item.nama_foto}`)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          Lihat Foto
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <FotoPreviewModal imageUrl={fotoModal} onClose={() => setFotoModal(null)} />
    </div>
  );
}
