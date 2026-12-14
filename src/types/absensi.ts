export type StatusAbsensi = "TEPAT_WAKTU" | "TERLAMBAT";

export interface AbsensiItem {
  id: number;
  id_karyawan: number;
  nip_karyawan: string;
  nama_karyawan: string;
  departemen: string;
  tanggal_absen: string;
  jam_masuk: string;
  jam_pulang: string | null;
  nama_foto: string;
  status: StatusAbsensi;
}
