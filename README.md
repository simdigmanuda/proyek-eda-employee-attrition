# Proyek Exploratory Data Analysis (EDA): Employee Attrition (UTS)

Repositori ini berisi proyek lengkap **Exploratory Data Analysis (EDA)** untuk studi kasus **Pengunduran Diri Karyawan (*Employee Attrition*)**, disusun untuk memenuhi tugas presentasi (Pertemuan 6 & 7) serta **Laporan Akhir UTS** (Bab 1 – Bab 9).

## Struktur Proyek

```text
proyek-eda-uts/
├── data/
│   └── employee_attrition_hr.csv        # Dataset HR (506 baris mentah -> 500 unik, 12 kolom)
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
Notebook [`notebooks/EDA_Employee_Attrition.ipynb`](notebooks/EDA_Employee_Attrition.ipynb) dapat dijalankan langsung di **Google Colab** atau **Jupyter Notebook** lokal:

```bash
pip install -r requirements.txt
jupyter notebook notebooks/EDA_Employee_Attrition.ipynb
```

## Ringkasan Temuan Utama
- **Tingkat Attrition Keseluruhan:** 24,2% (121 dari 500 karyawan).
- **Departemen Paling Rentan:** **Sales (34,1%)**, dibandingkan IT & Finance (20,0%).
- **Pendorong Utama:** Kepuasan kerja rendah (`r = -0,346`) dan jam lembur tinggi (`r = +0,262`).
- **Rekomendasi Model:** **Random Forest** / **XGBoost** dengan **SMOTE** untuk menangani ketidakseimbangan kelas pada data latih.

