import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Search, Plus, Pencil, Trash2, X, AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";
import api, { getApiErrorMessage } from "../api/axios";
import AdminLayout from "../components/AdminLayout";
import type { PeranKaryawan } from "../types/auth";
import type { KaryawanItem, KaryawanPayload } from "../types/karyawan";

export default function AdminKaryawanPage() {
  const [daftarKaryawan, setDaftarKaryawan] = useState<KaryawanItem[]>([]);
  const [kataKunci, setKataKunci] = useState("");
  const [loadingKaryawan, setLoadingKaryawan] = useState(true);

  const [modalFormBuka, setModalFormBuka] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [tampilkanPassword, setTampilkanPassword] = useState(false);
  const [formData, setFormData] = useState<KaryawanPayload>({
    nip: "",
    nama: "",
    email: "",
    password: "",
    departemen: "",
    jabatan: "Staff",
    peran: "KARYAWAN",
    status_aktif: true,
  });
  const [submitting, setSubmitting] = useState(false);

  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");
  const [karyawanUntukDinonaktifkan, setKaryawanUntukDinonaktifkan] = useState<{
    id: number;
    nama: string;
  } | null>(null);

  const ambilKaryawan = useCallback(() => {
    return api
      .get<KaryawanItem[]>("/karyawan")
      .then(({ data }) => {
        setDaftarKaryawan(data);
      })
      .catch(() => {
        setPesanError("Gagal memuat daftar karyawan.");
      })
      .finally(() => {
        setLoadingKaryawan(false);
      });
  }, []);

  useEffect(() => {
    void ambilKaryawan();
  }, [ambilKaryawan]);

  const bukaModalTambah = () => {
    setEditId(null);
    setFormData({
      nip: "",
      nama: "",
      email: "",
      password: "password123",
      departemen: "",
      jabatan: "Staff",
      peran: "KARYAWAN",
      status_aktif: true,
    });
    setPesanError("");
    setTampilkanPassword(false);
    setModalFormBuka(true);
  };

  const bukaModalEdit = (item: KaryawanItem) => {
    setEditId(item.id);
    setFormData({
      nip: item.nip,
      nama: item.nama,
      email: item.email,
      password: "",
      departemen: item.departemen,
      jabatan: item.jabatan,
      peran: item.peran,
      status_aktif: item.status_aktif,
    });
    setPesanError("");
    setTampilkanPassword(false);
    setModalFormBuka(true);
  };

  const handleSimpanKaryawan = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setPesanError("");
    setPesanSukses("");

    try {
      if (editId) {
        const payload: Partial<KaryawanPayload> = { ...formData };
        if (!payload.password) delete payload.password;
        await api.patch(`/karyawan/${editId}`, payload);
        setPesanSukses("Data karyawan berhasil diperbarui.");
      } else {
        await api.post("/karyawan", formData);
        setPesanSukses("Karyawan baru berhasil ditambahkan.");
      }
      setModalFormBuka(false);
      setLoadingKaryawan(true);
      await ambilKaryawan();
    } catch (err: unknown) {
      setPesanError(getApiErrorMessage(err, "Gagal menyimpan data karyawan."));
    } finally {
      setSubmitting(false);
    }
  };

  const mintaNonaktifkanKaryawan = (id: number, nama: string) => {
    setKaryawanUntukDinonaktifkan({ id, nama });
  };

  const konfirmasiNonaktifkanKaryawan = async () => {
    if (!karyawanUntukDinonaktifkan) return;

    const { id, nama } = karyawanUntukDinonaktifkan;
    setSubmitting(true);
    setPesanError("");
    setPesanSukses("");

    try {
      await api.delete(`/karyawan/${id}`);
      setPesanSukses(`Akun karyawan ${nama} berhasil dinonaktifkan.`);
      setKaryawanUntukDinonaktifkan(null);
      setLoadingKaryawan(true);
      await ambilKaryawan();
    } catch (err: unknown) {
      setPesanError(getApiErrorMessage(err, "Gagal menonaktifkan karyawan."));
    } finally {
      setSubmitting(false);
    }
  };

  const idTerbesar = daftarKaryawan.reduce((maks, karyawan) => Math.max(maks, karyawan.id), 0);
  const nipBerikutnya = `EMP-${String(idTerbesar + 1).padStart(3, "0")}`;

  const karyawanTersaring = daftarKaryawan.filter(
    (k) => k.nama.toLowerCase().includes(kataKunci.toLowerCase()) || k.nip.toLowerCase().includes(kataKunci.toLowerCase()) || k.departemen.toLowerCase().includes(kataKunci.toLowerCase()),
  );

  return (
    <AdminLayout title="Admin HRD — Data Karyawan" activeTab="karyawan" jumlahKaryawan={daftarKaryawan.length} pesanSukses={pesanSukses} pesanError={pesanError}>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={kataKunci}
              onChange={(e) => setKataKunci(e.target.value)}
              placeholder="Cari NIP, nama, departemen..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="button"
            onClick={bukaModalTambah}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Karyawan
          </button>
        </div>

        {loadingKaryawan ? (
          <div className="p-8 text-center text-sm text-slate-500">Memuat data karyawan...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">NIP</th>
                  <th className="px-5 py-3">Nama & Email</th>
                  <th className="px-5 py-3">Departemen</th>
                  <th className="px-5 py-3">Jabatan</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {karyawanTersaring.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{item.nip}</td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-900">{item.nama}</div>
                      <div className="text-xs text-slate-500">{item.email}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-slate-800">{item.departemen}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-slate-800">{item.jabatan}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={item.status_aktif ? "text-emerald-700 font-medium" : "text-red-600 font-medium"}>{item.status_aktif ? "Aktif" : "Nonaktif"}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-center gap-2">
                        <button type="button" onClick={() => bukaModalEdit(item)} title="Edit" className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => mintaNonaktifkanKaryawan(item.id, item.nama)}
                          title="Nonaktifkan"
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {karyawanUntukDinonaktifkan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => {
            if (!submitting) setKaryawanUntukDinonaktifkan(null);
          }}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="nonaktifkan-karyawan-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-red-100 p-2 text-red-600">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 id="nonaktifkan-karyawan-title" className="font-bold text-slate-900">
                  Nonaktifkan akun karyawan?
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Akun <span className="font-semibold">{karyawanUntukDinonaktifkan.nama}</span> tidak dapat digunakan untuk login. Data tetap tersimpan dan akun dapat diaktifkan kembali.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setKaryawanUntukDinonaktifkan(null)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={konfirmasiNonaktifkanKaryawan}
                className="flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Nonaktifkan
              </button>
            </div>
          </div>
        </div>
      )}

      {modalFormBuka && (
        <div onClick={() => setModalFormBuka(false)} className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-base">{editId ? "Edit Data Karyawan" : "Tambah Karyawan Baru"}</h3>
              <button onClick={() => setModalFormBuka(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSimpanKaryawan} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">NIP</label>
                  <input
                    type="text"
                    readOnly
                    value={editId ? formData.nip : nipBerikutnya}
                    className="w-full px-3 py-2 border border-slate-200 bg-slate-100 text-slate-500 rounded-lg text-sm cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Peran</label>
                  <select
                    value={formData.peran}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        peran: e.target.value as PeranKaryawan,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="KARYAWAN">KARYAWAN</option>
                    <option value="ADMIN_HRD">ADMIN_HRD</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  placeholder="Nama Karyawan"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="nama@dexagroup.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Password {editId && "(Kosongkan jika tidak diubah)"}</label>
                <div className="relative">
                  <input
                    type={tampilkanPassword ? "text" : "password"}
                    required={!editId}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-3 pr-10 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setTampilkanPassword((prev) => !prev)}
                    aria-label={tampilkanPassword ? "Sembunyikan password" : "Tampilkan password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {tampilkanPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Departemen</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Human Resource"
                    value={formData.departemen}
                    onChange={(e) => setFormData({ ...formData, departemen: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Jabatan</label>
                  <select
                    required
                    value={formData.jabatan}
                    onChange={(e) => setFormData({ ...formData, jabatan: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {formData.jabatan && !["Intern", "Staff", "Senior Staff", "Supervisor", "Manager"].includes(formData.jabatan) && <option value={formData.jabatan}>{formData.jabatan}</option>}
                    <option value="Intern">Intern</option>
                    <option value="Staff">Staff</option>
                    <option value="Senior Staff">Senior Staff</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="Manager">Manager</option>
                  </select>
                </div>
              </div>

              {editId && (
                <label className="flex items-center gap-2 text-sm text-slate-700 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.status_aktif}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status_aktif: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300"
                  />
                  <span>Akun Karyawan Aktif</span>
                </label>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setModalFormBuka(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer">
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
