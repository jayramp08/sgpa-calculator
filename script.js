"use strict";

/*
 * Academic Compass — FY Semester 1 configuration.
 * Subject names, codes, types and credits are fixed in this file.
 * All student data stays in memory only; no localStorage, cookies or API calls.
 */

const academicConfig = Object.freeze({
  semester: 1,
  totalCredits: 20,
  branches: ["CSE(AI)", "CSE(AI&ML)"],
  passing: { theory: 40, practical: 10 },
  grading: [
    { min: 90, grade: "O", point: 10 },
    { min: 80, grade: "A+", point: 9 },
    { min: 70, grade: "A", point: 8 },
    { min: 60, grade: "B+", point: 7 },
    { min: 50, grade: "B", point: 6 },
    { min: 40, grade: "C", point: 5 },
    { min: 0, grade: "F", point: 0 }
  ],
  subjects: [
    { code: "23UESP1207", name: "Basics of Web Technology", type: "Practical", credits: 1, maxMarks: 25, passingMarks: 10 },
    { code: "23UHSP1203", name: "Digital Fabrication", type: "Practical", credits: 2, maxMarks: 50, passingMarks: 20 },
    { code: "23UBSL1204", name: "Engineering Physics", type: "Theory", credits: 3 },
    { code: "23UBSP1204", name: "Engineering Physics", type: "Practical", credits: 1, maxMarks: 25, passingMarks: 10 },
    { code: "23USCL1202", name: "English for Engineers", type: "Theory", credits: 2 },
    { code: "23UESL1206", name: "Foundation of Data Analytics", type: "Theory", credits: 3 },
    { code: "23UESP1206", name: "Foundation of Data Analytics", type: "Practical", credits: 1, maxMarks: 25, passingMarks: 10 },
    { code: "23UHSL1202", name: "Indian Knowledge System", type: "Theory", credits: 2 },
    { code: "23UCCP1202", name: "Liberal Learning-II", type: "Practical", credits: 2, maxMarks: 50, passingMarks: 20 },
    { code: "23UBSL1101", name: "Matrices and Differential Calculus", type: "Theory", credits: 3 }
  ]
});

const state = {
  filter: "all",
  marks: Object.fromEntries(academicConfig.subjects.map(s => [s.code, {
    tae1: "", tae2: "", cae1: "", cae2: "", ese: "", practical: ""
  }]))
};

const $ = (id) => document.getElementById(id);
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));
const numeric = (value) => value === "" || value === null ? null : Number(value);
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

function gradeForPercentage(percent) {
  const safe = clamp(percent, 0, 100);
  return academicConfig.grading.find(rule => safe >= rule.min);
}

function inputField(code, key, label, max, placeholder = "—") {
  const value = state.marks[code][key];
  return `<div class="mark-field">
    <label for="${code}-${key}">${label} / ${max}</label>
    <input class="mark-input" id="${code}-${key}" data-code="${code}" data-key="${key}"
      type="number" inputmode="decimal" min="0" max="${max}" step="0.5"
      placeholder="${placeholder}" value="${esc(value)}" aria-label="${label}, maximum ${max}" />
  </div>`;
}

function renderSubjects() {
  const list = $("subjectList");
  const visible = academicConfig.subjects.filter(s => state.filter === "all" || s.type === state.filter);
  list.innerHTML = visible.map(subject => {
    const practical = subject.type === "Practical";
    const m = state.marks[subject.code];
    const calc = calculateSubject(subject, false);
    const entered = practical ? m.practical !== "" :
      [m.tae1,m.tae2,m.cae1,m.cae2].every(v => v !== "");
    const calcText = practical
      ? `Direct marks: <strong>${m.practical === "" ? "—" : `${m.practical}/${subject.maxMarks}`}</strong>`
      : `Internal: <strong>${calc.internal === null ? "—" : `${fmt(calc.internal)}/40`}</strong> <span>·</span> Avg. CAE: <strong>${calc.avgCae === null ? "—" : `${fmt(calc.avgCae)}/20`}</strong>`;
    return `<article class="subject-card" data-type="${subject.type}">
      <div class="subject-top">
        <div><div class="subject-title">${esc(subject.name)}</div><div class="subject-code">${esc(subject.code)}</div>
          <div class="subject-meta"><span class="meta-chip ${practical ? "practical" : ""}">${subject.type}</span><span class="meta-chip">${subject.credits} ${subject.credits === 1 ? "Credit" : "Credits"}</span></div>
        </div><span class="subject-lock">🔒 Fixed</span>
      </div>
      <div class="mark-grid">
        ${practical ? inputField(subject.code, "practical", "Practical", subject.maxMarks) :
          inputField(subject.code,"tae1","TAE-1",10)+inputField(subject.code,"tae2","TAE-2",10)+inputField(subject.code,"cae1","CAE-1",20)+inputField(subject.code,"cae2","CAE-2",20)+inputField(subject.code,"ese","Expected ESE",60)}
      </div>
      <div class="subject-calculation"><span>${calcText}</span><span>${entered ? "● Entered" : "○ Pending"}</span></div>
    </article>`;
  }).join("");
  list.querySelectorAll("input[data-code]").forEach(input => {
    input.addEventListener("input", onMarkInput);
    input.addEventListener("change", onMarkChange);
  });
  updateAll();
}

function fmt(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/,"").replace(/\.$/,"");
}

function validateMark(raw, max) {
  if (raw === "") return "";
  const value = Number(raw);
  if (!Number.isFinite(value)) return "";
  return String(clamp(value, 0, max));
}

function onMarkInput(event) {
  const input = event.currentTarget;
  const { code, key } = input.dataset;
  const subject = academicConfig.subjects.find(s => s.code === code);
  const max = key === "practical" ? subject.maxMarks : key.startsWith("tae") ? 10 : key === "ese" ? 60 : 20;
  if (input.value !== "" && Number(input.value) > max) input.value = max;
  if (input.value !== "" && Number(input.value) < 0) input.value = 0;
  state.marks[code][key] = input.value;
  updateAll();
}

function onMarkChange(event) {
  const input = event.currentTarget;
  const { code, key } = input.dataset;
  const subject = academicConfig.subjects.find(s => s.code === code);
  const max = key === "practical" ? subject.maxMarks : key.startsWith("tae") ? 10 : key === "ese" ? 60 : 20;
  const safe = validateMark(input.value, max);
  input.value = safe;
  state.marks[code][key] = safe;
  updateAll();
}

function calculateSubject(subject, requireESE = true) {
  const m = state.marks[subject.code];
  if (subject.type === "Practical") {
    const practical = numeric(m.practical);
    const complete = practical !== null;
    const maxMarks = subject.maxMarks;
    const percentage = complete ? practical / maxMarks * 100 : null;
    const grade = complete ? gradeForPercentage(percentage) : null;
    return {
      complete, internal: practical, avgCae: null, ese: null,
      total: practical, max: maxMarks, percentage, grade,
      passed: complete ? practical >= subject.passingMarks : null,
      requiredESE: null, credits: subject.credits
    };
  }
  const values = [numeric(m.tae1), numeric(m.tae2), numeric(m.cae1), numeric(m.cae2)];
  const internalInputsComplete = values.every(v => v !== null);
  const avgCae = values[2] !== null && values[3] !== null ? (values[2] + values[3]) / 2 : null;
  const internal = values[0] !== null && values[1] !== null && avgCae !== null
    ? values[0] + values[1] + avgCae : null;
  const ese = numeric(m.ese);
  const complete = internalInputsComplete && (!requireESE || ese !== null);
  const total = internal !== null && ese !== null ? internal + ese : null;
  const percentage = total !== null ? total : null;
  const grade = percentage !== null ? gradeForPercentage(percentage) : null;
  const requiredESE = internal === null ? null : Math.max(0, academicConfig.passing.theory - internal);
  return {
    complete, internal, avgCae, ese, total, max: 100, percentage, grade,
    passed: total !== null ? total >= academicConfig.passing.theory : null,
    requiredESE, credits: subject.credits
  };
}

function updateAll() {
  const analyses = academicConfig.subjects.map(subject => ({ subject, result: calculateSubject(subject) }));
  const completed = analyses.filter(x => x.result.complete).length;
  $("completionText").textContent = `${completed} of ${academicConfig.subjects.length} subjects completed`;
  $("completionBar").style.width = `${completed / academicConfig.subjects.length * 100}%`;

  const passed = analyses.filter(x => x.result.passed === true).length;
  const failed = analyses.filter(x => x.result.passed === false).length;
  const pending = analyses.length - completed;
  const risk = failed + pending;
  $("passedValue").textContent = `${passed} / 10`;
  $("riskValue").textContent = String(risk);

  // SGPA is shown only when all 10 subject outcomes have been entered.
  // Practical marks are normalized to a percentage for grade-band lookup.
  if (completed === analyses.length) {
    const weighted = analyses.reduce((sum, x) => sum + x.subject.credits * x.result.grade.point, 0);
    const sgpa = weighted / academicConfig.totalCredits;
    $("sgpaValue").textContent = sgpa.toFixed(2);
    $("sgpaStatus").textContent = failed ? `${failed} subject(s) currently below passing marks` : "All subjects currently meet passing marks";
  } else {
    $("sgpaValue").textContent = "—";
    $("sgpaStatus").textContent = `${pending} subject(s) need marks to calculate SGPA`;
  }

  $("resultRows").innerHTML = analyses.map(({subject, result}) => {
    const internalText = result.internal === null ? "—" :
      subject.type === "Practical" ? `${fmt(result.internal)}/${subject.maxMarks}` : `${fmt(result.internal)}/40`;
    const eseText = subject.type === "Practical" ? "N/A" : result.ese === null ? "—" : `${fmt(result.ese)}/60`;
    const totalText = result.total === null ? "—" : `${fmt(result.total)}/${result.max}`;
    const gradeText = result.grade ? result.grade.grade : "—";
    const status = result.passed === true ? '<span class="status-pill status-pass">PASS</span>' :
      result.passed === false ? '<span class="status-pill status-fail">FAIL</span>' :
      '<span class="status-pill status-pending">PENDING</span>';
    const req = subject.type === "Theory" && result.requiredESE !== null
      ? `<small class="required-note">Required ESE: ${fmt(result.requiredESE)}/60</small>` : "";
    return `<tr><td>${esc(subject.name)}<br><small>${esc(subject.code)} · ${subject.credits} cr</small></td>
      <td>${internalText}</td><td>${eseText}${req}</td><td>${totalText}</td>
      <td>${result.grade ? `<span class="grade-pill">${gradeText} · ${result.grade.point}</span>` : "—"}</td><td>${status}</td></tr>`;
  }).join("");
}

function getStudentDetails() {
  return {
    name: $("studentName").value.trim(),
    roll: $("rollNumber").value.trim(),
    branch: $("branch").value,
    division: $("division").value.trim(),
    batch: $("batch").value.trim(),
    year: $("academicYear").value.trim()
  };
}

function generateReportHTML() {
  const student = getStudentDetails();
  const analyses = academicConfig.subjects.map(subject => ({ subject, result: calculateSubject(subject) }));
  const completed = analyses.filter(x => x.result.complete).length;
  const passed = analyses.filter(x => x.result.passed === true).length;
  const failed = analyses.filter(x => x.result.passed === false).length;
  const allComplete = completed === 10;
  const sgpa = allComplete
    ? (analyses.reduce((sum, x) => sum + x.subject.credits * x.result.grade.point, 0) / academicConfig.totalCredits).toFixed(2)
    : "Incomplete";
  const rows = analyses.map(({subject, result}) => {
    const internal = result.internal === null ? "—" : subject.type === "Practical"
      ? `${fmt(result.internal)}/25` : `${fmt(result.internal)}/40`;
    const ese = subject.type === "Practical" ? "N/A" : result.ese === null ? "—" : `${fmt(result.ese)}/60`;
    const total = result.total === null ? "—" : `${fmt(result.total)}/${result.max}`;
    const grade = result.grade ? `${result.grade.grade} (${result.grade.point})` : "—";
    const status = result.passed === true ? "PASS" : result.passed === false ? "FAIL" : "PENDING";
    const required = subject.type === "Theory" && result.requiredESE !== null ? `${fmt(result.requiredESE)}/60` : "N/A";
    return `<tr><td>${esc(subject.name)}<br><small>${esc(subject.code)}</small></td><td>${subject.type}</td><td>${subject.credits}</td><td>${internal}</td><td>${ese}</td><td>${required}</td><td>${total}</td><td>${grade}</td><td>${status}</td></tr>`;
  }).join("");
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Academic Estimate Report</title>
  <style>
  body{font:12px Arial,sans-serif;color:#24213a;margin:28px}h1{font-size:23px;margin:0 0 5px}h2{font-size:15px;margin:22px 0 9px}
  .sub{color:#777;font-size:11px}.warning{padding:12px;border:1px solid #d9ad60;background:#fff8e9;margin:18px 0;line-height:1.5}
  .info{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:18px 0}.info div{padding:10px;background:#f5f3fb;border-radius:7px}
  .info b{display:block;color:#777;font-size:9px;margin-bottom:4px}.stats{display:flex;gap:10px;margin:14px 0}.stats div{padding:12px;background:#f4f2fa;border-radius:7px;flex:1}.stats b{display:block;font-size:20px;margin-top:5px}
  table{width:100%;border-collapse:collapse;font-size:9px}th,td{border:1px solid #e5e2ed;padding:7px 5px;text-align:left}th{background:#f1eff8}small{color:#777}
  .foot{margin-top:20px;color:#777;font-size:9px;line-height:1.5}@media print{body{margin:12mm}}
  </style></head><body>
  <h1>Academic Performance Estimate</h1><div class="sub">FY Engineering · Semester 1 · ${esc(student.branch)} · Generated ${new Date().toLocaleString()}</div>
  <div class="warning"><b>IMPORTANT DISCLAIMER</b><br>This is an unofficial estimation tool. Assessment and grading rules have not been confirmed by the college or university. Results may differ from official results. Do not rely on this report as an official marksheet or guarantee of passing.</div>
  <h2>Student information</h2><div class="info">
  <div><b>STUDENT NAME</b>${esc(student.name || "Not provided")}</div><div><b>ROLL NUMBER</b>${esc(student.roll || "Not provided")}</div><div><b>BRANCH</b>${esc(student.branch)}</div>
  <div><b>DIVISION</b>${esc(student.division || "—")}</div><div><b>BATCH</b>${esc(student.batch || "—")}</div><div><b>ACADEMIC YEAR</b>${esc(student.year || "—")}</div></div>
  <div class="stats"><div>Expected SGPA<b>${sgpa}</b></div><div>Passed<b>${passed} / 10</b></div><div>Failed<b>${failed}</b></div><div>Completed<b>${completed} / 10</b></div></div>
  <h2>Subject-wise analysis</h2><table><thead><tr><th>Subject / Code</th><th>Type</th><th>Cr.</th><th>Internal</th><th>ESE</th><th>Required ESE</th><th>Total</th><th>Grade</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
  <h2>Calculation rules used</h2><p>Theory: Average CAE = (CAE-1 + CAE-2) ÷ 2; Internal = TAE-1 + TAE-2 + Average CAE; Total = Internal + ESE. Passing threshold = 40/100.</p>
  <p>Practical: direct marks use subject-specific maxima. Passing is 10/25 for 25-mark subjects and 20/50 for 50-mark subjects (20/50 assumes the same 40% passing proportion and needs confirmation). Practical marks are converted to a percentage for grade-band lookup.</p>
  <p>Grade points: O=10, A+=9, A=8, B+=7, B=6, C=5, Fail=0. Failed subjects retain their credits and contribute zero grade points. SGPA = sum(Credits × Grade Points) ÷ 20.</p>
  <div class="foot">Grade-point mapping and academic rules are user-supplied and provisional, not officially verified. ${allComplete ? "All subject marks have been entered." : `Report is incomplete: ${10-completed} subject(s) still require marks. SGPA is not calculated until all subjects are complete.`}<br>All calculations are performed locally in the browser. Student information is not uploaded or saved by this application.</div>
  </body></html>`;
}

function downloadReport() {
  const student = getStudentDetails();
  if (!student.name || !student.roll) {
    showToast("Please enter student name and roll number first.");
    $("studentName").focus();
    return;
  }
  const report = generateReportHTML();
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    showToast("Pop-up blocked. Allow pop-ups to print or save the PDF.");
    return;
  }
  printWindow.document.open();
  printWindow.document.write(report);
  printWindow.document.close();
  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
  };
  showToast("Report opened. Choose “Save as PDF” in the print dialog.");
}

let toastTimer;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function resetAnalysis() {
  if (!confirm("Clear all student details and entered marks? This cannot be undone.")) return;
  ["studentName","rollNumber","division","batch","academicYear"].forEach(id => $(id).value = "");
  $("branch").value = "CSE(AI)";
  academicConfig.subjects.forEach(s => {
    Object.keys(state.marks[s.code]).forEach(key => state.marks[s.code][key] = "");
  });
  renderSubjects();
  showToast("Analysis has been reset.");
}

document.querySelectorAll(".filter-tab").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-tab").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    state.filter = button.dataset.filter;
    renderSubjects();
  });
});
$("downloadBtn").addEventListener("click", downloadReport);
$("resetBtn").addEventListener("click", resetAnalysis);

renderSubjects();
