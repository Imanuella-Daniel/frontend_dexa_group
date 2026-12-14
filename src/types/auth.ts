export type PeranKaryawan = "KARYAWAN" | "ADMIN_HRD";

export interface UserProfile {
  id: number;
  nip: string;
  nama: string;
  email: string;
  departemen: string;
  jabatan: string;
  peran: PeranKaryawan;
}

export interface LoginResponse {
  access_token: string;
  user: UserProfile;
}
