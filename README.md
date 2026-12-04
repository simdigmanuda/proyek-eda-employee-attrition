# Proyek Exploratory Data Analysis (EDA): Employee Attrition (UTS)

Repositori ini berisi proyek lengkap **Exploratory Data Analysis (EDA)** untuk studi kasus **Risiko Pengunduran Diri Guru & Karyawan (*Employee Attrition*)** berbasis data kepegawaian nyata tempat kerja (telah dianonimkan untuk privasi, dengan penyesuaian kolom analitis), disusun untuk memenuhi tugas presentasi (Pertemuan 6 & 7) serta **Laporan Akhir UTS** (Bab 1 – Bab 9).

## Struktur Proyek

```text
proyek-eda-uts/
├── data/
│   └── employee_attrition_hr.csv        # Dataset kepegawaian teranonimisasi (86 baris mentah -> 84 unik, 15 kolom)
├── notebooks/
│   └── EDA_Employee_Attrition.ipynb     # Notebook Python lengkap (Bab 3 - Bab 8)
├── presentasi/
│   └── SLIDE_PRESENTASI.md              # Materi slide presentasi (Pertemuan 6 & 7)
├── scripts/
│   └── generate_and_analyze.js          # Skrip generator dataset & kalkulasi statistik EDA
├── LAPORAN_EDA_UTS.md                   # Laporan akhir lengkap (Bab 1 - Bab 9)
├── requirements.txt                     # Daftar library Python yang dibutuhkan
└── README.md
```

## Cara Menjalankan Notebook
Notebook [`notebooks/EDA_Employee_Attrition.ipynb`](notebooks/EDA_Employee_Attrition.ipynb) dapat dijalankan langsung di **Google Colab** (otomatis membaca dataset dari GitHub jika file lokal tidak ditemukan) atau **Jupyter Notebook** lokal:

```bash
pip install -r requirements.txt
jupyter notebook notebooks/EDA_Employee_Attrition.ipynb
```

## Ringkasan Temuan Utama
- **Tingkat Risiko Attrition Keseluruhan:** 33,3% (28 dari 84 pegawai unik).
- **Kelompok Paling Rentan:** **GTT (43,1%)** dan **KTT (25,0%)**, dibandingkan **GTY (0,0%)**.
- **Pendorong Utama:** Kepuasan kerja rendah (`r = -0,350`), masa kerja pendek (`r = -0,281`), dan jam lembur/tugas tambahan tinggi (`r = +0,206`).
- **Rekomendasi Model:** **Random Forest** / **XGBoost** dengan **SMOTE** untuk menangani ketidakseimbangan kelas pada data latih.
