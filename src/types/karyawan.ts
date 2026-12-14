import type { PeranKaryawan } from "./auth";

export interface KaryawanItem {
  id: number;
  nip: string;
  nama: string;
  email: string;
  departemen: string;
  jabatan: string;
  peran: PeranKaryawan;
  status_aktif: boolean;
}

export interface KaryawanPayload {
  nip: string;
  nama: string;
  email: string;
  password?: string;
  departemen: string;
  jabatan: string;
  peran: PeranKaryawan;
  status_aktif?: boolean;
}
