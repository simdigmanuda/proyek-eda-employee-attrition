# Slide Presentasi EDA (Pertemuan 6 & 7)
**Topik:** Analisis Faktor Risiko Pengunduran Diri Guru & Karyawan (*Employee Attrition*)

---

## Slide 1: Judul & Masalah yang Ingin Diselesaikan
- **Judul:** Analisis Data Kepegawaian untuk Mencegah Pengunduran Diri (*Employee Attrition*)
- **Masalah Utama:**
  - Di dataset kepegawaian ini, **33,3%** pegawai (28 dari 84 orang) berisiko mengundurkan diri (`attrition = Yes`).
  - Jika guru atau staf keluar mendadak, sekolah harus mencari pengganti lagi dan proses belajar mengajar bisa terganggu.
- **Tujuan:** Menemukan penyebab utama pegawai ingin keluar dan menyiapkan data yang bersih untuk prediksi.
- **Jenis Tugas & Tolok Ukur:** Klasifikasi (`Yes` / `No`), diukur dengan **F1-Score** dan **ROC-AUC** (karena jumlah `No` lebih banyak dari `Yes`).

> **Cara Menjelaskan (Singkat):** *"Studi kasus ini menggunakan data kepegawaian sekolah/yayasan yang sudah dianonimkan. Fokusnya adalah mencari tahu apa yang membuat guru atau karyawan berisiko mengundurkan diri."*

---

## Slide 2: Mengenal Data & Masalah Data Awal
- **Sumber Data:** Data HRIS internal sekolah/yayasan (86 baris mentah → **84 pegawai unik** setelah hapus 2 baris duplikat).
- **Privasi Terjaga:** Nama, NIK, No. KK, dan Alamat dihapus, diganti kode `PEG-001` sampai `PEG-084`.
- **Masalah Kualitas Data yang Ditemukan:**
  1. **Data Duplikat:** Ada 2 baris data ganda.
  2. **Penulisan Tidak Seragam:** Di kolom `status_pernikahan`, ada tulisan **`"Menikah"`** (40 orang) dan **`"Sudah Menikah"`** (1 orang) — padahal artinya sama.
  3. **Data Kosong (*Missing Values*):** Paling banyak di `status_pernikahan` (12 baris / 13,95%).

![Persentase Data Kosong per Kolom](images/01_missing_values.svg)

> **Cara Menjelaskan (Singkat):** *"Sebelum dianalisis, data mentah diperiksa dulu. Ternyata ada 2 data ganda, penulisan 'Menikah' dan 'Sudah Menikah' yang tidak seragam, serta beberapa kolom yang kosong seperti terlihat di grafik."*

---

## Slide 3: Cara Membersihkan Data
1. **Hapus Duplikat:** 86 baris menjadi **84 data pegawai unik**.
2. **Seragamkan Kategori:** Mengubah `"Sudah Menikah"` menjadi `"Menikah"`.
3. **Isi Data Kosong (Imputasi) — tidak asal hapus baris karena datanya hanya 84:**
   - **Angka miring** (`masa_kerja_tahun`, `penghasilan_juta`) diisi dengan **Nilai Tengah (Median)**: `5,2` tahun dan `Rp4,44` juta.
   - **Kategori / Skor** (`status_pernikahan`, `kepuasan_kerja`) diisi dengan **Nilai Tersering (Modus)**: `"Menikah"` dan skor `3`.

> **Cara Menjelaskan (Singkat):** *"Karena jumlah pegawai hanya 84, baris yang kosong tidak kami hapus supaya datanya tidak hilang. Data angka diisi dengan nilai tengah (median), sedangkan data kategori diisi dengan nilai yang paling sering muncul (modus)."*

---

## Slide 4: Sebaran Data & Perbaikan Kemiringan (*Log Transform*)
- **Kondisi Awal:** Penghasilan dan jam lembur menumpuk di angka kecil, tetapi ada beberapa angka yang sangat tinggi (*skewed* / miring ke kanan):
  - `penghasilan_juta`: rata-rata Rp5,39 juta, median Rp4,44 juta (*Skewness* = **3,812**).
  - `jam_lembur_bulan`: rata-rata 9,27 jam, median 7,50 jam (*Skewness* = **1,682**).
- **Solusi (`log1p`):** Data diperhalus dengan fungsi logaritma agar lebih seimbang dan siap dipakai model *Machine Learning*.

![Perbaikan Skewness dengan Log1p](images/02_transformasi_log.svg)

> **Cara Menjelaskan (Singkat):** *"Grafik ini menunjukkan bahwa setelah ditransformasi dengan logaritma, kemiringan data penghasilan turun drastis dari 3,81 menjadi 1,55 dan jam lembur dari 1,68 menjadi -0,42 sehingga lebih seimbang."*

---

## Slide 5: Penyesuaian Skala, Kode Angka & Fitur Baru
Agar data bisa dibaca oleh komputer (*Machine Learning*):
1. **Penyamakan Skala (*Scaling*):**
   - `StandardScaler` untuk penghasilan, `MinMaxScaler` (0 sampai 1) untuk jam lembur.
2. **Ubah Teks ke Angka (*Encoding*):**
   - Pendidikan berjenjang (`SMA/SMK` = 0, `D3` = 1, `S1` = 2, `S2` = 3).
   - Kategori tanpa urutan (`jenis_kelamin`, `status_kepegawaian`, dll.) diubah menjadi kolom `0 / 1` (*One-Hot Encoding*).
3. **Fitur Baru (*Feature Engineering*):**
   - `tmt_tahun` (tahun mulai bekerja), `penghasilan_per_tahun_kerja`, dan `kelompok_usia` (*Muda*, *Produktif*, *Senior*).

> **Cara Menjelaskan (Singkat):** *"Komputer hanya bisa menghitung angka. Jadi teks seperti tingkat pendidikan dan status kepegawaian kami ubah ke angka, lalu kami buat fitur baru seperti kelompok usia."*

---

## Slide 6: Penanganan Data Ekstrem (*Outliers*)
- **Temuan Data Ekstrem (Metode IQR):**
  - `penghasilan_juta`: 6 data di atas Rp8,96 juta (maksimal Rp28,80 juta).
  - `jam_lembur_bulan`: 4 data di atas 26,5 jam/bulan (maksimal 38 jam).
- **Keputusan Praktis:**
  - **Penghasilan dibatasi (*Capping* di persentil 97):** Supaya gaji pimpinan/struktural yang tinggi tidak merusak rata-rata model, tanpa harus menghapus orangnya.
  - **Jam lembur dipertahankan:** Karena jam lembur tinggi (misalnya tugas kepanitiaan) memang kejadian nyata yang bisa membuat pegawai kelelahan.

> **Cara Menjelaskan (Singkat):** *"Untuk data ekstrem, tidak semuanya dihapus. Gaji tinggi kami batasi nilainya agar tidak mengganggu perhitungan, sedangkan jam lembur tinggi tetap kami simpan karena itu kondisi nyata di lapangan."*

---

## Slide 7: Temuan Utama (*Key Insights*)
1. **Status Kepegawaian Sangat Berpengaruh:**
   - **GTT (Guru Tidak Tetap)** memiliki risiko keluar paling tinggi: **43,1%** (22 dari 51 orang).
   - **GTY (Guru Tetap Yayasan)** sangat stabil: **0,0%** risiko keluar (0 dari 10 orang).

![Tingkat Risiko Attrition per Status Kepegawaian](images/03_attrition_kepegawaian.svg)

2. **3 Faktor Paling Berkaitan dengan Keinginan Keluar:**
   - **Kepuasan Kerja (`r = -0,350`):** Semakin tidak puas, semakin besar risiko keluar.
   - **Masa Kerja (`r = -0,281`):** Pegawai baru lebih rentan keluar dibanding yang sudah lama.
   - **Jam Lembur (`r = +0,206`):** Semakin banyak tugas tambahan/lembur, risiko keluar ikut naik.

![Faktor Pendorong Attrition](images/04_korelasi_attrition.svg)

> **Cara Menjelaskan (Singkat):** *"Dari dua grafik ini terlihat jelas: risiko keluar paling tinggi ada di GTT (43,1%), sedangkan GTY 0%. Faktor pendorong utamanya adalah kepuasan kerja rendah, masa kerja masih baru, dan beban lembur tinggi."*

---

## Slide 8: Kesimpulan & Rekomendasi
- **Rekomendasi Model Prediksi:** Gunakan **Random Forest** atau **XGBoost** (kuat menghadapi data campuran dan nilai ekstrem), ditambah teknik **SMOTE** agar kelas `Yes` (33,3%) seimbang saat latihan model.
- **Saran untuk Manajemen Sekolah/Yayasan:**
  1. Buat jalur evaluasi & pengangkatan yang jelas bagi **GTT dan KTT** dengan masa kerja di bawah 5 tahun.
  2. Pemerataan beban tugas tambahan/kepanitiaan agar tidak menumpuk pada pegawai tertentu.
  3. Lakukan survei kepuasan kerja berkala untuk mendeteksi keluhan lebih awal.

> **Cara Menjelaskan (Singkat):** *"Sebagai penutup, untuk tahap pemodelan kami sarankan Random Forest atau XGBoost dengan SMOTE. Sedangkan untuk kebijakan sekolah, fokus utamanya adalah pembinaan GTT/KTT baru dan pemerataan beban tugas tambahan."*
