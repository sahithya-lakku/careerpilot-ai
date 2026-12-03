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


// Razorpay checkout: all amounts and plan definitions are enforced by the Worker.
const paymentPlans = {
  pro_30: { name: "CareerPilot Pro — 30-day pass", amount: 19900 },
  pro_lifetime: { name: "CareerPilot Pro — Lifetime", amount: 49900 }
};
let selectedPaymentPlan = null;
const checkoutModal = $("checkout-modal");
const checkoutError = $("checkout-error");
function showCheckoutError(message) {
  checkoutError.textContent = message;
  checkoutError.classList.remove("hidden");
}
function closeCheckout() {
  checkoutModal.classList.add("hidden");
  checkoutError.classList.add("hidden");
}
document.querySelectorAll(".buy-plan").forEach(button => {
  button.addEventListener("click", () => {
    selectedPaymentPlan = button.dataset.plan;
    $("checkout-title").textContent = paymentPlans[selectedPaymentPlan].name;
    $("checkout-description").textContent = `Enter your email to receive your payment receipt and ${selectedPaymentPlan === "pro_30" ? "30 days of" : "lifetime"} Pro access.`;
    checkoutModal.classList.remove("hidden");
    $("checkout-email").focus();
  });
});
$("checkout-close").addEventListener("click", closeCheckout);
checkoutModal.addEventListener("click", e => { if (e.target === checkoutModal) closeCheckout(); });
$("checkout-pay").addEventListener("click", async () => {
  const email = $("checkout-email").value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showCheckoutError("Enter a valid email address.");
    return;
  }
  if (!selectedPaymentPlan || !paymentPlans[selectedPaymentPlan]) return;
  if (typeof Razorpay === "undefined") {
    showCheckoutError("Secure checkout could not load. Please refresh and try again.");
    return;
  }
  const payButton = $("checkout-pay");
  payButton.disabled = true;
  payButton.textContent = "Preparing secure checkout…";
  checkoutError.classList.add("hidden");
  try {
    const orderResponse = await fetch("/api/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: selectedPaymentPlan, email })
    });
    const orderData = await orderResponse.json();
    if (!orderResponse.ok) throw new Error(orderData.error || "Unable to create payment order.");
    const checkout = new Razorpay({
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: "CareerPilot AI",
      description: paymentPlans[selectedPaymentPlan].name,
      order_id: orderData.orderId,
      prefill: { email },
      notes: { product: "CareerPilot AI" },
      theme: { color: "#8067ee" },
      handler: async function (response) {
        try {
          const verifyResponse = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              plan: selectedPaymentPlan,
              email,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            })
          });
          const verified = await verifyResponse.json();
          if (!verifyResponse.ok || !verified.accessToken) throw new Error(verified.error || "Payment verification failed.");
          localStorage.setItem("careerpilot_pro_token", verified.accessToken);
          localStorage.setItem("careerpilot_pro_email", email);
          closeCheckout();
          showPaymentToast(`Payment verified. ${verified.plan === "pro_lifetime" ? "Lifetime" : "30-day"} Pro access is active in this browser.`);
          updateProStatus();
        } catch (error) {
          showCheckoutError(error.message || "We could not verify the payment. Contact support with your Razorpay payment ID.");
          checkoutModal.classList.remove("hidden");
        } finally {
          payButton.disabled = false;
          payButton.innerHTML = 'Continue to Razorpay <span>→</span>';
        }
      },
      modal: {
        ondismiss: () => {
          payButton.disabled = false;
          payButton.innerHTML = 'Continue to Razorpay <span>→</span>';
        }
      }
    });
    checkout.on("payment.failed", event => {
      showCheckoutError(event.error?.description || "Payment was not completed. You have not been charged successfully.");
      payButton.disabled = false;
      payButton.innerHTML = 'Continue to Razorpay <span>→</span>';
    });
    checkout.open();
  } catch (error) {
    showCheckoutError(error.message || "Something went wrong. Please try again.");
    payButton.disabled = false;
    payButton.innerHTML = 'Continue to Razorpay <span>→</span>';
  }
});
function showPaymentToast(message) {
  const toast = $("checkout-toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
}
async function updateProStatus() {
  const token = localStorage.getItem("careerpilot_pro_token");
  if (!token) return;
  try {
    const response = await fetch("/api/payments/access", { headers: { Authorization: `Bearer ${token}` } });
    const data = await response.json();
    if (!response.ok || !data.active) {
      localStorage.removeItem("careerpilot_pro_token");
      localStorage.removeItem("careerpilot_pro_email");
      return;
    }
    document.querySelectorAll(".free-pill").forEach(el => {
      if (el.closest(".plan-card")) return;
    });
    showPaymentToast(data.plan === "pro_lifetime" ? "CareerPilot Pro lifetime access is active." : "CareerPilot Pro access is active.");
  } catch (_) { /* Keep the page usable if access status cannot be checked. */ }
}
updateProStatus();
