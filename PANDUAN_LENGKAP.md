# Panduan Lengkap Pengerjaan, Upload GitHub, Google Colab, Penyusunan UTS & Presentasi

Panduan ini disusun langkah demi langkah agar Anda dapat menyelesaikan seluruh rangkaian tugas EDA—mulai dari **mengunggah proyek ke GitHub**, **menjalankan kode Python di Google Colab untuk menghasilkan grafik**, **mengonversi laporan ke Word/PDF untuk UTS**, hingga **mempersiapkan presentasi pada pertemuan ke-6 dan ke-7**.

---

## 1. Mengenal Struktur Proyek Anda

Di dalam folder `C:\Users\Orange\.gemini\antigravity\scratch\proyek-eda-uts\`, terdapat file-file berikut:

| File / Folder | Fungsi |
| :--- | :--- |
| `data/employee_attrition_hr.csv` | Dataset HR (*Employee Attrition*) berisi 506 baris mentah (500 unik) dan 12 kolom. |
| `notebooks/EDA_Employee_Attrition.ipynb` | File kode Python (Jupyter Notebook) berisi implementasi lengkap **Bab 3 – Bab 8**. |
| `LAPORAN_EDA_UTS.md` | Naskah laporan akhir lengkap **Bab 1 – Bab 9** untuk pengumpulan **UTS**. |
| `presentasi/SLIDE_PRESENTASI.md` | Kerangka materi 8 slide untuk **presentasi pertemuan 6 & 7**. |
| `scripts/generate_and_analyze.js` | Skrip Node.js yang digunakan untuk membangkitkan dataset dan menghitung statistik eksak. |
| `requirements.txt` | Daftar pustaka Python (`pandas`, `seaborn`, `missingno`, dll.) yang dibutuhkan notebook. |
| `README.md` | Halaman depan dokumentasi repositori di GitHub. |

---

## 2. Panduan Lengkap Upload Proyek ke GitHub

Repositori Git lokal sudah diinisialisasi dan di-*commit*. Anda tinggal menghubungkannya ke akun GitHub Anda.

### Langkah 2.1: Buat Repositori Baru di GitHub
1. Buka [https://github.com](https://github.com) dan login ke akun Anda.
2. Klik ikon **`+`** di pojok kanan atas → pilih **New repository**.
3. Isi **Repository name**, misalnya: `proyek-eda-employee-attrition`.
4. Pilih **Public** (agar dosen mudah memeriksa) atau **Private** (jika diinstruksikan khusus).
5. **PENTING:** Jangan centang *"Add a README file"*, *"Add .gitignore"*, atau *"Choose a license"* karena semua sudah ada di folder lokal Anda.
6. Klik **Create repository**.
7. Salin URL repositori yang muncul (formatnya: `https://github.com/<username-anda>/proyek-eda-employee-attrition.git`).

### Langkah 2.2: Hubungkan & Push dari Terminal (PowerShell / VS Code Terminal)
1. Buka PowerShell atau Terminal di VS Code, lalu masuk ke folder proyek:
   ```powershell
   cd C:\Users\Orange\.gemini\antigravity\scratch\proyek-eda-uts
   ```
2. Atur identitas Git Anda (cukup sekali saja):
   ```powershell
   git config user.name "Nama Lengkap Anda"
   git config user.email "email-github-anda@example.com"
   ```
3. Hubungkan folder lokal ke GitHub (ganti `<username-anda>` dan `<nama-repo>`):
   ```powershell
   git remote add origin https://github.com/<username-anda>/proyek-eda-employee-attrition.git
   git branch -M main
   git push -u origin main
   ```
4. Jika muncul jendela login browser (*Git Credential Manager*), klik **Sign in with your browser** dan izinkan akses.
5. Setelah selesai, *refresh* halaman GitHub Anda—seluruh file (`data/`, `notebooks/`, `LAPORAN_EDA_UTS.md`, dll.) akan langsung tampil rapi.

> **Jika nanti ada perubahan file** (misal setelah menambah file baru atau mengedit laporan), jalankan 3 perintah ini untuk memperbarui GitHub:
> ```powershell
> git add .
> git commit -m "Update laporan dan materi presentasi"
> git push
> ```

---

## 3. Panduan Menjalankan Notebook & Menghasilkan Grafik di Google Colab

Karena Python belum terpasang secara lokal di komputer Anda, cara paling praktis dan bebas kendala adalah menggunakan **Google Colab** (gratis di browser).

### Langkah 3.1: Buka Notebook dari GitHub di Google Colab
1. Buka [https://colab.research.google.com/](https://colab.research.google.com/).
2. Login menggunakan akun Google Anda.
3. Pada jendela pop-up awal, pilih tab **GitHub**.
4. Masukkan URL repositori GitHub Anda (atau cari nama repo Anda) → pilih `notebooks/EDA_Employee_Attrition.ipynb`.

*(Alternatif jika repo Private: klik tab **Upload** di Colab, lalu pilih file `notebooks/EDA_Employee_Attrition.ipynb` dari komputer Anda).*

### Langkah 3.2: Menyiapkan Dataset di Google Colab
Di dalam notebook, baris pembacaan data tertulis:
```python
df_raw = pd.read_csv("../data/employee_attrition_hr.csv")
```
Saat dijalankan di Google Colab, Anda memiliki **2 pilihan mudah**:
- **Cara A (Upload CSV ke Colab):**
  1. Di panel kiri Colab, klik ikon **Folder (Files)**.
  2. Klik ikon **Upload** (panah ke atas), lalu pilih file `data/employee_attrition_hr.csv` dari komputer Anda.
  3. Ubah baris `pd.read_csv(...)` di sel pertama menjadi:
     ```python
     df_raw = pd.read_csv("employee_attrition_hr.csv")
     ```
- **Cara B (Langsung dari Raw URL GitHub — jika repo Public):**
  1. Buka file `data/employee_attrition_hr.csv` di GitHub Anda, lalu klik tombol **Raw**.
  2. Salin URL-nya (biasanya diawali `https://raw.githubusercontent.com/...`).
  3. Ganti baris `pd.read_csv(...)` menjadi:
     ```python
     df_raw = pd.read_csv("https://raw.githubusercontent.com/<username>/<repo>/main/data/employee_attrition_hr.csv")
     ```

### Langkah 3.3: Jalankan Seluruh Sel (*Run All*)
1. Pastikan pustaka `missingno` tersedia (biasanya sudah terpasang di Colab; jika belum, tambahkan satu sel di paling atas berisi `!pip install missingno`).
2. Klik menu **Runtime** → **Run all** (atau tekan `Ctrl + F9`).
3. Tunggu beberapa detik hingga seluruh sel selesai dijalankan. Semua tabel statistik dan grafik (*missingno matrix*, *histogram + KDE*, *count plot*, *box plot*, *violin plot*, *heatmap korelasi*) akan muncul otomatis.
4. Simpan hasil notebook yang sudah ada output grafiknya kembali ke GitHub melalui menu **File** → **Save a copy in GitHub**.
5. **Simpan gambar grafik untuk Laporan & Slide:** Klik kanan pada setiap grafik yang muncul di Colab → **Save image as...** (simpan ke folder `images/` jika ingin disisipkan ke Word/PowerPoint).

---

## 4. Panduan Menjalankan Secara Lokal (Opsional)

Jika Anda ingin menjalankan notebook langsung di laptop tanpa internet:
1. Unduh dan pasang **Python 3.10+** dari [https://www.python.org/downloads/](https://www.python.org/downloads/) (centang **"Add Python to PATH"** saat instalasi).
2. Buka PowerShell di folder proyek:
   ```powershell
   cd C:\Users\Orange\.gemini\antigravity\scratch\proyek-eda-uts
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   pip install jupyter
   jupyter notebook notebooks\EDA_Employee_Attrition.ipynb
   ```

---

## 5. Panduan Mengubah Laporan (`LAPORAN_EDA_UTS.md`) Menjadi PDF / Word untuk UTS

File `LAPORAN_EDA_UTS.md` sudah berisi seluruh materi Bab 1–9. Untuk dikumpulkan sebagai dokumen UTS yang rapi:

### Opsi A: Menggunakan Microsoft Word / Google Docs (Paling Mudah)
1. Buka `LAPORAN_EDA_UTS.md` di VS Code atau Notepad, lalu salin isinya (atau buka tampilan *Preview* di VS Code dengan `Ctrl + Shift + V`, lalu blok dan *copy* agar format tabel dan judul ikut terbawa).
2. Tempel (*Paste*) ke **Microsoft Word** atau **Google Docs**.
3. Tambahkan **Halaman Sampul (Cover)** di halaman paling depan berisi:
   - Judul: **LAPORAN EXPLORATORY DATA ANALYSIS (EDA)**
   - Subjudul: **Studi Kasus: Analisis Faktor Penyebab *Employee Attrition***
   - Nama Lengkap, NIM, Kelas, Mata Kuliah, Nama Dosen, dan Tahun.
4. **Sisipkan Grafik:** Di Bab 4, 5, 6, 7, dan 8, sisipkan gambar grafik hasil *running* Google Colab (Langkah 3.3) di bawah penjelasan masing-masing sub-bab agar laporan terlihat sangat profesional.
5. Simpan / Ekspor sebagai **PDF** (`File` → `Save As` / `Export` → `PDF`).

### Opsi B: Langsung Export ke PDF dari VS Code
1. Instal ekstensi **Markdown PDF** di VS Code.
2. Buka `LAPORAN_EDA_UTS.md`, klik kanan di editor → pilih **Markdown PDF: Export (pdf)**.

---

## 6. Panduan Presentasi (Pertemuan 6 & 7)

### Langkah 6.1: Menyiapkan Slide
1. Buka file `presentasi/SLIDE_PRESENTASI.md`.
2. Pindahkan teks dari 8 slide tersebut ke **PowerPoint**, **Google Slides**, atau **Canva**.
3. Masukkan **grafik visualisasi** dari hasil Google Colab ke Slide 3 (*missingno*), Slide 4 (*before-after log transform*), Slide 6 (*boxplot outliers*), dan Slide 7 (*heatmap korelasi* & *attrition per departemen*).

### Langkah 6.2: Alokasi Waktu & Alur Bicara (Estimasi 10–12 Menit)
- **Menit 0–2 (Slide 1–2):** Jelaskan masalah bisnis (*24,2% attrition*), tipe masalah (*klasifikasi biner*), metrik (*F1-Score & ROC-AUC*), serta temuan masalah kualitas data awal (duplikat, typo `"JKT"`, usia `-3`/`148`).
- **Menit 2–5 (Slide 3–5):** Jelaskan cara membersihkan data, alasan memilih **imputasi median/modus** dibanding `dropna`, hasil transformasi `log1p` (menurunkan *skewness* gaji dari `2,711` ke `0,566`), serta *encoding* & *feature engineering*.
- **Menit 5–8 (Slide 6–7):** Tunjukkan penanganan *outliers* (kenapa usia `-3` dihapus, gaji di-*capping* P99, tapi lembur dipertahankan) lalu tekankan **temuan utama**: Departemen **Sales (34,1%)**, kepuasan kerja (`r = -0,346`), dan lembur (`r = +0,262`).
- **Menit 8–10 (Slide 8):** Tutup dengan rekomendasi teknis (**Random Forest / XGBoost + SMOTE**) dan rekomendasi bisnis untuk tim HR.

### Langkah 6.3: Antisipasi Pertanyaan Dosen (Q&A)
- **Tanya:** *Mengapa tidak langsung menghapus baris yang memiliki missing values (`dropna`)?*
  - **Jawab:** Karena jika digabung, baris yang memiliki minimal 1 nilai kosong mencapai ~15% dari 500 data. Menghapusnya akan membuang banyak informasi berharga, sedangkan persentase hilang per kolom kecil (<6%) dan acak (MCAR/MAR), sehingga imputasi median/modus jauh lebih tepat.
- **Tanya:** *Mengapa metrik keberhasilan yang dipilih F1-Score dan ROC-AUC, bukan Accuracy?*
  - **Jawab:** Karena target `attrition` tidak seimbang (75,8% `No` vs 24,2% `Yes`). Jika model menebak semua karyawan `No`, akurasinya tetap tinggi (75,8%) padahal gagal mendeteksi satu pun karyawan yang akan *resign*.
- **Tanya:** *Mengapa outliers pada `overtime_hours` tidak dihapus atau di-capping seperti `monthly_income`?*
  - **Jawab:** Berdasarkan pemahaman domain HR, lembur ekstrem (hingga 45 jam/bulan) adalah kondisi kerja nyata yang justru menjadi sinyal paling kuat penyebab karyawan *burnout* dan *resign*, sehingga harus dipertahankan (*retention*).

---

## 7. Jika Ingin Mengganti dengan Dataset Tempat Kerja Asli

Jika Anda memiliki file CSV asli dari kantor/tempat kerja:
1. Simpan file CSV Anda ke folder `data/`.
2. Ubah nama file pada `pd.read_csv(...)` di `notebooks/EDA_Employee_Attrition.ipynb`.
3. Sesuaikan nama kolom numerik (`num_cols`) dan kategorikal di notebook, lalu jalankan ulang seluruh sel di Google Colab.
4. Perbarui angka-angka statistik dan temuan pada `LAPORAN_EDA_UTS.md` dan `presentasi/SLIDE_PRESENTASI.md` sesuai output baru dari notebook.

