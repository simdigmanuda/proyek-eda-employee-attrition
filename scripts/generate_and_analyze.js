const fs = require('fs');
const path = require('path');

// Seeded PRNG (Mulberry32) for 100% reproducible dataset
function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261127);

function randNormal(mean, std) {
  let u = 0, v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return mean + std * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function pick(arr, weights) {
  if (!weights) return arr[Math.floor(rand() * arr.length)];
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < arr.length; i++) {
    r -= weights[i];
    if (r <= 0) return arr[i];
  }
  return arr[arr.length - 1];
}

const departments = ['Operations', 'Sales', 'IT', 'Finance', 'HR'];
const deptWeights = [0.30, 0.25, 0.22, 0.13, 0.10];
const cities = ['Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta'];
const cityWeights = [0.48, 0.20, 0.20, 0.12];
const educations = ['SMA', 'D3', 'S1', 'S2'];
const eduWeights = [0.15, 0.20, 0.50, 0.15];

const rows = [];
const N = 500;

for (let i = 1; i <= N; i++) {
  const empId = `EMP-${String(i).padStart(4, '0')}`;
  let age = Math.round(Math.min(58, Math.max(21, randNormal(32, 7.2))));
  let gender = rand() < 0.56 ? 'Laki-laki' : 'Perempuan';
  let city = pick(cities, cityWeights);
  const dept = pick(departments, deptWeights);
  const edu = pick(educations, eduWeights);

  // Join date between 2016-01-01 and 2025-12-31
  const yearsAtCompanyRaw = Math.max(0.2, Math.min(10.5, Math.abs(randNormal(3.6, 2.5))));
  const yearsAtCompany = Number(yearsAtCompanyRaw.toFixed(1));
  const joinTimestamp = new Date('2026-11-01').getTime() - yearsAtCompany * 365.25 * 24 * 3600 * 1000;
  const joinDate = new Date(joinTimestamp).toISOString().slice(0, 10);

  // Right-skewed monthly income (in million IDR) using log-normal
  const eduMult = edu === 'S2' ? 1.35 : edu === 'S1' ? 1.1 : edu === 'D3' ? 0.9 : 0.75;
  const deptMult = dept === 'IT' ? 1.25 : dept === 'Finance' ? 1.15 : dept === 'Sales' ? 1.05 : 0.95;
  const expMult = 1 + yearsAtCompany * 0.06;
  let income = Math.exp(randNormal(1.85, 0.42)) * eduMult * deptMult * expMult;
  income = Number(Math.max(4.2, income).toFixed(2));

  // Overtime hours per month (0 - 45, right-skewed)
  let overtime = Math.round(Math.max(0, Math.exp(randNormal(2.1, 0.65)) - 1));
  overtime = Math.min(55, overtime);

  // Job satisfaction (1 - 5)
  let satisfaction = pick([1, 2, 3, 4, 5], [0.10, 0.16, 0.28, 0.30, 0.16]);

  // Attrition probability driven by overtime, satisfaction, income, yearsAtCompany
  let logit = -0.35 + 0.14 * overtime - 0.85 * satisfaction - 0.12 * income - 0.18 * yearsAtCompany + 1.65;
  if (dept === 'Sales') logit += 0.65;
  const prob = 1 / (1 + Math.exp(-logit));
  const attrition = rand() < prob ? 'Yes' : 'No';

  // Inject realistic data quality issues:
  // 1. Missing values
  let ageVal = rand() < 0.03 ? '' : age;
  let yearsVal = rand() < 0.04 ? '' : yearsAtCompany;
  let incomeVal = rand() < 0.06 ? '' : income;
  let satVal = rand() < 0.05 ? '' : satisfaction;

  // 2. Typos / formatting inconsistencies in city & gender
  if (i === 18 || i === 104 || i === 245) city = 'JKT';
  if (i === 77 || i === 312) city = 'jakarta';
  if (i === 155 || i === 402) gender = 'L';
  if (i === 210) gender = 'P';

  // 3. Impossible values (input errors) in age
  if (i === 42) ageVal = -3;
  if (i === 289) ageVal = 148;

  // 4. Legitimate high-salary outliers (executives/specialists)
  if (i === 65) incomeVal = 48.50;
  if (i === 190) incomeVal = 54.20;
  if (i === 350) incomeVal = 45.80;

  rows.push({
    employee_id: empId,
    age: ageVal,
    gender,
    city,
    department: dept,
    education_level: edu,
    join_date: joinDate,
    years_at_company: yearsVal,
    monthly_income: incomeVal,
    overtime_hours: overtime,
    job_satisfaction: satVal,
    attrition,
  });
}

// Inject 6 exact duplicate rows for data quality testing
const dupIndices = [10, 55, 120, 200, 333, 415];
for (const idx of dupIndices) {
  rows.push({ ...rows[idx] });
}

const headers = Object.keys(rows[0]);
const csvLines = [headers.join(',')];
for (const r of rows) {
  csvLines.push(headers.map((h) => r[h]).join(','));
}

const dataDir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });
const csvPath = path.join(dataDir, 'employee_attrition_hr.csv');
fs.writeFileSync(csvPath, csvLines.join('\n'), 'utf8');

// ---- Compute exact EDA statistics for the report ----
function stats(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  const n = sorted.length;
  const mean = sorted.reduce((a, b) => a + b, 0) / n;
  const variance = sorted.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1);
  const std = Math.sqrt(variance);
  const min = sorted[0];
  const max = sorted[n - 1];
  const q = (p) => {
    const pos = (n - 1) * p;
    const base = Math.floor(pos);
    const rest = pos - base;
    return sorted[base + 1] !== undefined
      ? sorted[base] + rest * (sorted[base + 1] - sorted[base])
      : sorted[base];
  };
  const q1 = q(0.25);
  const median = q(0.5);
  const q3 = q(0.75);
  const iqr = q3 - q1;

  // Mode
  const freq = {};
  for (const x of sorted) freq[x] = (freq[x] || 0) + 1;
  let mode = sorted[0], maxF = 0;
  for (const [k, v] of Object.entries(freq)) {
    if (v > maxF) { maxF = v; mode = Number(k); }
  }

  // Skewness & Excess Kurtosis (sample)
  const m3 = sorted.reduce((a, b) => a + ((b - mean) / std) ** 3, 0) / n;
  const m4 = sorted.reduce((a, b) => a + ((b - mean) / std) ** 4, 0) / n;
  const skew = m3;
  const kurt = m4 - 3;

  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;
  const iqrOutliers = sorted.filter((x) => x < lowerBound || x > upperBound);
  const zOutliers = sorted.filter((x) => Math.abs((x - mean) / std) > 3);

  return {
    n, mean, median, mode, std, variance, min, q1, q3, max, iqr,
    skew, kurt, lowerBound, upperBound,
    iqrOutlierCount: iqrOutliers.length,
    zOutlierCount: zOutliers.length,
  };
}

console.log(`Total rows (raw): ${rows.length}, Columns: ${headers.length}`);

// Missing values
console.log('\n--- Missing Values (Raw) ---');
for (const h of headers) {
  const miss = rows.filter((r) => r[h] === '').length;
  if (miss > 0) {
    console.log(`${h}: ${miss} (${((miss / rows.length) * 100).toFixed(2)}%)`);
  }
}

// Duplicates
const seen = new Set();
let dupCount = 0;
const cleanRows = [];
for (const r of rows) {
  const key = JSON.stringify(r);
  if (seen.has(key)) {
    dupCount++;
  } else {
    seen.add(key);
    cleanRows.push(r);
  }
}
console.log(`\nDuplicate rows: ${dupCount}, Rows after dedup: ${cleanRows.length}`);

// Numeric stats after dedup & removing invalid age (<15 or >100)
const numCols = ['age', 'years_at_company', 'monthly_income', 'overtime_hours', 'job_satisfaction'];
console.log('\n--- Numeric Stats (After Dedup, Valid Range) ---');
for (const col of numCols) {
  let vals = cleanRows.map((r) => r[col]).filter((v) => v !== '').map(Number);
  if (col === 'age') vals = vals.filter((v) => v >= 15 && v <= 100);
  const s = stats(vals);
  console.log(
    `${col}: n=${s.n}, mean=${s.mean.toFixed(2)}, median=${s.median.toFixed(2)}, mode=${s.mode}, std=${s.std.toFixed(2)}, var=${s.variance.toFixed(2)}, min=${s.min}, Q1=${s.q1.toFixed(2)}, Q3=${s.q3.toFixed(2)}, max=${s.max}, skew=${s.skew.toFixed(3)}, kurt=${s.kurt.toFixed(3)}, IQR_outliers=${s.iqrOutlierCount}, Z_outliers=${s.zOutlierCount}`
  );
}

// Log transform skewness for monthly_income & overtime_hours
const incVals = cleanRows.map((r) => r.monthly_income).filter((v) => v !== '').map(Number);
const logInc = incVals.map((v) => Math.log1p(v));
const otVals = cleanRows.map((r) => r.overtime_hours).filter((v) => v !== '').map(Number);
const logOt = otVals.map((v) => Math.log1p(v));
console.log(`\nLog1p Skewness: monthly_income=${stats(logInc).skew.toFixed(3)}, overtime_hours=${stats(logOt).skew.toFixed(3)}`);

// Categorical distributions (raw vs cleaned)
console.log('\n--- Categorical Counts (After Dedup) ---');
for (const col of ['gender', 'city', 'department', 'education_level', 'attrition']) {
  const counts = {};
  for (const r of cleanRows) counts[r[col]] = (counts[r[col]] || 0) + 1;
  console.log(`${col}:`, counts);
}

// Attrition rate by department & overtime
console.log('\n--- Attrition by Department ---');
for (const d of departments) {
  const sub = cleanRows.filter((r) => r.department === d);
  const yes = sub.filter((r) => r.attrition === 'Yes').length;
  console.log(`${d}: ${yes}/${sub.length} (${((yes / sub.length) * 100).toFixed(1)}%)`);
}

// Pearson correlation with attrition (Yes=1, No=0)
function pearson(x, y) {
  const n = x.length;
  const mx = x.reduce((a, b) => a + b, 0) / n;
  const my = y.reduce((a, b) => a + b, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    num += (x[i] - mx) * (y[i] - my);
    dx += (x[i] - mx) ** 2;
    dy += (y[i] - my) ** 2;
  }
  return num / Math.sqrt(dx * dy);
}

console.log('\n--- Pearson Correlation with Attrition (1=Yes, 0=No) ---');
for (const col of numCols) {
  const pairs = cleanRows
    .filter((r) => r[col] !== '' && !(col === 'age' && (Number(r[col]) < 15 || Number(r[col]) > 100)))
    .map((r) => [Number(r[col]), r.attrition === 'Yes' ? 1 : 0]);
  const rVal = pearson(pairs.map((p) => p[0]), pairs.map((p) => p[1]));
  console.log(`${col} vs attrition: r = ${rVal.toFixed(3)}`);
}
