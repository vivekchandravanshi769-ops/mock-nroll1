const qs = (sel, root = document) => root.querySelector(sel);

const emailEl = qs("#email");
const passwordEl = qs("#password");
const rememberEl = qs("#remember");
const formEl = qs("#loginForm");
const submitBtn = qs("#submitBtn");
const emailErrorEl = qs("#emailError");
const passwordErrorEl = qs("#passwordError");
const togglePasswordBtn = qs("#togglePassword");
const themeToggleBtn = qs("#themeToggle");
const themeLabelEl = qs("#themeLabel");
const toastEl = qs("#toast");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeLabelEl.textContent = theme === "light" ? "Light" : "Dark";
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // ignore
  }
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore
  }
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("is-on");
  window.clearTimeout(showToast._t);
  showToast._t = window.setTimeout(() => toastEl.classList.remove("is-on"), 2600);
}

function setFieldState(fieldEl, ok, messageEl, message) {
  fieldEl.classList.remove("is-valid", "is-invalid");
  if (ok === true) {
    fieldEl.classList.add("is-valid");
    messageEl.textContent = "";
    return;
  }
  if (ok === false) {
    fieldEl.classList.add("is-invalid");
    messageEl.textContent = message || "";
  }
}

function validateEmail(value) {
  const v = value.trim();
  if (!v) return { ok: false, msg: "Email is required." };
  if (!EMAIL_RE.test(v)) return { ok: false, msg: "Enter a valid email address." };
  return { ok: true, msg: "" };
}

function validatePassword(value) {
  if (!value) return { ok: false, msg: "Password is required." };
  if (!PASSWORD_RE.test(value))
    return { ok: false, msg: "Use 8+ chars with at least 1 letter and 1 number." };
  return { ok: true, msg: "" };
}

function validateAll() {
  const emailField = emailEl.closest(".field");
  const passField = passwordEl.closest(".field");

  const e = validateEmail(emailEl.value);
  const p = validatePassword(passwordEl.value);

  setFieldState(emailField, e.ok, emailErrorEl, e.msg);
  setFieldState(passField, p.ok, passwordErrorEl, p.msg);

  const ok = e.ok && p.ok;
  submitBtn.disabled = !ok;
  submitBtn.setAttribute("aria-disabled", String(!ok));
  return ok;
}

function attachLiveValidation() {
  const revalidate = () => validateAll();
  emailEl.addEventListener("input", revalidate, { passive: true });
  passwordEl.addEventListener("input", revalidate, { passive: true });
  emailEl.addEventListener("blur", revalidate, { passive: true });
  passwordEl.addEventListener("blur", revalidate, { passive: true });
}

function setupPasswordToggle() {
  togglePasswordBtn.addEventListener("click", () => {
    const isPassword = passwordEl.type === "password";
    passwordEl.type = isPassword ? "text" : "password";
    togglePasswordBtn.setAttribute("aria-pressed", String(isPassword));
    togglePasswordBtn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
    qs(".iconBtn__icon", togglePasswordBtn).textContent = isPassword ? "🙈" : "👁";
    passwordEl.focus({ preventScroll: true });
  });
}

function setupThemeToggle() {
  setTheme(getInitialTheme());
  themeToggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    setTheme(current === "light" ? "dark" : "light");
  });
}

function setupButtonRipple() {
  const buttons = document.querySelectorAll("button");
  buttons.forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      if (btn.disabled) return;
      const rect = btn.getBoundingClientRect();
      const r = document.createElement("span");
      r.style.position = "absolute";
      r.style.left = `${e.clientX - rect.left}px`;
      r.style.top = `${e.clientY - rect.top}px`;
      r.style.width = "12px";
      r.style.height = "12px";
      r.style.borderRadius = "999px";
      r.style.transform = "translate(-50%, -50%)";
      r.style.background = "rgba(255,255,255,0.35)";
      r.style.pointerEvents = "none";
      r.style.filter = "blur(0.2px)";
      r.style.opacity = "0.9";
      r.style.transition = "transform 520ms cubic-bezier(.2,.8,.2,1), opacity 520ms";
      r.style.zIndex = "0";

      const prevPos = btn.style.position;
      if (!prevPos || prevPos === "static") btn.style.position = "relative";
      btn.appendChild(r);

      requestAnimationFrame(() => {
        const size = Math.max(rect.width, rect.height) * 1.6;
        r.style.transform = `translate(-50%, -50%) scale(${size / 12})`;
        r.style.opacity = "0";
      });

      window.setTimeout(() => r.remove(), 560);
    });
  });
}

function setupForm() {
  submitBtn.disabled = true;
  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateAll()) return;

    const email = emailEl.value.trim();
    const remember = rememberEl.checked;

    const label = submitBtn.querySelector(".cta__text");
    submitBtn.disabled = true;
    submitBtn.dataset.loading = "1";
    label.textContent = "Signing in…";

    window.setTimeout(() => {
      submitBtn.dataset.loading = "0";
      label.textContent = "Sign in";
      showToast(`Signed in as ${email}${remember ? " (remembered)" : ""}.`);
      submitBtn.disabled = false;
    }, 900);
  });
}

setupThemeToggle();
setupPasswordToggle();
attachLiveValidation();
setupButtonRipple();
setupForm();
validateAll();

