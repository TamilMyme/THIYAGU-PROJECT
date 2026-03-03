// =====================================================
// CareerAI - Frontend Interactions (Vanilla JS only)
// Shared logic for all pages (landing, auth, dashboard, recommendations)
// =====================================================

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page || "landing";

  initGlobal();
  initScrollReveal();

  if (page === "landing") initLandingPage();
  if (page === "login") initLoginPage();
  if (page === "register") initRegisterPage();
  if (page === "dashboard") initDashboardPage();
  if (page === "recommendations") initRecommendationsPage();
});

// -----------------------------------------------------
// Global UI: loader, theme, counters, nav, year
// -----------------------------------------------------

function initGlobal() {
  // Page loader
  window.addEventListener("load", () => {
    document.body.classList.add("page-loaded");
  });

  // Year in footer
  const yearSpan = document.getElementById("yearSpan");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // Theme toggle (works on all pages if button exists)
  const themeToggle = document.getElementById("themeToggle")
    || document.getElementById("dashThemeToggle")
    || document.getElementById("recThemeToggle");

  const THEME_KEY = "careerai-theme";

  function applyStoredTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "dark") {
      document.body.classList.add("dark-mode");
    } else if (stored === "light") {
      document.body.classList.remove("dark-mode");
    }
  }

  applyStoredTheme();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = document.body.classList.toggle("dark-mode");
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    });
  }

  // Mobile nav toggle (landing)
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      navToggle.classList.toggle("active");
      navMenu.classList.toggle("open");
    });

    // Close on nav link click (mobile)
    navMenu.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.classList.remove("active");
        navMenu.classList.remove("open");
      });
    });
  }
}

// Animated counters (used on multiple pages)
function initCounters(root = document) {
  const counters = root.querySelectorAll(".counter");
  counters.forEach((el) => {
    const target = parseInt(el.getAttribute("data-target") || "0", 10);
    if (!target || isNaN(target)) return;

    let current = 0;
    const duration = 1500;
    const startTime = performance.now();

    function update(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      current = Math.floor(progress * target);
      el.textContent = current.toLocaleString();
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target.toLocaleString();
      }
    }

    requestAnimationFrame(update);
  });
}

// Scroll reveal with IntersectionObserver
function initScrollReveal() {
  const revealEls = document.querySelectorAll("[data-animate]");
  if (!("IntersectionObserver" in window) || revealEls.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.classList.add("animate");
          observer.unobserve(el);
        }
      });
    },
    {
      rootMargin: "0px 0px -10% 0px",
      threshold: 0.15,
    }
  );

  revealEls.forEach((el) => {
    // optional delay
    const delay = el.getAttribute("data-animate-delay");
    if (delay) {
      el.style.transitionDelay = `${parseFloat(delay)}s`;
    }
    observer.observe(el);
  });
}

// -----------------------------------------------------
// Landing Page (index)
// -----------------------------------------------------

function initLandingPage() {
  // Smooth scroll to "How it works"
  const scrollBtn = document.getElementById("scrollToHow");
  if (scrollBtn) {
    scrollBtn.addEventListener("click", () => {
      const section = document.getElementById("how-it-works");
      if (section) {
        section.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  // Animate counters
  initCounters(document);

  // Activate testimonials slider
  initTestimonialsSlider();
}

function initTestimonialsSlider() {
  const slider = document.getElementById("testimonialsSlider");
  const prevBtn = document.getElementById("testimonialPrev");
  const nextBtn = document.getElementById("testimonialNext");
  const dotsContainer = document.getElementById("testimonialDots");
  if (!slider || !prevBtn || !nextBtn || !dotsContainer) return;

  const slides = Array.from(slider.querySelectorAll(".testimonial-slide"));
  let currentIndex = slides.findIndex((s) => s.classList.contains("active"));
  if (currentIndex < 0) currentIndex = 0;

  // Create dots
  slides.forEach((_, idx) => {
    const dot = document.createElement("span");
    dot.className = "dot" + (idx === currentIndex ? " active" : "");
    dot.dataset.index = String(idx);
    dotsContainer.appendChild(dot);
  });

  const dots = Array.from(dotsContainer.querySelectorAll(".dot"));

  function showSlide(index) {
    slides[currentIndex].classList.remove("active");
    dots[currentIndex].classList.remove("active");

    currentIndex = (index + slides.length) % slides.length;

    slides[currentIndex].classList.add("active");
    dots[currentIndex].classList.add("active");
  }

  prevBtn.addEventListener("click", () => showSlide(currentIndex - 1));
  nextBtn.addEventListener("click", () => showSlide(currentIndex + 1));

  dots.forEach((dot) =>
    dot.addEventListener("click", () => {
      const idx = parseInt(dot.dataset.index || "0", 10);
      showSlide(idx);
    })
  );

  // Auto-advance
  let autoTimer = setInterval(() => showSlide(currentIndex + 1), 6500);

  [prevBtn, nextBtn, slider].forEach((el) => {
    el.addEventListener("mouseenter", () => clearInterval(autoTimer));
    el.addEventListener("mouseleave", () => {
      autoTimer = setInterval(() => showSlide(currentIndex + 1), 6500);
    });
  });
}

// -----------------------------------------------------
// Login Page
// -----------------------------------------------------

function initLoginPage() {
  const form = document.getElementById("loginForm");
  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const togglePassword = document.getElementById("toggleLoginPassword");
  const submitBtn = document.getElementById("loginSubmit");

  // Show/hide password
  if (togglePassword && passwordInput) {
    togglePassword.addEventListener("click", () => {
      const isPassword = passwordInput.type === "password";
      passwordInput.type = isPassword ? "text" : "password";
      togglePassword.innerHTML = isPassword
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';
    });
  }

  if (!form || !emailInput || !passwordInput || !submitBtn) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    let valid = true;

    // Simple validation
    if (!emailInput.value.trim() || !emailInput.value.includes("@")) {
      showFieldError(emailInput, "Please enter a valid email address.");
      valid = false;
    } else {
      clearFieldError(emailInput);
    }

    if (!passwordInput.value.trim() || passwordInput.value.trim().length < 6) {
      showFieldError(passwordInput, "Password must be at least 6 characters.");
      valid = false;
    } else {
      clearFieldError(passwordInput);
    }

    if (!valid) return;

    // Simulated loading + redirect to dashboard
    setButtonLoading(submitBtn, true);
    setTimeout(() => {
      setButtonLoading(submitBtn, false);
      window.location.href = "dashboard.html";
    }, 1400);
  });
}

// -----------------------------------------------------
// Register Page
// -----------------------------------------------------

function initRegisterPage() {
  const form = document.getElementById("registerForm");
  const nameInput = document.getElementById("regName");
  const emailInput = document.getElementById("regEmail");
  const passInput = document.getElementById("regPassword");
  const confirmInput = document.getElementById("regConfirm");
  const submitBtn = document.getElementById("registerSubmit");
  const strengthWrapper = document.getElementById("passwordStrength");
  const strengthText = document.getElementById("strengthText");

  const toggleRegPassword = document.getElementById("toggleRegPassword");
  const toggleRegConfirm = document.getElementById("toggleRegConfirm");

  // Toggle visibility
  if (toggleRegPassword && passInput) {
    toggleRegPassword.addEventListener("click", () => {
      const isPassword = passInput.type === "password";
      passInput.type = isPassword ? "text" : "password";
      toggleRegPassword.innerHTML = isPassword
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';
    });
  }

  if (toggleRegConfirm && confirmInput) {
    toggleRegConfirm.addEventListener("click", () => {
      const isPassword = confirmInput.type === "password";
      confirmInput.type = isPassword ? "text" : "password";
      toggleRegConfirm.innerHTML = isPassword
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';
    });
  }

  // Password strength indicator
  if (passInput && strengthWrapper && strengthText) {
    passInput.addEventListener("input", () => {
      const value = passInput.value;
      const { level, label } = computePasswordStrength(value);
      strengthWrapper.dataset.level = level.toString();
      strengthText.textContent = label;
    });
  }

  if (!form || !nameInput || !emailInput || !passInput || !confirmInput || !submitBtn) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;

    if (!nameInput.value.trim()) {
      showFieldError(nameInput, "Please enter your full name.");
      valid = false;
    } else {
      clearFieldError(nameInput);
    }

    if (!emailInput.value.trim() || !emailInput.value.includes("@")) {
      showFieldError(emailInput, "Please enter a valid email address.");
      valid = false;
    } else {
      clearFieldError(emailInput);
    }

    if (passInput.value.length < 6) {
      showFieldError(passInput, "Password must be at least 6 characters.");
      valid = false;
    } else {
      clearFieldError(passInput);
    }

    if (confirmInput.value !== passInput.value || !confirmInput.value.trim()) {
      showFieldError(confirmInput, "Passwords do not match.");
      valid = false;
    } else {
      clearFieldError(confirmInput);
    }

    if (!valid) return;

    setButtonLoading(submitBtn, true);
    setTimeout(() => {
      setButtonLoading(submitBtn, false);
      // After "registration" redirect to login
      window.location.href = "login.html";
    }, 1500);
  });
}

function computePasswordStrength(value) {
  let score = 0;
  if (value.length >= 6) score++;
  if (value.length >= 10) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[A-Z]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  let level = 1;
  let label = "Weak";

  if (score >= 4) {
    level = 3;
    label = "Strong";
  } else if (score >= 2) {
    level = 2;
    label = "Medium";
  }

  return { level, label };
}

// Utility: field error handling
function showFieldError(inputEl, message) {
  const id = inputEl.id;
  const errorEl = document.querySelector(`[data-error-for="${id}"]`);
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add("visible");
  }
  inputEl.classList.add("input-error");
}

function clearFieldError(inputEl) {
  const id = inputEl.id;
  const errorEl = document.querySelector(`[data-error-for="${id}"]`);
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.classList.remove("visible");
  }
  inputEl.classList.remove("input-error");
}

function setButtonLoading(btn, isLoading) {
  if (!btn) return;
  if (isLoading) {
    btn.classList.add("btn-loading");
    btn.disabled = true;
  } else {
    btn.classList.remove("btn-loading");
    btn.disabled = false;
  }
}

// -----------------------------------------------------
// Dashboard Page
// -----------------------------------------------------

function initDashboardPage() {
  // Sidebar collapse (desktop)
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const mobileSidebarToggle = document.getElementById("mobileSidebarToggle");
  const sidebarLogout = document.getElementById("sidebarLogout");
  const profileLogout = document.getElementById("profileLogout");
  const profileDropdown = document.getElementById("profileDropdown");

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener("click", () => {
      sidebar.classList.toggle("collapsed");
      // simple icon flip
      const icon = sidebarToggle.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-angles-left");
        icon.classList.toggle("fa-angles-right");
      }
    });
  }

  if (mobileSidebarToggle && sidebar) {
    mobileSidebarToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });
  }

  // Close sidebar on outside click (mobile)
  document.addEventListener("click", (e) => {
    if (!sidebar || !sidebar.classList.contains("open")) return;
    const withinSidebar = sidebar.contains(e.target);
    const trigger = mobileSidebarToggle && mobileSidebarToggle.contains(e.target);
    if (!withinSidebar && !trigger) {
      sidebar.classList.remove("open");
    }
  });

  // Profile dropdown
  if (profileDropdown) {
    const trigger = profileDropdown.querySelector(".profile-trigger");
    if (trigger) {
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        profileDropdown.classList.toggle("open");
      });
    }

    document.addEventListener("click", () => {
      profileDropdown.classList.remove("open");
    });
  }

  // Logout (demo) -> just go to landing
  function attachLogout(btn) {
    if (!btn) return;
    btn.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }

  attachLogout(sidebarLogout);
  attachLogout(profileLogout);

  // Animate dashboard counters & charts
  initCounters(document);
  animateDashboardCharts();
}

function animateDashboardCharts() {
  // Progress bars
  const progressFills = document.querySelectorAll(".progress-fill");
  progressFills.forEach((bar) => {
    const target = parseInt(bar.getAttribute("data-progress") || "0", 10);
    bar.style.transition = "transform 1.4s ease-out";
    bar.style.transform = "scaleX(0)";
    // start animation after a tick
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bar.style.transform = `scaleX(${target / 100})`;
      });
    });
  });

  // Mini weekly chart
  const miniBars = document.querySelectorAll(".mini-bar div");
  miniBars.forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    const h = parseInt(parent.getAttribute("data-height") || "0", 10);
    el.style.transition = "height 1.2s ease-out";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.height = `${h}%`;
      });
    });
  });
}

// -----------------------------------------------------
// Recommendations Page
// -----------------------------------------------------

function initRecommendationsPage() {
  const form = document.getElementById("recForm");
  const skillsInput = document.getElementById("skillsInput");
  const domainSelect = document.getElementById("domainSelect");
  const expSelect = document.getElementById("experienceSelect");
  const locSelect = document.getElementById("locationSelect");
  const resultsContainer = document.getElementById("recResults");
  const submitBtn = form ? form.querySelector("button[type='submit']") : null;

  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const mobileSidebarToggle = document.getElementById("mobileSidebarToggle");
  const sidebarLogout2 = document.getElementById("sidebarLogout2");

  // Sidebar toggles (reuse from dashboard style)
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener("click", () => {
      sidebar.classList.toggle("collapsed");
      const icon = sidebarToggle.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-angles-left");
        icon.classList.toggle("fa-angles-right");
      }
    });
  }

  if (mobileSidebarToggle && sidebar) {
    mobileSidebarToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });
  }

  document.addEventListener("click", (e) => {
    if (!sidebar || !sidebar.classList.contains("open")) return;
    const withinSidebar = sidebar.contains(e.target);
    const trigger = mobileSidebarToggle && mobileSidebarToggle.contains(e.target);
    if (!withinSidebar && !trigger) {
      sidebar.classList.remove("open");
    }
  });

  if (sidebarLogout2) {
    sidebarLogout2.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }

  // Modal references
  const modalOverlay = document.getElementById("recModal");
  const modalClose = document.getElementById("modalClose");
  const modalClose2 = document.getElementById("modalClose2");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const modalSkills = document.getElementById("modalSkills");
  const modalSteps = document.getElementById("modalSteps");

  function openModal(data) {
    if (!modalOverlay || !modalTitle || !modalSubtitle || !modalSkills || !modalSteps) return;
    modalTitle.textContent = data.title;
    modalSubtitle.textContent = data.subtitle;
    modalSkills.innerHTML = "";
    modalSteps.innerHTML = "";

    data.skills.forEach((skill) => {
      const li = document.createElement("li");
      li.className = "chip";
      li.textContent = skill;
      modalSkills.appendChild(li);
    });

    data.steps.forEach((step) => {
      const li = document.createElement("li");
      li.textContent = step;
      modalSteps.appendChild(li);
    });

    modalOverlay.classList.add("open");
  }

  function closeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove("open");
  }

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalClose2) modalClose2.addEventListener("click", closeModal);
  if (modalOverlay) {
    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  if (!form || !skillsInput || !resultsContainer) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    let valid = true;
    if (!skillsInput.value.trim()) {
      showFieldError(skillsInput, "Please enter at least a few skills.");
      valid = false;
    } else {
      clearFieldError(skillsInput);
    }
    if (!valid) return;

    setButtonLoading(submitBtn, true);

    // Simulate AI result generation
    setTimeout(() => {
      setButtonLoading(submitBtn, false);
      const skillsText = skillsInput.value.toLowerCase();
      const domain = domainSelect ? domainSelect.value : "";
      const exp = expSelect ? expSelect.value : "";
      const loc = locSelect ? locSelect.value : "";

      const recommendations = buildRecommendations(skillsText, domain, exp, loc);
      renderRecommendations(recommendations, resultsContainer, openModal);
    }, 1000);
  });
}

function buildRecommendations(skillsText, domain, exp, loc) {
  const recs = [];

  const commonSkills = skillsText.split(",").map((s) => s.trim()).filter(Boolean);

  function scoreFor(roleKeywords) {
    let score = 40;
    roleKeywords.forEach((kw) => {
      if (skillsText.includes(kw)) score += 10;
    });
    if (domain && roleKeywords.includes(domain)) score += 10;
    if (exp === "student") score += 5;
    if (loc === "remote") score += 5;
    return Math.min(score, 97);
  }

  // A few sample roles
  const roles = [
    {
      id: "ml-engineer",
      title: "Machine Learning Engineer",
      domain: "ai",
      subtitle: "Design, build, and deploy ML models into production systems.",
      keywords: ["python", "ai", "ml", "machine learning", "pandas", "numpy"],
      baseSkills: ["Python", "NumPy", "Pandas", "Scikit-learn", "Git", "APIs"],
      steps: [
        "Strengthen Python and statistics fundamentals.",
        "Implement classic ML algorithms (regression, classification, clustering).",
        "Build an end-to-end ML project and deploy it using Flask or FastAPI.",
        "Explore deep learning with TensorFlow or PyTorch.",
      ],
    },
    {
      id: "data-scientist",
      title: "Data Scientist",
      domain: "data",
      subtitle: "Turn raw data into actionable business insights.",
      keywords: ["python", "sql", "data", "pandas", "power bi", "tableau"],
      baseSkills: ["Python", "SQL", "Data Visualization", "Statistics", "Storytelling"],
      steps: [
        "Master SQL and data cleaning with Python.",
        "Practice EDA (exploratory data analysis) on real datasets.",
        "Create dashboards using Power BI or Tableau.",
        "Work on domain-specific data science case studies.",
      ],
    },
    {
      id: "fullstack-dev",
      title: "Full Stack Developer",
      domain: "fullstack",
      subtitle: "Build modern web applications end to end.",
      keywords: ["javascript", "react", "node", "html", "css", "frontend", "backend"],
      baseSkills: ["HTML5", "CSS3", "JavaScript", "REST APIs", "Git", "Database basics"],
      steps: [
        "Strengthen core HTML, CSS, and JavaScript.",
        "Build CRUD apps with a frontend framework and a backend (Node/Express).",
        "Learn authentication, authorization, and deployment.",
        "Optimize performance and improve UX using best practices.",
      ],
    },
    {
      id: "cloud-devops",
      title: "Cloud & DevOps Engineer",
      domain: "cloud",
      subtitle: "Automate infrastructure and CI/CD pipelines in the cloud.",
      keywords: ["aws", "azure", "docker", "kubernetes", "devops", "linux"],
      baseSkills: ["Linux", "Git", "CI/CD basics", "Docker", "Cloud fundamentals"],
      steps: [
        "Learn Linux basics and shell scripting.",
        "Understand CI/CD concepts and tools (GitHub Actions, Jenkins).",
        "Containerize applications with Docker.",
        "Study a cloud provider (AWS/Azure/GCP) and deploy sample apps.",
      ],
    },
  ];

  roles.forEach((role) => {
    let matchScore = scoreFor(role.keywords);
    if (domain && domain !== role.domain) matchScore -= 8;
    if (matchScore < 45 && !skillsText) matchScore = 55;

    const chips = [...role.baseSkills];
    if (commonSkills.length) {
      chips.push(...commonSkills.slice(0, 3).map((s) => s.charAt(0).toUpperCase() + s.slice(1)));
    }

    recs.push({
      id: role.id,
      title: role.title,
      subtitle: role.subtitle,
      score: matchScore,
      domain: role.domain,
      chips,
      modalData: {
        title: role.title,
        subtitle: role.subtitle,
        skills: role.baseSkills,
        steps: role.steps,
      },
    });
  });

  // Sort by score desc
  recs.sort((a, b) => b.score - a.score);
  return recs;
}

function renderRecommendations(recs, container, openModal) {
  container.innerHTML = "";
  if (!recs.length) {
    container.innerHTML =
      '<p class="placeholder">No recommendations found. Try adjusting your skills or filters.</p>';
    return;
  }

  recs.forEach((rec, index) => {
    const card = document.createElement("article");
    card.className = "rec-card";
    card.style.animation = `fadeInUp 0.5s ease ${index * 0.08}s forwards`;

    const title = document.createElement("h3");
    title.className = "rec-title";
    title.textContent = rec.title;

    const meta = document.createElement("div");
    meta.className = "rec-meta";
    meta.textContent = rec.subtitle;

    const chips = document.createElement("div");
    chips.className = "rec-chips";
    rec.chips.slice(0, 5).forEach((c) => {
      const span = document.createElement("span");
      span.className = "chip";
      span.textContent = c;
      chips.appendChild(span);
    });

    const actions = document.createElement("div");
    actions.className = "rec-actions";

    const score = document.createElement("div");
    score.className = "rec-score";
    score.textContent = `Match score: ${rec.score}%`;

    const btn = document.createElement("button");
    btn.className = "btn btn-outline btn-small";
    btn.innerHTML = '<i class="fa-regular fa-eye"></i><span>View details</span>';
    btn.addEventListener("click", () => openModal(rec.modalData));

    actions.appendChild(score);
    actions.appendChild(btn);

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(chips);
    card.appendChild(actions);

    container.appendChild(card);
  });
}

// -----------------------------------------------------
// Small CSS animation helper (for JS-added cards)
// -----------------------------------------------------

const style = document.createElement("style");
style.textContent = `
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translate3d(0, 10px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}
`;
document.head.appendChild(style);

