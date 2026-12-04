# Slide Presentasi EDA (Pertemuan 6 & 7)
**Judul:** *Exploratory Data Analysis (EDA): Analisis Faktor Risiko Employee Attrition (Data Kepegawaian Sekolah/Yayasan)*

---

## Slide 1: Judul & Latar Belakang Masalah
- **Judul:** Analisis Eksploratif Faktor Risiko Pengunduran Diri Guru & Karyawan (*Employee Attrition*)
- **Masalah Bisnis:** Risiko *attrition* mencapai **33,3%** (28 dari 84 pegawai), berdampak pada kontinuitas pembelajaran & biaya rekrutmen.
- **Tipe Masalah:** Klasifikasi Biner (`attrition`: Yes / No).
- **Metrik Keberhasilan:** **F1-Score** & **ROC-AUC** (karena target tidak seimbang: 66,7% `No` vs 33,3% `Yes`).

---

## Slide 2: Profil Dataset & Kualitas Data Awal
- **Sumber:** Data Kepegawaian Tempat Kerja (dianonimkan menjadi `pegawai_id`, tanpa NIK/KK/Nama/Alamat + penyesuaian kolom numerik).
- **Ukuran Awal:** 86 baris × 15 kolom → **84 baris unik** (2 duplikat dihapus).
- **Temuan Kualitas Data Nyata:**
  - *Missing values* pada `status_pernikahan` (13,95%), `penghasilan_juta` (4,65%), `kepuasan_kerja` (3,49%), `tmt_mulai_tugas` & `masa_kerja_tahun` (1,16%).
  - Inkonsistensi kategori nyata: `"Menikah"` (40) vs `"Sudah Menikah"` (1).

---

## Slide 3: Penanganan Missing Values & Pembersihan Data
- **Deduplikasi & Standardisasi:** Menghapus 2 duplikat, menyamakan `"Sudah Menikah"` → `"Menikah"`, konversi `tmt_mulai_tugas` ke `datetime`.
- **Strategi Imputasi (MCAR/MAR):**
  - `masa_kerja_tahun` & `penghasilan_juta` → **Median** (`5,2` tahun & `Rp4,44` juta).
  - `kepuasan_kerja` & `status_pernikahan` → **Modus** (`3` & `"Menikah"`).

---

## Slide 4: Karakteristik & Distribusi Data
- **Penghasilan (`penghasilan_juta`):** Mean Rp5,39 juta, Median Rp4,44 juta, *Skewness* = **3,812** (*highly right-skewed*), *Kurtosis* = 16,939.
- **Jam Lembur (`jam_lembur_bulan`):** Mean 9,27 jam/bulan, *Skewness* = **1,682**.
- **Hasil Transformasi (`log1p`):**
  - *Skewness* `penghasilan_juta` turun dari **3,812 → 1,547**.
  - *Skewness* `jam_lembur_bulan` turun dari **1,682 → -0,417**.

---

## Slide 5: Transformasi, Encoding & Feature Engineering
- **Scaling:** `StandardScaler` (`log_penghasilan`) & `MinMaxScaler` (`jam_lembur_bulan`).
- **Encoding:**
  - *Ordinal Encoding* → `pendidikan` (`SMA/SMK < D3 < S1 < S2`).
  - *One-Hot Encoding* → `jenis_kelamin`, `status_pernikahan`, `status_pekerjaan`, `status_kepegawaian`.
- **Feature Engineering:** `tmt_tahun`, `penghasilan_per_tahun_kerja`, dan `kelompok_usia` (*Muda*, *Produktif*, *Senior*).

---

## Slide 6: Penanganan Pencilan (*Outliers*)
- **Deteksi (IQR & Z-Score):**
  - `penghasilan_juta`: 6 *outliers* (IQR, batas Rp8,96 juta) / 2 (Z-score).
  - `jam_lembur_bulan`: 4 *outliers* (IQR, batas 26,5 jam) / 3 (Z-score).
- **Keputusan Domain SDM:**
  - *Capping (Persentil 97)*: `penghasilan_juta` agar gaji struktural senior (Rp24–28 juta) tidak mendistorsi model.
  - *Retention*: `jam_lembur_bulan` dipertahankan karena mencerminkan beban kerja nyata.

---

## Slide 7: Temuan Utama (*Key Insights*)
1. **Status Kepegawaian Berpengaruh Besar:**
   - **GTT** memiliki risiko *attrition* tertinggi (**43,1%**), disusul **KTT (25,0%)** dan **KTY (20,0%)**.
   - **GTY** mencatat **0,0%** *attrition* (stabil).
2. **Korelasi Terkuat terhadap `attrition`:**
   - **Kepuasan Kerja (`r = -0,350`):** Semakin rendah kepuasan, semakin tinggi risiko *resign*.
   - **Masa Kerja (`r = -0,281`):** Pegawai baru lebih rentan keluar.
   - **Jam Lembur (`r = +0,206`):** Beban tugas tambahan tinggi meningkatkan risiko *resign*.

---

## Slide 8: Rekomendasi Model & Langkah Selanjutnya
- **Model ML Terbaik:** **Random Forest** atau **XGBoost** (cocok untuk data campuran, non-linear, dan *outliers* yang dipertahankan).
- **Penanganan Imbalance:** Gunakan **SMOTE** atau `class_weight="balanced"` pada data latih.
- **Tindak Lanjut SDM:** Prioritaskan pembinaan & jalur pengangkatan bagi **GTT/KTT** masa kerja < 5 tahun serta pemerataan beban tugas tambahan.
