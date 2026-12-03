const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

const tabs = document.querySelectorAll("[data-tab]");
function activateTab(name) {
  tabs.forEach(t => t.classList.toggle("active", t.dataset.tab === name));
  document.querySelectorAll(".tool-panel").forEach(p => p.classList.toggle("active", p.id === `panel-${name}`));
}
tabs.forEach(t => t.addEventListener("click", () => activateTab(t.dataset.tab)));
document.querySelectorAll("[data-tab-link]").forEach(a => a.addEventListener("click", () => activateTab(a.dataset.tabLink)));

const resumeIds = ["name","role","email","phone","location","link","summary","experience","education","skills","projects","certifications","template","pagesize"];
function readResume() {
  return Object.fromEntries(resumeIds.map(k => {
    const el = $(`r-${k}`);
    return [k, el ? el.value.trim() : ""];
  }));
}
function setResume(data) {
  resumeIds.forEach(k => { const el = $(`r-${k}`); if (el && data[k] !== undefined) el.value = data[k]; });
}
function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function renderSection(title, value) {
  if (!value) return "";
  return `<section class="cv-section"><h4>${title}</h4><div>${escapeHtml(value)}</div></section>`;
}
function renderResume(data) {
  const contact = [data.email,data.phone,data.location,data.link].filter(Boolean).map(escapeHtml).join(" · ");
  const template = data.template || "classic";
  $("resume-preview").innerHTML = `<article class="cv-paper cv-${template}">
    <header class="cv-header"><h2>${escapeHtml(data.name)}</h2><div class="cv-role">${escapeHtml(data.role)}</div><div class="cv-contact">${contact}</div></header>
    ${renderSection("Professional Summary",data.summary)}
    ${renderSection("Work Experience",data.experience)}
    ${renderSection("Education",data.education)}
    ${renderSection("Skills",data.skills)}
    ${renderSection("Projects",data.projects)}
    ${renderSection("Certifications & Achievements",data.certifications)}
    <div class="cv-foot">Prepared with CareerPilot AI</div>
  </article>`;
  $("resume-preview").classList.remove("hidden");
  $("resume-preview").scrollIntoView({behavior:"smooth",block:"start"});
}
$("resume-form").addEventListener("submit", e => {
  e.preventDefault();
  const data = readResume();
  renderResume(data);
  localStorage.setItem("careerpilot-resume", JSON.stringify(data));
  $("resume-status").textContent = "Resume preview generated and draft saved on this device.";
});
$("save-resume").addEventListener("click", () => {
  localStorage.setItem("careerpilot-resume", JSON.stringify(readResume()));
  $("resume-status").textContent = "Draft saved in this browser.";
});
$("download-resume").addEventListener("click", () => {
  const data = readResume();
  if (!data.name) { $("resume-status").textContent = "Enter your name and generate a preview first."; return; }
  renderResume(data);
  window.print();
});
try {
  const saved = JSON.parse(localStorage.getItem("careerpilot-resume") || "null");
  if (saved) setResume(saved);
} catch (_) {}

const stopWords = new Set(("a an the and or but if then of to in on for with from by as is are was were be been being this that these those it its your you our we they their i me my at into about over under after before than also can will should may must have has had do does did not no role job work team ability skills experience knowledge strong excellent good preferred required responsibilities qualifications").split(" "));
function tokenize(text) {
  return [...new Set((text.toLowerCase().match(/[a-z][a-z0-9+#.-]{1,}/g) || []).filter(w => !stopWords.has(w) && w.length > 2))];
}
$("run-ats").addEventListener("click", () => {
  const resume = $("ats-resume").value.trim(), job = $("ats-job").value.trim();
  if (!resume || !job) { $("ats-result").classList.remove("hidden"); $("ats-result").textContent = "Please paste both your resume and the job description."; return; }
  const terms = tokenize(job);
  const resumeText = resume.toLowerCase();
  const matched = terms.filter(t => resumeText.includes(t));
  const missing = terms.filter(t => !resumeText.includes(t));
  const score = terms.length ? Math.round(matched.length / terms.length * 100) : 0;
  $("ats-result").innerHTML = `<div class="result-top"><div class="result-score">${score}%</div><div><h4>Keyword overlap estimate</h4><p>${matched.length} of ${terms.length} unique job-description keywords found in your resume text.</p></div></div>
    <h4 style="font-size:12px;margin:18px 0 8px">Found keywords</h4><div class="keyword-list">${matched.length ? matched.map(x=>`<span class="keyword">${escapeHtml(x)}</span>`).join("") : "<small>No matches found yet.</small>"}</div>
    <h4 style="font-size:12px;margin:18px 0 8px">Potentially missing keywords</h4><div class="keyword-list">${missing.slice(0,40).map(x=>`<span class="keyword missing">${escapeHtml(x)}</span>`).join("") || "<small>No missing terms in this basic comparison.</small>"}</div>`;
  $("ats-result").classList.remove("hidden");
});

const questions = [
  "Tell me about yourself.",
  "Why are you interested in this role?",
  "What is one strength you would bring to this team?",
  "Describe a challenge you faced and how you handled it.",
  "Tell me about a project you are proud of.",
  "How do you prioritise when you have multiple deadlines?",
  "What would you like to learn in your next role?",
  "Do you have any questions for the interviewer?"
];
let qIndex = 0;
const answerKey = "careerpilot-interview-answers";
let answers = {};
try { answers = JSON.parse(localStorage.getItem(answerKey) || "{}"); } catch (_) {}
function showQuestion() {
  $("question-count").textContent = `QUESTION ${qIndex+1} OF ${questions.length}`;
  $("question-text").textContent = questions[qIndex];
  $("interview-answer").value = answers[qIndex] || "";
  $("answer-feedback").classList.add("hidden");
}
$("interview-answer").addEventListener("input", () => {
  answers[qIndex] = $("interview-answer").value;
  localStorage.setItem(answerKey, JSON.stringify(answers));
});
$("next-question").addEventListener("click", () => { qIndex = (qIndex+1) % questions.length; showQuestion(); });
$("prev-question").addEventListener("click", () => { qIndex = (qIndex-1+questions.length) % questions.length; showQuestion(); });
showQuestion();
