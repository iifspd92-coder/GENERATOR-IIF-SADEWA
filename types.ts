
export interface RpmFormData {
  namaSatuanPendidikan: string;
  namaGuru: string;
  nipGuru: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  jenjang: 'SD' | 'SMP' | 'SMA' | '';
  kelas: string;
  mapel: string;
  cp: string;
  tujuanPembelajaran: string;
  materi: string;
  jumlahPertemuan: number;
  durasiPertemuan: string;
  praktikPedagogis: string[];
  dimensiLulusan: string[];
}

export interface PengalamanBelajar {
  pertemuanKe: number;
  memahami: { kegiatan: string; kataKunci: string };
  mengaplikasi: { kegiatan: string; kataKunci: string };
  refleksi: { kegiatan: string; kataKunci: string };
}

export interface RpmApiResponse {
  identifikasi_siswa: string;
  desain_lintasDisiplin: string;
  desain_topikPembelajaran: string;
  desain_kemitraan: string;
  desain_lingkungan: string;
  desain_digital: string;
  pengalamanBelajar: PengalamanBelajar[];
  asesmen_awal: string;
  asesmen_proses: string;
  asesmen_akhir: string;
}
