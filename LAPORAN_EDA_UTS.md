# LAPORAN EXPLORATORY DATA ANALYSIS (EDA)
**Studi Kasus: Analisis Faktor Penyebab Pengunduran Diri Karyawan (*Employee Attrition*)**

---

## Bab 1: Pendahuluan & Memahami Masalah (*Understanding the Problem*)

### 1.1 Latar Belakang Masalah dan Tujuan Utama
Tingkat pengunduran diri karyawan (*employee attrition*) yang tinggi berdampak langsung pada biaya rekrutmen, hilangnya pengetahuan organisasi (*institutional knowledge*), serta menurunnya produktivitas tim. Pada dataset HR internal ini, tercatat **24,2%** karyawan mengundurkan diri (`attrition = Yes`).

**Tujuan utama** proyek EDA ini adalah:
1. Mengidentifikasi faktor-faktor utama yang memengaruhi keputusan karyawan untuk mengundurkan diri (seperti jam lembur, kepuasan kerja, gaji, masa kerja, dan departemen).
2. Menyiapkan dataset yang bersih, terstruktur, dan siap digunakan pada tahap pemodelan *Machine Learning*.

### 1.2 Tipe Masalah
Masalah ini termasuk **Supervised Learning — Klasifikasi Biner (*Binary Classification*)**, karena variabel target `attrition` hanya memiliki dua kelas diskrit: **`Yes`** (mengundurkan diri) dan **`No`** (bertahan).

### 1.3 Metrik Keberhasilan
Karena proporsi kelas target tidak seimbang (**75,8% `No`** vs **24,2% `Yes`**), metrik *Accuracy* saja dapat menyesatkan. Oleh karena itu, metrik keberhasilan yang ditetapkan untuk tahap pemodelan nanti adalah:
- **F1-Score (kelas `Yes`)**: Menyeimbangkan *Precision* dan *Recall* agar model mampu mendeteksi karyawan berisiko *resign* tanpa terlalu banyak *false alarm*.
- **ROC-AUC Score**: Mengukur kemampuan model membedakan kelas `Yes` dan `No` di berbagai *threshold*.

---

## Bab 2: Memahami Data (*Understanding the Data*)

### 2.1 Pengumpulan Data (*Data Collection*)
- **Identifikasi Sumber Data**: Data berasal dari sistem HRIS (*Human Resource Information System*) internal perusahaan yang diekspor ke format CSV (`data/employee_attrition_hr.csv`).
- **Akses dan Ekstraksi Data**: Data mentah diekstrak dan dimuat menggunakan pustaka `pandas` di Python melalui fungsi `pd.read_csv("../data/employee_attrition_hr.csv")`.

### 2.2 Deskripsi dan Eksplorasi Awal Data (*Data Description & Initial Exploration*)
- **Inspeksi Struktur Data**: Dataset mentah terdiri dari **506 baris** dan **12 kolom** (`employee_id`, `age`, `gender`, `city`, `department`, `education_level`, `join_date`, `years_at_company`, `monthly_income`, `overtime_hours`, `job_satisfaction`, `attrition`).
- **Statistik Deskriptif Awal**: Rata-rata usia karyawan berada di kisaran 31,72 tahun, rata-rata masa kerja 3,79 tahun, rata-rata pendapatan bulanan Rp10,29 juta (median Rp8,79 juta), rata-rata lembur 8,52 jam/bulan, dan skor kepuasan kerja rata-rata 3,25 dari 5.

### 2.3 Peninjauan Kualitas Data (*Data Quality Assessment*)
Dari pemeriksaan awal, ditemukan beberapa masalah kualitas data:
1. **Missing Values**: Terdapat nilai kosong pada kolom `years_at_company` (27 baris / 5,34%), `monthly_income` (24 baris / 4,74%), `job_satisfaction` (17 baris / 3,36%), dan `age` (12 baris / 2,37%).
2. **Data Duplikat**: Ditemukan **6 baris duplikat identik** sehingga setelah deduplikasi tersisa **500 baris unik**.
3. **Outliers (Pencilan)**: Ditemukan nilai ekstrem pada `monthly_income` (hingga Rp54,20 juta) dan `overtime_hours` (hingga 45 jam/bulan).
4. **Konsistensi & Kesalahan Format**:
   - Inkonsistensi penulisan kategori pada `city`: `"JKT"` (3 baris) dan `"jakarta"` (2 baris) yang seharusnya `"Jakarta"`.
   - Inkonsistensi penulisan pada `gender`: `"L"` (2 baris) dan `"P"` (1 baris) yang seharusnya `"Laki-laki"` dan `"Perempuan"`.
   - Nilai tidak masuk akal pada `age`: usia **`-3`** dan **`148`** (kesalahan input).

### 2.4 Eksplorasi Visual Awal (*EDA - Bagian Awal*)
- **Distribusi Variabel**: Histogram menunjukkan `monthly_income` dan `overtime_hours` condong ke kanan (*right-skewed*).
- **Hubungan Antar Variabel**: *Box plot* dan *heatmap* korelasi awal memperlihatkan bahwa karyawan yang `attrition = Yes` cenderung memiliki jam lembur lebih tinggi dan skor kepuasan kerja lebih rendah.

### 2.5 Penyelarasan dengan Kebutuhan Bisnis (*Business-Data Alignment*)
- **Asesmen Nilai Data**: Variabel yang tersedia relevan untuk menjawab permasalahan *attrition*, mencakup aspek demografis, kompensasi, beban kerja, dan kepuasan kerja.
- **Identifikasi Kebutuhan Tambahan**: Diperlukan *feature engineering* awal seperti rasio pendapatan terhadap masa kerja (`income_per_year_exp`) dan ekstraksi tahun/bulan masuk dari `join_date`. Untuk pengembangan lanjutan, data performa tahunan dan jarak tempat tinggal ke kantor akan sangat bermanfaat.

---

## Bab 3: Memuat & Memeriksa Data (*Importing and Inspecting the Data*)

### 3.1 Import Library dan Loading Dataset
Library utama yang digunakan meliputi `pandas`, `numpy`, `matplotlib`, `seaborn`, `missingno`, `scipy`, dan `scikit-learn`. Data dimuat dengan `pd.read_csv("../data/employee_attrition_hr.csv")`. Untuk pemodelan nantinya, pembagian data latih dan uji (*train-test split* 80:20 dengan *stratified sampling* pada `attrition`) dilakukan setelah tahap pembersihan dasar agar tidak terjadi kebocoran data (*data leakage*).

### 3.2 Inspeksi Dimensi dan Struktur Data
- `df_raw.shape` menghasilkan **`(506, 12)`**.
- `df_raw.head()` menampilkan 5 baris pertama untuk memverifikasi *header* dan isi kolom.
- `df_raw.columns.tolist()` memastikan seluruh 12 nama kolom terbaca dengan benar.

### 3.3 Pemeriksaan Tipe Data dan Informasi Umum
Berdasarkan output `df_raw.info()`:
- **Numerik (`int64` / `float64`)**: `age`, `years_at_company`, `monthly_income`, `overtime_hours`, `job_satisfaction`.
- **Kategorikal / Teks (`object`)**: `employee_id`, `gender`, `city`, `department`, `education_level`, `attrition`.
- **Tanggal (`object` → perlu konversi ke `datetime64`)**: `join_date`.

### 3.4 Ringkasan Statistik Awal (*Summary Statistics*)
Output `df_raw.describe()` menunjukkan rentang nilai awal, termasuk terdeteksinya nilai `min = -3` dan `max = 148` pada kolom `age` sebagai anomali input. Sementara `df_raw.describe(include="object")` memperlihatkan jumlah nilai unik (*unique values*) yang berlebih pada `city` (6 nilai unik padahal hanya 4 kota) dan `gender` (4 nilai unik padahal hanya 2 kategori).

---

## Bab 4: Penanganan Data yang Hilang (*Handling Missing Data*)

### 4.1 Identifikasi dan Visualisasi Nilai yang Hilang
Tabel ringkasan *missing values* pada dataset mentah (506 baris):

| Kolom | Jumlah Hilang | Persentase (%) |
| :--- | :---: | :---: |
| `years_at_company` | 27 | 5,34% |
| `monthly_income` | 24 | 4,74% |
| `job_satisfaction` | 17 | 3,36% |
| `age` | 12 | 2,37% |

Visualisasi pola sebaran nilai kosong dilakukan menggunakan `missingno.matrix(df)` dan `missingno.bar(df)` untuk memastikan tidak ada pola blok hilang yang sistematis.

### 4.2 Analisis Mekanisme *Missing Data*
Berdasarkan inspeksi matriks `missingno`, nilai yang hilang tersebar secara acak di berbagai departemen dan kota tanpa berkumpul pada satu segmen tertentu, sehingga dikategorikan sebagai **Missing Completely at Random (MCAR)** / **Missing at Random (MAR)**.

### 4.3 Strategi Eliminasi (*Deletions*)
Penghapusan baris (`dropna(axis=0)`) tidak dipilih untuk *missing values* karena akumulasi baris yang memiliki minimal satu nilai kosong mencapai ~15% dari total sampel (500 baris), yang akan mengurangi ukuran data latih secara signifikan. Penghapusan kolom (`dropna(axis=1)`) juga tidak dilakukan karena persentase hilang per kolom masih di bawah 6% dan semua fitur tersebut krusial.

### 4.4 Strategi Imputasi (*Imputation Methods*)
Pendekatan yang diterapkan setelah deduplikasi (500 baris) dan mengubah nilai `age` tidak valid (`-3`, `148`) menjadi `NaN`:
- **Imputasi Median** untuk `age`, `years_at_company`, dan `monthly_income`: dipilih karena *median* jauh lebih tahan (*robust*) terhadap distribusi miring (*skewed*) dan pencilan dibandingkan *mean*.
- **Imputasi Modus** untuk `job_satisfaction`: dipilih karena variabel ini berupa skor diskrit skala 1–5 (modus = `4`).

---

## Bab 5: Eksplorasi Karakteristik Data (*Exploring Data Characteristics*)

### 5.1 Analisis Statistik Deskriptif untuk Data Numerik
Berikut ringkasan statistik deskriptif dari 500 baris unik (nilai valid sebelum imputasi):

| Kolom | Mean | Median | Modus | Std. Dev | Varians | Min | Q1 | Q3 | Max |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `age` | 31,72 | 31,00 | 21 | 6,69 | 44,80 | 21 | 27,00 | 37,00 | 54 |
| `years_at_company` | 3,79 | 3,50 | 3,6 | 2,22 | 4,92 | 0,2 | 2,00 | 5,30 | 10,5 |
| `monthly_income` | 10,29 | 8,79 | 4,2 | 6,01 | 36,12 | 4,2 | 6,42 | 12,39 | 54,2 |
| `overtime_hours` | 8,52 | 7,00 | 5 | 6,42 | 41,18 | 0 | 4,00 | 11,00 | 45 |
| `job_satisfaction` | 3,25 | 3,00 | 4 | 1,23 | 1,52 | 1 | 2,00 | 4,00 | 5 |

### 5.2 Analisis Bentuk Distribusi Data (*Skewness* dan *Kurtosis*)

| Kolom | Skewness | Interpretasi Kemiringan | Excess Kurtosis | Interpretasi Keruncingan |
| :--- | :---: | :--- | :---: | :--- |
| `age` | 0,343 | Mendekati simetris (sedikit positif) | -0,232 | Platikurtik ringan (mendekati normal) |
| `years_at_company` | 0,444 | Mendekati simetris (sedikit positif) | -0,370 | Platikurtik ringan |
| `monthly_income` | **2,711** | **Positif skew ekstrem** (ekor panjang ke kanan) | **12,672** | **Leptokurtik** (runcing, banyak pencilan kanan) |
| `overtime_hours` | **1,689** | **Positif skew kuat** (ekor ke kanan) | **4,179** | **Leptokurtik** (ekor tebal) |
| `job_satisfaction` | -0,293 | Mendekati simetris (sedikit negatif) | -0,861 | Platikurtik (lebih datar dari normal) |

Visualisasi pendukung dibuat menggunakan grafik **Histogram + kurva Kernel Density Estimation (KDE)** untuk setiap variabel numerik.

---

## Bab 6: Transformasi Data (*Performing Data Transformation*)

### 6.1 Transformasi untuk Memperbaiki Distribusi (*Handling Skewness*)
- **Alasan**: Algoritma linear seperti *Logistic Regression* bekerja lebih optimal jika fitur numerik mendekati distribusi normal.
- **Metode**: Diterapkan transformasi **`log(x + 1)` (`np.log1p`)** pada `monthly_income` dan `overtime_hours` (karena `overtime_hours` memiliki nilai `0`).
- **Perbandingan Sebelum vs Sesudah**:
  - `monthly_income`: *Skewness* turun drastis dari **`2,711`** menjadi **`0,566`**.
  - `overtime_hours`: *Skewness* turun dari **`1,689`** menjadi **`-0,220`** (sangat mendekati simetris).

### 6.2 Transformasi Skala (*Scaling & Normalization*)
- **Standardisasi (`StandardScaler`)**: Diterapkan pada `log_monthly_income` (menghasilkan *mean* = 0, *std* = 1) untuk algoritma berbasis linear/gradien seperti *Logistic Regression* dan *PCA*.
- **Normalisasi (`MinMaxScaler`)**: Diterapkan pada fitur numerik untuk rentang `[0, 1]` apabila menggunakan algoritma berbasis jarak seperti *KNN* atau *SVM*.

### 6.3 Konversi Data Kategorikal (*Categorical Encoding*)
- **One-Hot Encoding**: Diterapkan pada kolom nominal tanpa urutan (`gender`, `city`, `department`) menggunakan `pd.get_dummies(..., drop_first=True)`.
- **Ordinal Encoding**: Diterapkan pada kolom `education_level` karena memiliki hierarki jelas: `SMA` (0) → `D3` (1) → `S1` (2) → `S2` (3).

### 6.4 Pembuatan Fitur Baru (*Feature Engineering*)
1. **Ekstraksi Waktu**: Memecah `join_date` menjadi fitur `join_year` dan `join_month`.
2. **Agregasi & Rasio**: Membuat fitur `income_per_year_exp = monthly_income / (years_at_company + 0.5)` untuk mengukur laju kenaikan gaji terhadap lama bekerja.
3. **Penyederhanaan Bins**: Mengelompokkan `age` menjadi `age_group`: *Muda* (20–30), *Produktif* (31–40), dan *Senior* (>40).

---

## Bab 7: Visualisasi Hubungan Data (*Visualizing Relationship of Data*)

### 7.1 Analisis Distribusi Variabel Tunggal (*Univariate Analysis*)
- **Variabel Numerik**: Histogram + KDE dan *box plot* menunjukkan mayoritas karyawan berpenghasilan antara Rp6,42 juta – Rp12,39 juta dan lembur 4 – 11 jam/bulan.
- **Variabel Kategorikal**: *Count plot* menunjukkan distribusi departemen didominasi oleh **Operations** (152 karyawan / 30,4%) dan **Sales** (126 karyawan / 25,2%), sementara target `attrition` didominasi kelas `No` (379 / 75,8%) dibanding `Yes` (121 / 24,2%).

### 7.2 Analisis Hubungan Antar Variabel (*Bivariate & Multivariate Analysis*)
- **Kategorikal vs Target (`department` vs `attrition`)**: Departemen **Sales** memiliki tingkat *attrition* tertinggi sebesar **34,1%** (43 dari 126 karyawan), diikuti **HR** (24,6%), **Operations** (20,4%), **IT** (20,0%), dan **Finance** (20,0%).
- **Kategorikal vs Numerik**: *Grouped box plot* dan *violin plot* menunjukkan karyawan yang `attrition = Yes` memiliki median jam lembur lebih tinggi dan skor kepuasan kerja lebih rendah dibanding yang bertahan.

### 7.3 Analisis Korelasi dan Asosiasi
Berdasarkan *heatmap* korelasi Pearson terhadap `attrition` (`Yes = 1`, `No = 0`):
- `job_satisfaction` vs `attrition`: **`r = -0,346`** (korelasi negatif terkuat — semakin rendah kepuasan kerja, semakin tinggi risiko *resign*).
- `overtime_hours` vs `attrition`: **`r = +0,262`** (korelasi positif terkuat — semakin tinggi jam lembur, semakin tinggi risiko *resign*).
- `monthly_income` vs `attrition`: **`r = -0,147`** (gaji lebih rendah sedikit meningkatkan kecenderungan *resign*).
- `age` (`r = -0,078`) dan `years_at_company` (`r = -0,074`) memiliki korelasi negatif lemah.

---

## Bab 8: Penanganan Pencilan (*Handling Outliers*)

### 8.1 Metode Deteksi Pencilan
Deteksi dilakukan pada dua variabel dengan *skewness* tinggi:
- **Pendekatan IQR** ($< Q_1 - 1{,}5 \times \text{IQR}$ atau $> Q_3 + 1{,}5 \times \text{IQR}$):
  - `monthly_income`: terdeteksi **14 pencilan** (batas atas Rp21,35 juta).
  - `overtime_hours`: terdeteksi **28 pencilan** (batas atas 21,5 jam).
- **Pendekatan Z-Score** ($|Z| > 3$):
  - `monthly_income`: terdeteksi **8 pencilan**.
  - `overtime_hours`: terdeteksi **6 pencilan**.
- Visualisasi *box plot* digunakan untuk memetakan sebaran titik ekstrem sebelum penanganan.

### 8.2 Keputusan Perlakuan Terhadap Pencilan (*Treatment Decisions*)
Strategi yang dipilih disesuaikan dengan konteks domain HR:
1. **Penghapusan / Koreksi Input (*Trimming*)**: Diterapkan pada nilai `age` tidak masuk akal (`-3` dan `148`) karena terbukti merupakan kesalahan input sistem.
2. **Pembatasan Nilai (*Capping / Winsorization*) pada Persentil ke-99**: Diterapkan pada `monthly_income` agar gaji level eksekutif (Rp45–54 juta) tidak mendistorsi model linear, tanpa harus menghapus baris karyawan tersebut.
3. **Dipertahankan (*Retention*)**: Diterapkan pada `overtime_hours` ekstrem (hingga 45 jam/bulan) karena merupakan kondisi beban kerja nyata di lapangan yang justru menjadi indikator kuat risiko *attrition*.

---

## Bab 9: Kesimpulan & Temuan Utama (*Communicate Findings and Insights*)

### 9.1 Rangkuman Temuan Utama (*Key Insights & Patterns*)
1. **Pola Dominan**: Tingkat *attrition* keseluruhan adalah **24,2%**, dengan tingkat tertinggi terjadi di departemen **Sales (34,1%)**—jauh di atas rata-rata departemen lain (~20%).
2. **Korelasi Terkuat**: **Kepuasan kerja rendah (`r = -0,346`)** dan **jam lembur tinggi (`r = +0,262`)** adalah dua pendorong utama pengunduran diri karyawan.
3. **Anomali Menarik**: Ditemukan 6 baris duplikat, 8 inkonsistensi label kategori (`"JKT"`, `"jakarta"`, `"L"`, `"P"`), serta 2 nilai usia tidak logis (`-3` dan `148`) yang berhasil dibersihkan sebelum analisis.

### 9.2 Keterbatasan dan Kendala Analisis (*Limitations & Constraints*)
- **Ukuran Sampel & Missing Values**: Dataset hanya mencakup 500 karyawan unik dengan ~2%–5% *missing values* pada 4 kolom sehingga memerlukan imputasi.
- **Dimensi Fitur Terbatas**: Belum tersedia variabel penting lain seperti skor kinerja tahunan, jarak tempuh rumah–kantor, serta riwayat promosi.

### 9.3 Rekomendasi Langkah Selanjutnya (*Next Steps & Model Recommendations*)
1. **Rekomendasi Model Machine Learning**:
   - Karena hubungan antar fitur bersifat non-linear, terdapat campuran fitur kategorikal & numerik, serta ada pencilan yang sengaja dipertahankan (`overtime_hours`), sangat direkomendasikan menggunakan model berbasis pohon seperti **Random Forest** atau **XGBoost** (dibandingkan regresi logistik standar).
2. **Rekomendasi Feature Engineering & Penanganan Imbalance**:
   - Karena kelas target tidak seimbang (75,8% `No` vs 24,2% `Yes`), terapkan teknik **SMOTE** (*Synthetic Minority Over-sampling Technique*) atau parameter `class_weight="balanced"` hanya pada data latih (*training set*) saat pemodelan.
3. **Rekomendasi Bisnis (HR)**:
   - Evaluasi beban kerja dan skema kompensasi lembur khususnya di departemen **Sales**, serta lakukan survei kepuasan berkala bagi karyawan dengan jam lembur > 15 jam/bulan.

