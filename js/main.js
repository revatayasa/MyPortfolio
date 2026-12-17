/* ─────────────────────────────────────────────
   main.js — interaksi halaman
   Dimuat SETELAH lang.js dan library EmailJS.
   ───────────────────────────────────────────── */

// Ambil teks terjemahan dari lang.js. Jika key belum ada, pakai teks cadangan.
function t(key, fallbackId, fallbackEn) {
  try {
    if (typeof translations !== "undefined" && typeof currentLang !== "undefined") {
      const value = translations[currentLang] && translations[currentLang][key];
      if (value) return value;
    }
  } catch (e) { /* abaikan */ }
  return document.documentElement.lang === "en" ? fallbackEn : fallbackId;
}


// ── Tombol bahasa (toggleLang berasal dari lang.js) ──────────
const langToggle = document.getElementById("lang-toggle");
if (langToggle && typeof toggleLang === "function") {
  langToggle.addEventListener("click", toggleLang);
}


// ── Menu hamburger (mobile) ──────────────────────────────────
const header    = document.getElementById("site-header");
const navToggle = document.getElementById("nav-toggle");
const navMenu   = document.getElementById("nav-menu");

function setMenu(open) {
  header.classList.toggle("nav-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
}

navToggle.addEventListener("click", () => {
  setMenu(!header.classList.contains("nav-open"));
});

navMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});


// ── Animasi muncul saat di-scroll ────────────────────────────
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));


// ── Menu aktif saat scroll ───────────────────────────────────
const navLinks = document.querySelectorAll(".nav-links a");
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + id);
      });
    });
  },
  { threshold: 0.4 }
);
document.querySelectorAll("main section[id]").forEach((sec) => navObserver.observe(sec));

// ── Hero backdrop moves with page scroll ─────────────────────
const hero = document.querySelector(".hero");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (hero && !reduceMotion.matches) {
  let heroScrollFrame = 0;

  function updateHeroBackdrop() {
    heroScrollFrame = 0;
    const progress = Math.min(window.scrollY / hero.offsetHeight, 1);
    const distance = Math.min(window.innerWidth * 0.16, 220);
    hero.style.setProperty("--hero-background-shift", `${-distance * progress}px`);
  }

  window.addEventListener("scroll", () => {
    if (!heroScrollFrame) heroScrollFrame = window.requestAnimationFrame(updateHeroBackdrop);
  }, { passive: true });

  updateHeroBackdrop();
}

// ── Efek mengetik di hero ────────────────────────────────────
// lang.js memanggil window._restartTyped(frasa) saat bahasa berganti.
let typedPhrases = ["Frontend Developer", "UI/UX Enthusiast", "Web Developer", "React & Node.js"];
let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typedTimer = null;
const typedEl = document.getElementById("typed-text");

function type() {
  const current = typedPhrases[phraseIndex];
  typedEl.textContent = isDeleting
    ? current.substring(0, charIndex - 1)
    : current.substring(0, charIndex + 1);
  isDeleting ? charIndex-- : charIndex++;

  let delay = isDeleting ? 60 : 100;
  if (!isDeleting && charIndex === current.length) {
    delay = 1800;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    phraseIndex = (phraseIndex + 1) % typedPhrases.length;
    delay = 300;
  }
  typedTimer = setTimeout(type, delay);
}

window._restartTyped = function (newPhrases) {
  clearTimeout(typedTimer);
  if (Array.isArray(newPhrases) && newPhrases.length) typedPhrases = newPhrases;
  phraseIndex = 0;
  charIndex = 0;
  isDeleting = false;
  typedEl.textContent = "";
  typedTimer = setTimeout(type, 400);
};

// Mulai dengan frasa bawaan. lang.js akan me-restart dengan frasa sesuai bahasa.
typedTimer = setTimeout(type, 800);


// ── Form kontak (EmailJS) — HANYA satu handler di sini ───────
emailjs.init("NphLQ7kHBfUfaqUfJ");

const form      = document.getElementById("contact-form");
const btnSend   = document.getElementById("btn-send");
const statusEl  = document.getElementById("form-status");
const formName  = document.getElementById("form-name");
const formEmail = document.getElementById("form-email");
const formMsg   = document.getElementById("form-message");
const fields    = [formName, formEmail, formMsg];

function setFieldError(field, isError) {
  field.setAttribute("aria-invalid", String(isError));
}

function showStatus(message, type) {
  statusEl.textContent = message;
  statusEl.dataset.state = type || "";
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const name    = formName.value.trim();
  const email   = formEmail.value.trim();
  const message = formMsg.value.trim();

  fields.forEach((f) => setFieldError(f, false));
  showStatus("", "");

  let valid = true;
  if (!name)                          { setFieldError(formName, true);  valid = false; }
  if (!email || !isValidEmail(email)) { setFieldError(formEmail, true); valid = false; }
  if (!message)                       { setFieldError(formMsg, true);   valid = false; }

  if (!valid) {
    showStatus(
      t("status-invalid", "Harap isi semua kolom dengan benar.", "Please fill in all fields correctly."),
      "error"
    );
    return;
  }

  btnSend.disabled = true;
  btnSend.textContent = t("btn-sending", "Mengirim...", "Sending...");

  emailjs
    .send("service_2h8cawi", "template_79h159m", {
      from_name:  name,
      from_email: email,
      message:    message,
      to_name:    "Revata",
      title:      "Portfolio Contact Form",
    })
    .then(() => {
      showStatus(
        t("status-sent", "Pesan berhasil dikirim. Terima kasih!", "Message sent. Thank you!"),
        "success"
      );
      form.reset();
    })
    .catch((err) => {
      console.error("EmailJS error:", err);
      showStatus(
        t("status-error", "Pesan gagal dikirim. Coba lagi nanti.", "Message could not be sent. Please try again later."),
        "error"
      );
    })
    .finally(() => {
      btnSend.disabled = false;
      btnSend.textContent = t("btn-send", "Kirim Pesan", "Send Message");
    });
});