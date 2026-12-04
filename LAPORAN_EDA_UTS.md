# LAPORAN EXPLORATORY DATA ANALYSIS (EDA)
**Studi Kasus: Analisis Faktor Risiko Pengunduran Diri Guru & Karyawan (*Employee Attrition*) pada Institusi Pendidikan**

---

## Bab 1: Pendahuluan & Memahami Masalah (*Understanding the Problem*)

### 1.1 Latar Belakang Masalah dan Tujuan Utama
Tingkat pengunduran diri (*employee attrition*) pada guru dan tenaga kependidikan berdampak langsung pada kontinuitas pembelajaran, biaya rekrutmen ulang, serta hilangnya pengalaman institusional. Pada dataset kepegawaian nyata tempat kerja yang telah dianonimkan dan disesuaikan ini, tercatat risiko *attrition* sebesar **33,3%** (`attrition = Yes`, yaitu 28 dari 84 pegawai unik), dengan konsentrasi tinggi pada pegawai berstatus tidak tetap.

**Tujuan utama** proyek EDA ini adalah:
1. Mengidentifikasi faktor-faktor utama yang memengaruhi risiko pengunduran diri guru dan karyawan (seperti status kepegawaian `GTY/GTT/KTY/KTT/PTT`, kepuasan kerja, masa kerja, jam lembur/tugas tambahan, dan penghasilan).
2. Membersihkan dan menyiapkan dataset yang terstruktur serta aman secara privasi untuk tahap pemodelan *Machine Learning*.

### 1.2 Tipe Masalah
Masalah ini termasuk **Supervised Learning — Klasifikasi Biner (*Binary Classification*)**, karena variabel target `attrition` hanya memiliki dua kelas diskrit: **`Yes`** (berisiko/mengundurkan diri) dan **`No`** (bertahan).

### 1.3 Metrik Keberhasilan
Karena proporsi kelas target tidak seimbang (**66,7% `No`** vs **33,3% `Yes`**), metrik *Accuracy* saja dapat menyesatkan. Metrik keberhasilan yang ditetapkan untuk tahap pemodelan adalah:
- **F1-Score (kelas `Yes`)**: Menyeimbangkan *Precision* dan *Recall* agar model mampu mendeteksi pegawai berisiko *resign* tanpa terlalu banyak *false alarm*.
- **ROC-AUC Score**: Mengukur kemampuan model membedakan kelas `Yes` dan `No` di berbagai *threshold*.

---

## Bab 2: Memahami Data (*Understanding the Data*)

### 2.1 Pengumpulan Data (*Data Collection*)
- **Identifikasi Sumber Data**: Data berasal dari catatan administrasi kepegawaian (HRIS) sekolah/yayasan tempat kerja yang diekspor ke format CSV (`data/employee_attrition_hr.csv`). Untuk menjaga privasi, atribut sensitif (Nama, NIK, No. KK, dan Alamat) telah dianonimkan menjadi `pegawai_id` (`PEG-001` – `PEG-084`), dengan sedikit penyesuaian kolom numerik (`penghasilan_juta`, `jam_lembur_bulan`, `kepuasan_kerja`, dan target `attrition`).
- **Akses dan Ekstraksi Data**: Data dimuat menggunakan pustaka `pandas` di Python melalui `pd.read_csv(...)`.

### 2.2 Deskripsi dan Eksplorasi Awal Data (*Data Description & Initial Exploration*)
- **Inspeksi Struktur Data**: Dataset mentah terdiri dari **86 baris** dan **15 kolom** (`pegawai_id`, `jenis_kelamin`, `status_pernikahan`, `tempat_lahir`, `usia`, `pendidikan`, `status_pekerjaan`, `status_kepegawaian`, `tmt_mulai_tugas`, `masa_kerja_tahun`, `status_tetap_yayasan`, `penghasilan_juta`, `jam_lembur_bulan`, `kepuasan_kerja`, `attrition`).
- **Statistik Deskriptif Awal**: Pada 84 pegawai unik (nilai valid sebelum imputasi), rata-rata usia adalah **34,76 tahun** (rentang 20–68 tahun), rata-rata masa kerja **7,05 tahun**, rata-rata penghasilan **Rp5,39 juta** (median Rp4,44 juta), rata-rata jam lembur/tugas tambahan **9,27 jam/bulan**, dan rata-rata skor kepuasan kerja **3,15** dari 5.

### 2.3 Peninjauan Kualitas Data (*Data Quality Assessment*)
Dari pemeriksaan awal ditemukan beberapa masalah kualitas data nyata maupun hasil pengujian:
1. **Missing Values**: Terdapat nilai kosong pada `status_pernikahan` (12 baris / 13,95%), `penghasilan_juta` (4 baris / 4,65%), `kepuasan_kerja` (3 baris / 3,49%), serta `tmt_mulai_tugas` dan `masa_kerja_tahun` (masing-masing 1 baris / 1,16%).
2. **Data Duplikat**: Ditemukan **2 baris duplikat identik** sehingga setelah deduplikasi tersisa **84 baris unik**.
3. **Outliers (Pencilan)**: Ditemukan nilai ekstrem pada `penghasilan_juta` (hingga Rp28,80 juta untuk pimpinan/struktural) dan `jam_lembur_bulan` (hingga 38 jam/bulan).
4. **Konsistensi & Kesalahan Format**:
   - Inkonsistensi penulisan kategori nyata pada `status_pernikahan`: terdapat **`"Menikah"`** (40 baris) dan **`"Sudah Menikah"`** (1 baris) yang bermakna sama.
   - Pada data sumber mentah sebelum anonimisasi, kolom `nipy` juga sempat terdeteksi mengalami konversi notasi ilmiah Excel (mis. `1.9961113201910208e+17`), sehingga pemakaian `pegawai_id` terstandar sangat membantu konsistensi.

### 2.4 Eksplorasi Visual Awal (*EDA - Bagian Awal*)
- **Distribusi Variabel**: Histogram menunjukkan `penghasilan_juta`, `jam_lembur_bulan`, dan `masa_kerja_tahun` condong ke kanan (*right-skewed*).
- **Hubungan Antar Variabel**: *Box plot* dan *heatmap* korelasi awal memperlihatkan bahwa pegawai dengan `attrition = Yes` cenderung memiliki skor kepuasan kerja lebih rendah, masa kerja lebih pendek, serta berstatus tidak tetap (`GTT`/`KTT`/`PTT`).

### 2.5 Penyelarasan dengan Kebutuhan Bisnis (*Business-Data Alignment*)
- **Asesmen Nilai Data**: Variabel yang tersedia relevan untuk menjawab permasalahan retensi guru dan karyawan, mencakup demografi, status kepegawaian yayasan, masa kerja, kompensasi, beban tugas tambahan, dan kepuasan kerja.
- **Identifikasi Kebutuhan Tambahan**: Diperlukan *feature engineering* seperti `penghasilan_per_tahun_kerja`, ekstraksi `tmt_tahun`, dan pengelompokan `kelompok_usia`.

---

## Bab 3: Memuat & Memeriksa Data (*Importing and Inspecting the Data*)

### 3.1 Import Library dan Loading Dataset
Library utama yang digunakan meliputi `pandas`, `numpy`, `matplotlib`, `seaborn`, `missingno`, `scipy`, dan `scikit-learn`. Data dimuat menggunakan `pd.read_csv(...)`. Untuk tahap pemodelan, pembagian data latih dan uji (*train-test split* 80:20 dengan *stratified sampling* pada `attrition`) dilakukan setelah pembersihan dasar agar tidak terjadi kebocoran data (*data leakage*).

### 3.2 Inspeksi Dimensi dan Struktur Data
- `df_raw.shape` menghasilkan **`(86, 15)`**.
- `df_raw.head()` menampilkan 5 baris pertama untuk memverifikasi *header* dan isi kolom.
- `df_raw.columns.tolist()` memastikan seluruh 15 kolom terbaca dengan benar.

### 3.3 Pemeriksaan Tipe Data dan Informasi Umum
Berdasarkan `df_raw.info()`:
- **Numerik (`int64` / `float64`)**: `usia`, `masa_kerja_tahun`, `penghasilan_juta`, `jam_lembur_bulan`, `kepuasan_kerja`.
- **Kategorikal / Teks (`object`)**: `pegawai_id`, `jenis_kelamin`, `status_pernikahan`, `tempat_lahir`, `pendidikan`, `status_pekerjaan`, `status_kepegawaian`, `status_tetap_yayasan`, `attrition`.
- **Tanggal (`object` → dikonversi ke `datetime64`)**: `tmt_mulai_tugas`.

### 3.4 Ringkasan Statistik Awal (*Summary Statistics*)
Output `df_raw.describe()` menunjukkan rentang nilai awal tiap fitur numerik (usia 20–68 tahun, masa kerja 0,2–31,4 tahun). Sementara `df_raw.describe(include="object")` dan `value_counts()` mendeteksi adanya 3 kategori pada `status_pernikahan` (`Menikah`, `Belum Menikah`, `Sudah Menikah`) yang seharusnya hanya 2 kategori.

---

## Bab 4: Penanganan Data yang Hilang (*Handling Missing Data*)

### 4.1 Identifikasi dan Visualisasi Nilai yang Hilang
Tabel ringkasan *missing values* pada dataset mentah (86 baris):

| Kolom | Jumlah Hilang | Persentase (%) |
| :--- | :---: | :---: |
| `status_pernikahan` | 12 | 13,95% |
| `penghasilan_juta` | 4 | 4,65% |
| `kepuasan_kerja` | 3 | 3,49% |
| `tmt_mulai_tugas` | 1 | 1,16% |
| `masa_kerja_tahun` | 1 | 1,16% |

Visualisasi pola sebaran nilai kosong dilakukan menggunakan `missingno.matrix(df_raw)` dan `missingno.bar(df_raw)`.

### 4.2 Analisis Mekanisme *Missing Data*
Berdasarkan inspeksi matriks `missingno`, nilai yang hilang pada `status_pernikahan` berasal dari kekosongan pengisian formulir administrasi (tersebar di berbagai unit dan status kepegawaian), sehingga dikategorikan sebagai **Missing Completely at Random (MCAR)** / **Missing at Random (MAR)**.

### 4.3 Strategi Eliminasi (*Deletions*)
Penghapusan baris (`dropna(axis=0)`) tidak dipilih karena pada dataset berukuran 84 baris unik, menghapus ~20 baris yang memiliki minimal satu nilai kosong akan menghilangkan hampir seperempat sampel berharga. Penghapusan kolom (`dropna(axis=1)`) juga tidak dilakukan karena seluruh fitur tersebut relevan secara domain.

### 4.4 Strategi Imputasi (*Imputation Methods*)
Setelah menghapus 2 baris duplikat (menjadi 84 baris unik) dan menyeragamkan `"Sudah Menikah"` → `"Menikah"`:
- **Imputasi Median** untuk `masa_kerja_tahun` (median = `5,2` tahun) dan `penghasilan_juta` (median = `4,44` juta): dipilih karena *median* tahan (*robust*) terhadap distribusi miring (*skewed*) dan pencilan.
- **Imputasi Modus** untuk `kepuasan_kerja` (modus = `3`) dan `status_pernikahan` (modus = `"Menikah"`): dipilih karena keduanya merupakan variabel diskrit/kategorikal.

---

## Bab 5: Eksplorasi Karakteristik Data (*Exploring Data Characteristics*)

### 5.1 Analisis Statistik Deskriptif untuk Data Numerik
Ringkasan statistik deskriptif dari 84 pegawai unik (nilai valid sebelum imputasi):

| Kolom | Mean | Median | Modus | Std. Dev | Varians | Min | Q1 | Q3 | Max |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `usia` | 34,76 | 32,00 | 25 | 9,97 | 99,32 | 20 | 27,00 | 42,00 | 68 |
| `masa_kerja_tahun` | 7,05 | 5,20 | 5,2 | 5,68 | 32,31 | 0,2 | 2,30 | 10,10 | 31,4 |
| `penghasilan_juta` | 5,39 | 4,44 | 2,2 | 4,12 | 16,95 | 2,2 | 3,38 | 5,61 | 28,8 |
| `jam_lembur_bulan` | 9,27 | 7,50 | 4 | 7,93 | 62,95 | 0 | 4,00 | 13,00 | 38 |
| `kepuasan_kerja` | 3,15 | 3,00 | 3 | 1,13 | 1,28 | 1 | 2,00 | 4,00 | 5 |

### 5.2 Analisis Bentuk Distribusi Data (*Skewness* dan *Kurtosis*)

| Kolom | Skewness | Interpretasi Kemiringan | Excess Kurtosis | Interpretasi Keruncingan |
| :--- | :---: | :--- | :---: | :--- |
| `usia` | 0,936 | Positif skew sedang | 0,265 | Mendekati mesokurtik |
| `masa_kerja_tahun` | 1,200 | Positif skew kuat | 2,371 | Leptokurtik ringan |
| `penghasilan_juta` | **3,812** | **Positif skew ekstrem** (ekor panjang ke kanan) | **16,939** | **Leptokurtik** (runcing, ada pencilan kanan) |
| `jam_lembur_bulan` | **1,682** | **Positif skew kuat** (ekor ke kanan) | **2,983** | **Leptokurtik** (ekor tebal) |
| `kepuasan_kerja` | -0,084 | Simetris | -0,580 | Platikurtik ringan |

Visualisasi pendukung dibuat menggunakan **Histogram + kurva Kernel Density Estimation (KDE)** untuk seluruh variabel numerik.

---

## Bab 6: Transformasi Data (*Performing Data Transformation*)

### 6.1 Transformasi untuk Memperbaiki Distribusi (*Handling Skewness*)
- **Alasan**: Model linear (seperti *Logistic Regression* dan *SVM*) bekerja lebih optimal jika fitur numerik mendekati distribusi simetris/normal.
- **Metode**: Diterapkan transformasi **`log(x + 1)` (`np.log1p`)** pada `penghasilan_juta` dan `jam_lembur_bulan` (karena `jam_lembur_bulan` memiliki nilai `0`).
- **Perbandingan Sebelum vs Sesudah**:
  - `penghasilan_juta`: *Skewness* turun drastis dari **`3,812`** menjadi **`1,547`**.
  - `jam_lembur_bulan`: *Skewness* turun dari **`1,682`** menjadi **`-0,417`** (mendekati simetris).

### 6.2 Transformasi Skala (*Scaling & Normalization*)
- **Standardisasi (`StandardScaler`)**: Diterapkan pada `log_penghasilan` (*mean* = 0, *std* = 1) untuk model linear atau PCA.
- **Normalisasi (`MinMaxScaler`)**: Diterapkan pada `jam_lembur_bulan` ke rentang `[0, 1]` untuk algoritma berbasis jarak seperti *KNN*.

### 6.3 Konversi Data Kategorikal (*Categorical Encoding*)
- **Ordinal Encoding**: Diterapkan pada `pendidikan` karena memiliki tingkatan jelas: `SMA/SMK` (0) → `D3` (1) → `S1` (2) → `S2` (3).
- **One-Hot Encoding**: Diterapkan pada variabel nominal (`jenis_kelamin`, `status_pernikahan`, `status_pekerjaan`, `status_kepegawaian`) menggunakan `pd.get_dummies(..., drop_first=True)`.

### 6.4 Pembuatan Fitur Baru (*Feature Engineering*)
1. **Ekstraksi Waktu**: Memecah `tmt_mulai_tugas` menjadi fitur `tmt_tahun`.
2. **Agregasi & Rasio**: Membuat fitur `penghasilan_per_tahun_kerja = penghasilan_juta / (masa_kerja_tahun + 0.5)`.
3. **Penyederhanaan Bins**: Mengelompokkan `usia` menjadi `kelompok_usia`: *Muda* (≤30), *Produktif* (31–45), dan *Senior* (>45).

---

## Bab 7: Visualisasi Hubungan Data (*Visualizing Relationship of Data*)

### 7.1 Analisis Distribusi Variabel Tunggal (*Univariate Analysis*)
- **Variabel Numerik**: Mayoritas pegawai berusia 27–42 tahun dengan masa kerja 2,3–10,1 tahun dan penghasilan Rp3,38–Rp5,61 juta.
- **Variabel Kategorikal**: Komposisi profesi terdiri dari **Guru** (61 orang / 72,6%) dan **Karyawan** (23 orang / 27,4%). Status kepegawaian didominasi **GTT** (51 orang) dan **KTT** (16 orang), sedangkan pegawai tetap yayasan terdiri dari **GTY** (10) dan **KTY** (5).

### 7.2 Analisis Hubungan Antar Variabel (*Bivariate & Multivariate Analysis*)
- **Status Kepegawaian vs Target (`status_kepegawaian` vs `attrition`)**:
  - **GTT** memiliki tingkat risiko *attrition* tertinggi sebesar **43,1%** (22 dari 51), diikuti **KTT** sebesar **25,0%** (4 dari 16) dan **KTY** sebesar **20,0%** (1 dari 5).
  - Sebaliknya, **GTY** memiliki tingkat *attrition* **0,0%** (0 dari 10).
- **Status Pekerjaan vs Target**: Guru mencatat risiko *attrition* **36,1%** (22/61) dibanding Karyawan **26,1%** (6/23).
- **Kategorikal vs Numerik**: *Box plot* memperlihatkan pegawai dengan `attrition = Yes` memiliki skor kepuasan kerja lebih rendah dan jam lembur/tugas tambahan lebih tinggi.

### 7.3 Analisis Korelasi dan Asosiasi
Berdasarkan *heatmap* korelasi Pearson terhadap `attrition` (`Yes = 1`, `No = 0`):
- `kepuasan_kerja` vs `attrition`: **`r = -0,350`** (korelasi negatif terkuat — kepuasan rendah memicu risiko *resign*).
- `masa_kerja_tahun` vs `attrition`: **`r = -0,281`** (pegawai dengan masa kerja lebih pendek lebih rentan keluar).
- `jam_lembur_bulan` vs `attrition`: **`r = +0,206`** (beban tugas tambahan/lembur tinggi meningkatkan risiko *resign*).
- `penghasilan_juta` vs `attrition`: **`r = -0,155`**.
- `usia` vs `attrition`: **`r = -0,133`**.

---

## Bab 8: Penanganan Pencilan (*Handling Outliers*)

### 8.1 Metode Deteksi Pencilan
Deteksi dilakukan pada dua variabel dengan *skewness* tinggi:
- **Pendekatan IQR** ($> Q_3 + 1{,}5 \times \text{IQR}$):
  - `penghasilan_juta`: terdeteksi **6 pencilan** (batas atas Rp8,96 juta).
  - `jam_lembur_bulan`: terdeteksi **4 pencilan** (batas atas 26,50 jam).
- **Pendekatan Z-Score** ($|Z| > 3$):
  - `penghasilan_juta`: terdeteksi **2 pencilan**.
  - `jam_lembur_bulan`: terdeteksi **3 pencilan**.
- Visualisasi *box plot* digunakan untuk memetakan sebaran titik ekstrem sebelum penanganan.

### 8.2 Keputusan Perlakuan Terhadap Pencilan (*Treatment Decisions*)
Strategi disesuaikan dengan konteks kepegawaian institusi:
1. **Pembatasan Nilai (*Capping / Winsorization*) pada Persentil ke-97**: Diterapkan pada `penghasilan_juta` agar penghasilan pimpinan/struktural senior (Rp24,5–28,8 juta) tidak mendistorsi model tanpa menghapus baris pegawai tersebut.
2. **Dipertahankan (*Retention*)**: Diterapkan pada `jam_lembur_bulan` ekstrem (hingga 38 jam/bulan) karena mencerminkan beban kerja nyata (misalnya kepanitiaan atau tugas tambahan) yang relevan untuk mendeteksi risiko kelelahan (*burnout*).

---

## Bab 9: Kesimpulan & Temuan Utama (*Communicate Findings and Insights*)

### 9.1 Rangkuman Temuan Utama (*Key Insights & Patterns*)
1. **Pola Dominan**: Risiko *attrition* keseluruhan sebesar **33,3%** (28 dari 84 pegawai), terkonsentrasi pada **Guru Tidak Tetap / GTT (43,1%)**, sementara **GTY mencatat 0,0%** *attrition*.
2. **Korelasi Terkuat**: **Kepuasan kerja rendah (`r = -0,350`)**, **masa kerja pendek (`r = -0,281`)**, dan **jam lembur/tugas tambahan tinggi (`r = +0,206`)** merupakan faktor pendorong utama.
3. **Temuan Kualitas Data Nyata**: Ditemukan 12 data `status_pernikahan` kosong, inkonsistensi label `"Menikah"` vs `"Sudah Menikah"`, 1 data tanpa `tmt_mulai_tugas`, serta perlunya anonimisasi atribut sensitif (NIK/KK/Alamat).

### 9.2 Keterbatasan dan Kendala Analisis (*Limitations & Constraints*)
- **Ukuran Sampel**: Dataset mencakup 84 pegawai unik sehingga rentan terhadap varians tinggi jika dibagi terlalu banyak segmen.
- **Penyesuaian Data**: Karena data administrasi asli belum mencatat riwayat gaji, jam lembur, dan alasan *resign*, kolom-kolom tersebut merupakan penyesuaian simulatif untuk melengkapi analisis EDA.

### 9.3 Rekomendasi Langkah Selanjutnya (*Next Steps & Model Recommendations*)
1. **Rekomendasi Model Machine Learning**: Karena terdapat interaksi non-linear, fitur campuran kategorikal & numerik, serta pencilan yang dipertahankan, direkomendasikan menggunakan model berbasis pohon seperti **Random Forest** atau **XGBoost** (dibanding regresi logistik standar).
2. **Penanganan Imbalance**: Terapkan **SMOTE** atau `class_weight="balanced"` hanya pada data latih (*training set*) saat pemodelan karena proporsi target `Yes` (33,3%) lebih kecil dari `No` (66,7%).
3. **Rekomendasi Kebijakan SDM Sekolah/Yayasan**: Prioritaskan program retensi dan jalur pengangkatan bagi **GTT/KTT** dengan masa kerja di bawah 5 tahun, serta evaluasi distribusi tugas tambahan agar tidak menumpuk pada pegawai tertentu.
