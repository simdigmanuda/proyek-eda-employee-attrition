const fs = require('fs');
const path = require('path');

// Seeded PRNG (Mulberry32) untuk penyesuaian kolom numerik & target attrition yang 100% reprodusibel
function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261204);

function randNormal(mean, std) {
  let u = 0, v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return mean + std * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function pick(arr, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < arr.length; i++) {
    r -= weights[i];
    if (r <= 0) return arr[i];
  }
  return arr[arr.length - 1];
}

// 84 data pegawai nyata dari tempat kerja (sudah dianonimkan: tanpa Nama, NIK, No. KK, dan Alamat)
const baseRecords = [
  {
    "pegawai_id": "PEG-001",
    "jenis_kelamin": "L",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 29,
    "pendidikan": "S1",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "PTT",
    "tmt_mulai_tugas": "2024-08-22",
    "masa_kerja_tahun": 2.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-002",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 31,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2022-10-06",
    "masa_kerja_tahun": 4.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-003",
    "jenis_kelamin": "L",
    "status_pernikahan": "Sudah Menikah",
    "tempat_lahir": "Wonosobo",
    "usia": 52,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTY",
    "tmt_mulai_tugas": "2012-07-16",
    "masa_kerja_tahun": 14.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-004",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 32,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2021-09-15",
    "masa_kerja_tahun": 5.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-005",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Cilacap",
    "usia": 40,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2016-08-15",
    "masa_kerja_tahun": 10.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-006",
    "jenis_kelamin": "L",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 25,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2023-12-01",
    "masa_kerja_tahun": 3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-007",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 47,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2015-07-15",
    "masa_kerja_tahun": 11.4,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-008",
    "jenis_kelamin": "L",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 24,
    "pendidikan": "D3",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2026-09-21",
    "masa_kerja_tahun": 0.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-009",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 37,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2021-09-15",
    "masa_kerja_tahun": 5.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-010",
    "jenis_kelamin": "L",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 29,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2022-03-16",
    "masa_kerja_tahun": 4.7,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-011",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 36,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2017-01-15",
    "masa_kerja_tahun": 9.9,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-012",
    "jenis_kelamin": "P",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 47,
    "pendidikan": "S1",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTY",
    "tmt_mulai_tugas": "2013-11-15",
    "masa_kerja_tahun": 13.1,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-013",
    "jenis_kelamin": "P",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 24,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2026-01-15",
    "masa_kerja_tahun": 0.9,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-014",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 29,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2023-09-15",
    "masa_kerja_tahun": 3.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-015",
    "jenis_kelamin": "L",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 43,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2017-08-01",
    "masa_kerja_tahun": 9.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-016",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 30,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2019-10-24",
    "masa_kerja_tahun": 7.1,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-017",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 28,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2024-08-22",
    "masa_kerja_tahun": 2.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-018",
    "jenis_kelamin": "L",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 29,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2021-09-15",
    "masa_kerja_tahun": 5.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-019",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Purbalingga",
    "usia": 24,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2025-07-16",
    "masa_kerja_tahun": 1.4,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-020",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 36,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2018-08-15",
    "masa_kerja_tahun": 8.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-021",
    "jenis_kelamin": "L",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 25,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2026-01-15",
    "masa_kerja_tahun": 0.9,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-022",
    "jenis_kelamin": "L",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 47,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTY",
    "tmt_mulai_tugas": "2010-07-10",
    "masa_kerja_tahun": 16.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-023",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Ciamis",
    "usia": 53,
    "pendidikan": "D3",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTY",
    "tmt_mulai_tugas": "2012-07-15",
    "masa_kerja_tahun": 14.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-024",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Paser",
    "usia": 23,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2024-08-22",
    "masa_kerja_tahun": 2.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-025",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 25,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2025-04-15",
    "masa_kerja_tahun": 1.6,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-026",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 58,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2018-08-15",
    "masa_kerja_tahun": 8.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-027",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 53,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTY",
    "tmt_mulai_tugas": "2010-07-10",
    "masa_kerja_tahun": 16.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-028",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 30,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2022-10-06",
    "masa_kerja_tahun": 4.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-029",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 28,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2026-01-15",
    "masa_kerja_tahun": 0.9,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-030",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 27,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2021-09-15",
    "masa_kerja_tahun": 5.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-031",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 29,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2021-09-15",
    "masa_kerja_tahun": 5.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-032",
    "jenis_kelamin": "L",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 25,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2022-03-16",
    "masa_kerja_tahun": 4.7,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-033",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 39,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTY",
    "tmt_mulai_tugas": "2010-07-10",
    "masa_kerja_tahun": 16.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-034",
    "jenis_kelamin": "P",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 29,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2021-09-15",
    "masa_kerja_tahun": 5.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-035",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 25,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2024-12-15",
    "masa_kerja_tahun": 2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-036",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 30,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2026-09-21",
    "masa_kerja_tahun": 0.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-037",
    "jenis_kelamin": "L",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 29,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2022-10-06",
    "masa_kerja_tahun": 4.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-038",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Brebes",
    "usia": 25,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2026-09-21",
    "masa_kerja_tahun": 0.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-039",
    "jenis_kelamin": "P",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 27,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2022-03-16",
    "masa_kerja_tahun": 4.7,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-040",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 28,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2023-09-15",
    "masa_kerja_tahun": 3.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-041",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 30,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2019-01-05",
    "masa_kerja_tahun": 7.9,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-042",
    "jenis_kelamin": "P",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 54,
    "pendidikan": "S1",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTY",
    "tmt_mulai_tugas": "2010-07-10",
    "masa_kerja_tahun": 16.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-043",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 32,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2017-01-16",
    "masa_kerja_tahun": 9.9,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-044",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 34,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2023-12-01",
    "masa_kerja_tahun": 3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-045",
    "jenis_kelamin": "L",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 46,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTY",
    "tmt_mulai_tugas": "2012-07-16",
    "masa_kerja_tahun": 14.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-046",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 25,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2025-04-15",
    "masa_kerja_tahun": 1.6,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-047",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 44,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTY",
    "tmt_mulai_tugas": "2012-07-16",
    "masa_kerja_tahun": 14.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-048",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 25,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2025-09-15",
    "masa_kerja_tahun": 1.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-049",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 29,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2022-03-16",
    "masa_kerja_tahun": 4.7,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-050",
    "jenis_kelamin": "L",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 34,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2021-09-15",
    "masa_kerja_tahun": 5.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-051",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 42,
    "pendidikan": "S2",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTY",
    "tmt_mulai_tugas": "2012-07-16",
    "masa_kerja_tahun": 14.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-052",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 32,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2019-08-06",
    "masa_kerja_tahun": 7.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-053",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 32,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2026-01-15",
    "masa_kerja_tahun": 0.9,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-054",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 32,
    "pendidikan": "S1",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2024-02-15",
    "masa_kerja_tahun": 2.8,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-055",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 43,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2022-10-06",
    "masa_kerja_tahun": 4.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-056",
    "jenis_kelamin": "L",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 31,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2019-07-30",
    "masa_kerja_tahun": 7.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-057",
    "jenis_kelamin": "L",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 25,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2025-10-15",
    "masa_kerja_tahun": 1.1,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-058",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 25,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2025-04-15",
    "masa_kerja_tahun": 1.6,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-059",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Brebes",
    "usia": 26,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2020-03-10",
    "masa_kerja_tahun": 6.7,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-060",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 24,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2026-01-15",
    "masa_kerja_tahun": 0.9,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-061",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 24,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2025-10-15",
    "masa_kerja_tahun": 1.1,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-062",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 34,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2019-01-05",
    "masa_kerja_tahun": 7.9,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-063",
    "jenis_kelamin": "L",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 42,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTY",
    "tmt_mulai_tugas": "2010-07-10",
    "masa_kerja_tahun": 16.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-064",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Tangerang",
    "usia": 20,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2025-10-15",
    "masa_kerja_tahun": 1.1,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-065",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 32,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2018-08-15",
    "masa_kerja_tahun": 8.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-066",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 28,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2026-09-21",
    "masa_kerja_tahun": 0.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-067",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 50,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2018-08-15",
    "masa_kerja_tahun": 8.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-068",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 68,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "",
    "masa_kerja_tahun": "",
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-069",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 40,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTY",
    "tmt_mulai_tugas": "2011-07-15",
    "masa_kerja_tahun": 15.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-070",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 26,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2023-09-15",
    "masa_kerja_tahun": 3.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-071",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Kendal",
    "usia": 43,
    "pendidikan": "S2",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2018-09-08",
    "masa_kerja_tahun": 8.2,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-072",
    "jenis_kelamin": "P",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 33,
    "pendidikan": "S2",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2016-08-15",
    "masa_kerja_tahun": 10.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-073",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 51,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2018-08-15",
    "masa_kerja_tahun": 8.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-074",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 42,
    "pendidikan": "S2",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2018-08-15",
    "masa_kerja_tahun": 8.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-075",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 25,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2026-01-15",
    "masa_kerja_tahun": 0.9,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-076",
    "jenis_kelamin": "P",
    "status_pernikahan": "Belum Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 34,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2017-08-01",
    "masa_kerja_tahun": 9.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-077",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 36,
    "pendidikan": "S1",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2014-08-01",
    "masa_kerja_tahun": 12.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-078",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 47,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTT",
    "tmt_mulai_tugas": "2013-08-19",
    "masa_kerja_tahun": 13.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-079",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 40,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTY",
    "tmt_mulai_tugas": "2010-07-10",
    "masa_kerja_tahun": 16.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-080",
    "jenis_kelamin": "P",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 31,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2019-02-22",
    "masa_kerja_tahun": 7.8,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-081",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 37,
    "pendidikan": "S2",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTY",
    "tmt_mulai_tugas": "2016-08-15",
    "masa_kerja_tahun": 10.3,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-082",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 53,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "KTY",
    "tmt_mulai_tugas": "1995-07-15",
    "masa_kerja_tahun": 31.4,
    "status_tetap_yayasan": "Ya"
  },
  {
    "pegawai_id": "PEG-083",
    "jenis_kelamin": "P",
    "status_pernikahan": "",
    "tempat_lahir": "Banyumas",
    "usia": 44,
    "pendidikan": "S1",
    "status_pekerjaan": "Guru",
    "status_kepegawaian": "GTT",
    "tmt_mulai_tugas": "2018-08-15",
    "masa_kerja_tahun": 8.3,
    "status_tetap_yayasan": "Tidak"
  },
  {
    "pegawai_id": "PEG-084",
    "jenis_kelamin": "L",
    "status_pernikahan": "Menikah",
    "tempat_lahir": "Banyumas",
    "usia": 48,
    "pendidikan": "SMA/SMK",
    "status_pekerjaan": "Karyawan",
    "status_kepegawaian": "CKTY",
    "tmt_mulai_tugas": "2012-07-16",
    "masa_kerja_tahun": 14.4,
    "status_tetap_yayasan": "Tidak"
  }
];

const rows = baseRecords.map((rec, idx) => {
  const i = idx + 1;
  const tenure = rec.masa_kerja_tahun === '' ? 5.0 : Number(rec.masa_kerja_tahun);

  // Penyesuaian realistis: Penghasilan & tunjangan bulanan (juta Rp, right-skewed)
  const eduMult = rec.pendidikan === 'S2' ? 1.35 : rec.pendidikan === 'S1' ? 1.10 : rec.pendidikan === 'D3' ? 0.92 : 0.78;
  const statusMult = (rec.status_kepegawaian === 'GTY' || rec.status_kepegawaian === 'KTY') ? 1.30 : rec.status_kepegawaian === 'CKTY' ? 1.15 : 0.95;
  const expMult = 1 + Math.min(tenure, 20) * 0.045;
  let income = Math.exp(randNormal(1.25, 0.36)) * eduMult * statusMult * expMult;
  income = Number(Math.max(2.2, income).toFixed(2));

  // Penyesuaian realistis: Jam lembur / tugas tambahan per bulan (0 - 38 jam, right-skewed)
  let overtime = Math.round(Math.max(0, Math.exp(randNormal(1.95, 0.65)) - 1));
  overtime = Math.min(38, overtime);

  // Penyesuaian realistis: Skor kepuasan kerja (skala 1 - 5)
  const satWeights = (rec.status_kepegawaian === 'GTY' || rec.status_kepegawaian === 'KTY')
    ? [0.05, 0.10, 0.22, 0.38, 0.25]
    : [0.10, 0.18, 0.30, 0.28, 0.14];
  let satisfaction = pick([1, 2, 3, 4, 5], satWeights);

  // Target simulasi risiko pengunduran diri (attrition: Yes / No)
  let logit = -0.45 + 0.16 * overtime - 0.90 * satisfaction - 0.22 * income - 0.12 * tenure + 2.1;
  if (rec.status_kepegawaian === 'GTT' || rec.status_kepegawaian === 'KTT' || rec.status_kepegawaian === 'PTT') {
    logit += 0.65;
  }
  const prob = 1 / (1 + Math.exp(-logit));
  const attrition = rand() < prob ? 'Yes' : 'No';

  // Missing values realistis (selain missing bawaan pada status_pernikahan & tmt_mulai_tugas)
  let incomeVal = (i === 14 || i === 38 || i === 61 || i === 76) ? '' : income;
  let satVal = (i === 9 || i === 31 || i === 57) ? '' : satisfaction;

  // Pencilan penghasilan sah (pimpinan / struktural senior dengan tunjangan khusus)
  if (i === 51) incomeVal = 24.50;
  if (i === 81) incomeVal = 28.80;

  // Pencilan beban kerja nyata (jam lembur / kepanitiaan tinggi)
  if (i === 17) overtime = 36;
  if (i === 44) overtime = 34;

  return {
    pegawai_id: rec.pegawai_id,
    jenis_kelamin: rec.jenis_kelamin,
    status_pernikahan: rec.status_pernikahan,
    tempat_lahir: rec.tempat_lahir,
    usia: rec.usia,
    pendidikan: rec.pendidikan,
    status_pekerjaan: rec.status_pekerjaan,
    status_kepegawaian: rec.status_kepegawaian,
    tmt_mulai_tugas: rec.tmt_mulai_tugas,
    masa_kerja_tahun: rec.masa_kerja_tahun,
    status_tetap_yayasan: rec.status_tetap_yayasan,
    penghasilan_juta: incomeVal,
    jam_lembur_bulan: overtime,
    kepuasan_kerja: satVal,
    attrition,
  };
});

// Tambah 2 baris duplikat identik untuk menguji deteksi duplikasi pada tahap Data Quality Assessment
rows.push({ ...rows[4] });
rows.push({ ...rows[21] });

const headers = Object.keys(rows[0]);
const csvLines = [headers.join(',')];
for (const r of rows) {
  csvLines.push(headers.map((h) => r[h]).join(','));
}

const outPath = path.join(__dirname, '..', 'data', 'employee_attrition_hr.csv');
fs.writeFileSync(outPath, csvLines.join('\n'), 'utf8');
console.log(`Dataset tersimpan: ${outPath} (${rows.length} baris, ${headers.length} kolom)`);

// --- KALKULASI STATISTIK EDA EKSAK ---
const seen = new Set();
const uniqueRows = [];
for (const r of rows) {
  const key = JSON.stringify(r);
  if (!seen.has(key)) {
    seen.add(key);
    uniqueRows.push(r);
  }
}

console.log(`\n=== RINGKASAN DATA ===`);
console.log(`Total baris mentah: ${rows.length}`);
console.log(`Baris duplikat: ${rows.length - uniqueRows.length}`);
console.log(`Total baris unik: ${uniqueRows.length}`);

console.log(`\n=== MISSING VALUES (SEBELUM IMPUTASI, ${rows.length} BARIS) ===`);
for (const h of headers) {
  const missing = rows.filter((r) => r[h] === '' || r[h] === null || r[h] === undefined).length;
  if (missing > 0) {
    console.log(`  ${h}: ${missing} (${((missing / rows.length) * 100).toFixed(2)}%)`);
  }
}

const maritalCounts = {};
for (const r of uniqueRows) {
  const k = r.status_pernikahan === '' ? '(kosong)' : r.status_pernikahan;
  maritalCounts[k] = (maritalCounts[k] || 0) + 1;
}
console.log('\n=== KONSISTENSI KATEGORI status_pernikahan ===', maritalCounts);

function statsSummary(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  const n = sorted.length;
  const mean = arr.reduce((a, b) => a + b, 0) / n;
  const variance = arr.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1);
  const std = Math.sqrt(variance);
  const q = (p) => {
    const pos = (n - 1) * p;
    const base = Math.floor(pos);
    const rest = pos - base;
    return sorted[base + 1] !== undefined ? sorted[base] + rest * (sorted[base + 1] - sorted[base]) : sorted[base];
  };
  const counts = {};
  for (const x of arr) counts[x] = (counts[x] || 0) + 1;
  const mode = Number(Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]);

  const m3 = arr.reduce((a, b) => a + (b - mean) ** 3, 0) / n;
  const m2 = arr.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
  const m4 = arr.reduce((a, b) => a + (b - mean) ** 4, 0) / n;
  const skew = m3 / Math.pow(m2, 1.5);
  const kurt = m4 / Math.pow(m2, 2) - 3;

  return {
    n,
    mean: Number(mean.toFixed(2)),
    median: Number(q(0.5).toFixed(2)),
    mode,
    std: Number(std.toFixed(2)),
    variance: Number(variance.toFixed(2)),
    min: sorted[0],
    q1: Number(q(0.25).toFixed(2)),
    q3: Number(q(0.75).toFixed(2)),
    max: sorted[n - 1],
    skew: Number(skew.toFixed(3)),
    kurt: Number(kurt.toFixed(3)),
  };
}

const numCols = ['usia', 'masa_kerja_tahun', 'penghasilan_juta', 'jam_lembur_bulan', 'kepuasan_kerja'];
console.log('\n=== STATISTIK DESKRIPTIF (DATA UNIK, NILAI VALID) ===');
for (const col of numCols) {
  const vals = uniqueRows.map((r) => r[col]).filter((v) => v !== '' && !isNaN(Number(v))).map(Number);
  console.log(col, statsSummary(vals));
}

const incVals = uniqueRows.map((r) => r.penghasilan_juta).filter((v) => v !== '').map(Number);
const otVals = uniqueRows.map((r) => r.jam_lembur_bulan).filter((v) => v !== '').map(Number);
console.log('\n=== SKEWNESS SEBELUM vs SESUDAH LOG1P ===');
console.log('penghasilan_juta before:', statsSummary(incVals).skew, 'after log1p:', statsSummary(incVals.map((x) => Math.log1p(x))).skew);
console.log('jam_lembur_bulan before:', statsSummary(otVals).skew, 'after log1p:', statsSummary(otVals.map((x) => Math.log1p(x))).skew);

for (const [name, vals] of [['penghasilan_juta', incVals], ['jam_lembur_bulan', otVals]]) {
  const s = statsSummary(vals);
  const iqr = s.q3 - s.q1;
  const upper = s.q3 + 1.5 * iqr;
  const lower = s.q1 - 1.5 * iqr;
  const iqrOut = vals.filter((x) => x > upper || x < lower);
  const zOut = vals.filter((x) => Math.abs((x - s.mean) / s.std) > 3);
  console.log(`Outliers ${name}: IQR (batas atas=${upper.toFixed(2)}) -> ${iqrOut.length}, Z-score (|Z|>3) -> ${zOut.length}`);
}

const attrYes = uniqueRows.filter((r) => r.attrition === 'Yes').length;
console.log(`\n=== TARGET ATTRITION ===`);
console.log(`Yes: ${attrYes} (${((attrYes / uniqueRows.length) * 100).toFixed(1)}%), No: ${uniqueRows.length - attrYes} (${(((uniqueRows.length - attrYes) / uniqueRows.length) * 100).toFixed(1)}%)`);

for (const groupCol of ['status_pekerjaan', 'status_kepegawaian']) {
  console.log(`\n=== ATTRITION PER ${groupCol} ===`);
  const groups = {};
  for (const r of uniqueRows) {
    groups[r[groupCol]] = groups[r[groupCol]] || { total: 0, yes: 0 };
    groups[r[groupCol]].total++;
    if (r.attrition === 'Yes') groups[r[groupCol]].yes++;
  }
  for (const [k, v] of Object.entries(groups)) {
    console.log(`  ${k}: ${v.yes}/${v.total} (${((v.yes / v.total) * 100).toFixed(1)}%)`);
  }
}

function pearson(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    dx += (xs[i] - mx) ** 2;
    dy += (ys[i] - my) ** 2;
  }
  return Number((num / Math.sqrt(dx * dy)).toFixed(3));
}

console.log('\n=== KORELASI PEARSON TERHADAP ATTRITION (Yes=1, No=0) ===');
for (const col of numCols) {
  const pairs = uniqueRows
    .filter((r) => r[col] !== '' && !isNaN(Number(r[col])))
    .map((r) => [Number(r[col]), r.attrition === 'Yes' ? 1 : 0]);
  console.log(`  ${col}: r = ${pearson(pairs.map((p) => p[0]), pairs.map((p) => p[1]))}`);
}
