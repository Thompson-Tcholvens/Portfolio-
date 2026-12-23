document.documentElement.classList.add("js");

const menuButton = document.querySelector("#menu-toggle");
const navigation = document.querySelector("#primary-nav");

function closeNavigation() {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Ouvrir la navigation");
  navigation.classList.remove("is-open");
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Ouvrir la navigation" : "Fermer la navigation");
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  document.addEventListener("click", (event) => {
    if (
      navigation.classList.contains("is-open") &&
      !navigation.contains(event.target) &&
      !menuButton.contains(event.target)
    ) closeNavigation();
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

/* Reveal content as it enters the viewport. */
const revealItems = document.querySelectorAll("[data-reveal]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

/* Expand project briefs using accessible disclosure controls. */
document.querySelectorAll("[data-project-toggle]").forEach((button) => {
  const targetId = button.getAttribute("aria-controls");
  const target = targetId ? document.getElementById(targetId) : null;
  if (!target) return;

  button.addEventListener("click", () => {
    const isExpanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isExpanded));
    button.innerHTML = isExpanded
      ? 'Voir la présentation du projet <span aria-hidden="true">+</span>'
      : 'Masquer la présentation du projet <span aria-hidden="true">−</span>';
    target.hidden = isExpanded;
  });
});

/* Filter the project grid without navigating away from the page. */
const projectFilterButtons = document.querySelectorAll("[data-project-filter]");
const projectCards = document.querySelectorAll("[data-project-category]");
const projectFilterStatus = document.querySelector("#project-filter-status");

projectFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.dataset.projectFilter;
    projectFilterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    let visibleCount = 0;
    projectCards.forEach((card) => {
      const visible = selected === "all" || card.dataset.projectCategory === selected;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (projectFilterStatus) {
      projectFilterStatus.textContent = `Affichage de ${visibleCount} ${visibleCount === 1 ? "projet" : "projets"}`;
    }
  });
});

/* Filter the skills list without removing content from the page. */
const skillFilters = document.querySelectorAll("[data-skill-filter]");
const skillRows = document.querySelectorAll("[data-skill]");
const filterStatus = document.querySelector("#filter-status");

skillFilters.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.dataset.skillFilter;
    skillFilters.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    let visibleCount = 0;
    skillRows.forEach((row) => {
      const visible = selected === "all" || row.dataset.skill === selected;
      row.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (filterStatus) {
      const label = selected === "all" ? "tous les domaines" : button.textContent.trim().toLowerCase();
      filterStatus.textContent = `Affichage de ${visibleCount} ${visibleCount === 1 ? "élément" : "éléments"} dans ${label}`;
    }
  });
});

/* Copy contact email when clipboard access is available. */
const copyButton = document.querySelector("[data-copy-email]");
const copyFeedback = document.querySelector("#copy-feedback");
const toast = document.querySelector("#site-toast");
let toastTimeout;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

if (copyButton) {
  copyButton.addEventListener("click", async () => {
    const email = copyButton.dataset.copyEmail || "";
    if (!email) return;

    try {
      if (!navigator.clipboard || !window.isSecureContext) {
        throw new Error("L’accès au presse-papiers est indisponible");
      }
      await navigator.clipboard.writeText(email);
      if (copyFeedback) copyFeedback.textContent = "Adresse e-mail copiée.";
      showToast("ADRESSE E-MAIL COPIÉE");
    } catch {
      if (copyFeedback) copyFeedback.textContent = "Utilisez le lien e-mail ci-dessus pour prendre contact.";
      showToast("UTILISEZ LE LIEN E-MAIL CI-DESSUS");
    }
  });
}

/* Accessible interactive terminal. Commands are intentionally read-only. */
const terminalPanel = document.querySelector("#terminal-panel");
const terminalInput = document.querySelector("#terminal-input");
const terminalForm = document.querySelector("#terminal-form");
const terminalOutput = document.querySelector("#terminal-output");
const terminalOpeners = document.querySelectorAll("[data-open-terminal]");
const terminalClosers = document.querySelectorAll("[data-close-terminal]");
let previousFocus = null;
const commandHistory = [];
let historyIndex = 0;

function openTerminal() {
  if (!terminalPanel) return;
  previousFocus = document.activeElement;
  terminalPanel.hidden = false;
  document.body.classList.add("terminal-open");
  window.setTimeout(() => terminalInput?.focus(), 30);
}

function closeTerminal() {
  if (!terminalPanel || terminalPanel.hidden) return;
  terminalPanel.hidden = true;
  document.body.classList.remove("terminal-open");
  if (previousFocus instanceof HTMLElement) previousFocus.focus();
}

terminalOpeners.forEach((button) => button.addEventListener("click", openTerminal));
terminalClosers.forEach((button) => button.addEventListener("click", closeTerminal));

function appendTerminalLine(text, kind = "response", linkUrl = "") {
  if (!terminalOutput) return;
  const line = document.createElement("div");
  line.className = `terminal-line ${kind}`;

  if (linkUrl) {
    line.append(document.createTextNode(text + " "));
    const link = document.createElement("a");
    link.href = linkUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Ouvrir le lien ↗";
    line.append(link);
  } else {
    line.textContent = text;
  }

  terminalOutput.append(line);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function runCommand(rawCommand) {
  const command = rawCommand.trim().toLowerCase();
  if (!command) return;

  appendTerminalLine(`visiteur@tcholvens:~$ ${rawCommand.trim()}`, "command");

  switch (command) {
    case "help":
      appendTerminalLine("Commandes disponibles : about, projects, dosyebiz, haiti-ai, ayiti-ht, skills, contact, location, clear, help");
      break;
    case "about":
      appendTerminalLine("THOMPSON Tcholvens — étudiant développeur basé en Haïti. Il apprend grâce à des projets concrets, à la programmation et à l’exploration logicielle.");
      break;
    case "projects":
      appendTerminalLine("Projets actuels : DOSYEBIZ (plateforme de gestion), HAITI AI (recherche en IA fondée sur des documents) et Ayiti HT (recherche préliminaire sur les modèles de langue).");
      break;
    case "dosyebiz":
      appendTerminalLine("DOSYEBIZ — solution bilingue de gestion destinée à Haïti. Le développement est en cours ; aucune mise à disposition publique n’est annoncée.");
      break;
    case "haiti-ai":
      appendTerminalLine("HAITI AI — plateforme de recherche à ses débuts, qui explore des réponses fondées sur des documents haïtiens, avec le créole haïtien comme langue prioritaire.");
      break;
    case "ayiti-ht":
      appendTerminalLine("Ayiti HT — axe de recherche exploratoire en technologies linguistiques, lié à l’ambition plus large de HAITI AI. Aucun modèle entraîné n’est présenté comme achevé.");
      break;
    case "skills":
      appendTerminalLine("Compétences actuelles : HTML, CSS, JavaScript, Python, fondamentaux de SQL, Git, GitHub, VS Code et bases de Linux.");
      break;
    case "contact":
      appendTerminalLine("Contact professionnel : tcholvensdevs@gmail.com", "response", "mailto:tcholvensdevs@gmail.com");
      break;
    case "location":
      appendTerminalLine("Basé en Haïti. Créer, apprendre et explorer les technologies.");
      break;
    case "clear":
      if (terminalOutput) terminalOutput.replaceChildren();
      break;
    default:
      appendTerminalLine(`Commande introuvable : ${command}. Saisissez « help » pour afficher les commandes disponibles.`);
  }
}

if (terminalForm && terminalInput) {
  terminalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = terminalInput.value.trim();
    if (!value) return;
    commandHistory.push(value);
    historyIndex = commandHistory.length;
    runCommand(value);
    terminalInput.value = "";
  });

  terminalInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      terminalInput.value = commandHistory[historyIndex] || "";
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      historyIndex = Math.min(commandHistory.length, historyIndex + 1);
      terminalInput.value = commandHistory[historyIndex] || "";
    }
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeTerminal();
    closeNavigation();
  }

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (terminalPanel?.hidden) openTerminal();
    else closeTerminal();
  }

  if (
    terminalPanel &&
    !terminalPanel.hidden &&
    event.key === "Tab"
  ) {
    const focusable = terminalPanel.querySelectorAll("button, input");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

/* Lightweight ambient particle field. Pauses when the tab is not visible. */
const canvas = document.querySelector("#ambient-canvas");
const context = canvas?.getContext("2d");
const pointer = { x: -1000, y: -1000 };
let particles = [];
let animationFrame = 0;
let canvasWidth = 0;
let canvasHeight = 0;

function resizeCanvas() {
  if (!canvas || !context) return;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  canvasWidth = window.innerWidth;
  canvasHeight = window.innerHeight;
  canvas.width = Math.floor(canvasWidth * pixelRatio);
  canvas.height = Math.floor(canvasHeight * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const count = Math.min(58, Math.max(24, Math.floor((canvasWidth * canvasHeight) / 24000)));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * canvasWidth,
    y: Math.random() * canvasHeight,
    vx: (Math.random() - .5) * .16,
    vy: (Math.random() - .5) * .16,
    radius: Math.random() * 1.3 + .45
  }));
}

function drawParticles(animate = true) {
  if (!context || !canvas) return;
  context.clearRect(0, 0, canvasWidth, canvasHeight);

  for (let i = 0; i < particles.length; i += 1) {
    const particle = particles[i];
    if (animate) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (particle.x < -5 || particle.x > canvasWidth + 5) particle.vx *= -1;
      if (particle.y < -5 || particle.y > canvasHeight + 5) particle.vy *= -1;
    }

    const dx = particle.x - pointer.x;
    const dy = particle.y - pointer.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < 130 && animate) {
      particle.x += (dx / Math.max(distance, 1)) * .16;
      particle.y += (dy / Math.max(distance, 1)) * .16;
    }

    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fillStyle = "rgba(197,244,119,.42)";
    context.fill();

    for (let j = i + 1; j < particles.length; j += 1) {
      const other = particles[j];
      const xGap = particle.x - other.x;
      const yGap = particle.y - other.y;
      const lineDistance = Math.sqrt(xGap * xGap + yGap * yGap);

      if (lineDistance < 105) {
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(other.x, other.y);
        context.strokeStyle = `rgba(160,196,127,${(1 - lineDistance / 105) * .11})`;
        context.lineWidth = .6;
        context.stroke();
      }
    }
  }

  if (animate && !document.hidden) {
    animationFrame = window.requestAnimationFrame(() => drawParticles(true));
  }
}

function startParticleField() {
  if (!canvas || !context) return;
  window.cancelAnimationFrame(animationFrame);
  resizeCanvas();
  drawParticles(!reduceMotion);
}

if (canvas && context) {
  startParticleField();
  window.addEventListener("resize", startParticleField, { passive: true });
  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }, { passive: true });
  document.addEventListener("pointerleave", () => {
    pointer.x = -1000;
    pointer.y = -1000;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) window.cancelAnimationFrame(animationFrame);
    else startParticleField();
  });
}
