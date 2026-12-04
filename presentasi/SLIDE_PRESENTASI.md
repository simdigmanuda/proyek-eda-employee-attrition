# Slide Presentasi EDA (Pertemuan 6 & 7)
**Judul:** *Exploratory Data Analysis (EDA): Faktor Penyebab Employee Attrition*

---

## Slide 1: Judul & Latar Belakang Masalah
- **Judul:** Analisis Eksploratif Faktor Pengunduran Diri Karyawan (*Employee Attrition*)
- **Masalah Bisnis:** Tingkat *attrition* mencapai **24,2%** (121 dari 500 karyawan), meningkatkan biaya rekrutmen & kehilangan talenta.
- **Tipe Masalah:** Klasifikasi Biner (`attrition`: Yes / No).
- **Metrik Keberhasilan:** **F1-Score** & **ROC-AUC** (karena target tidak seimbang).

---

## Slide 2: Profil Dataset & Kualitas Data Awal
- **Sumber:** Data HRIS Internal (`employee_attrition_hr.csv`)
- **Ukuran Awal:** 506 baris × 12 kolom → **500 baris unik** (6 duplikat dihapus).
- **Temuan Kualitas Data:**
  - *Missing values* pada 4 kolom (2,37% – 5,34%).
  - Inkonsistensi kategori (`"JKT"`, `"jakarta"`, `"L"`, `"P"`).
  - Nilai usia tidak masuk akal (`-3` dan `148`).

---

## Slide 3: Penanganan Missing Values & Pembersihan Data
- **Deduplikasi & Normalisasi:** Menghapus 6 duplikat dan menyeragamkan penulisan `city` & `gender`.
- **Strategi Imputasi (MCAR/MAR):**
  - `age`, `years_at_company`, `monthly_income` → **Median** (tahan terhadap *skewness* & *outliers*).
  - `job_satisfaction` → **Modus** (skor diskrit 1–5).

---

## Slide 4: Karakteristik & Distribusi Data
- **Gaji Bulanan (`monthly_income`):** Rata-rata Rp10,29 juta, Median Rp8,79 juta, *Skewness* = **2,711** (*highly right-skewed*), *Kurtosis* = 12,672.
- **Jam Lembur (`overtime_hours`):** Rata-rata 8,52 jam/bulan, *Skewness* = **1,689**.
- **Solusi Transformasi (`log1p`):**
  - *Skewness* `monthly_income` turun dari **2,711 → 0,566**.
  - *Skewness* `overtime_hours` turun dari **1,689 → -0,220**.

---

## Slide 5: Transformasi, Encoding & Feature Engineering
- **Scaling:** `StandardScaler` (untuk model linear/PCA) & `MinMaxScaler` (untuk KNN/SVM).
- **Encoding:**
  - *Ordinal Encoding* → `education_level` (`SMA < D3 < S1 < S2`).
  - *One-Hot Encoding* → `gender`, `city`, `department`.
- **Feature Engineering:** `join_year`, `join_month`, `income_per_year_exp`, dan `age_group`.

---

## Slide 6: Penanganan Pencilan (*Outliers*)
- **Deteksi (IQR & Z-Score):**
  - `monthly_income`: 14 *outliers* (IQR) / 8 (Z-score).
  - `overtime_hours`: 28 *outliers* (IQR) / 6 (Z-score).
- **Keputusan Bisnis:**
  - *Trimming*: Usia `-3` & `148` (kesalahan input).
  - *Capping (Persentil 99)*: `monthly_income` agar gaji eksekutif tidak mendistorsi model.
  - *Retention*: `overtime_hours` dipertahankan karena mencerminkan beban kerja nyata.

---

## Slide 7: Temuan Utama (*Key Insights*)
1. **Departemen Sales Paling Rentan:** Tingkat *attrition* **34,1%** (jauh di atas IT/Finance 20,0% & Operations 20,4%).
2. **Korelasi Terkuat:**
   - **Kepuasan Kerja (`r = -0,346`):** Semakin rendah kepuasan, semakin tinggi risiko *resign*.
   - **Jam Lembur (`r = +0,262`):** Semakin tinggi lembur, semakin tinggi risiko *resign*.

---

## Slide 8: Rekomendasi Model & Langkah Selanjutnya
- **Model ML Terbaik:** **Random Forest** atau **XGBoost** (tahan terhadap non-linearitas, fitur campuran, dan *outliers* yang dipertahankan).
- **Penanganan Imbalance:** Gunakan **SMOTE** atau `class_weight="balanced"` pada data latih.
- **Tindak Lanjut HR:** Evaluasi beban lembur dan insentif khususnya di departemen **Sales**.

