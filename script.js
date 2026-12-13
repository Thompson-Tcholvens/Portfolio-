document.documentElement.classList.add("js");

const menuButton = document.querySelector("#menu-toggle");
const navigation = document.querySelector("#primary-nav");

function closeNavigation() {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  navigation.classList.remove("is-open");
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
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
      ? 'View project brief <span aria-hidden="true">+</span>'
      : 'Hide project brief <span aria-hidden="true">−</span>';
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
      projectFilterStatus.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "project" : "projects"}`;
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
      const label = selected === "all" ? "all areas" : button.textContent.trim().toLowerCase();
      filterStatus.textContent = `Showing ${visibleCount} items in ${label}`;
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
        throw new Error("Clipboard access is unavailable");
      }
      await navigator.clipboard.writeText(email);
      if (copyFeedback) copyFeedback.textContent = "Email address copied.";
      showToast("EMAIL ADDRESS COPIED");
    } catch {
      if (copyFeedback) copyFeedback.textContent = "Use the email link above to get in touch.";
      showToast("USE THE EMAIL LINK ABOVE");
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
    link.textContent = "Open link ↗";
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

  appendTerminalLine(`visitor@tcholvens:~$ ${rawCommand.trim()}`, "command");

  switch (command) {
    case "help":
      appendTerminalLine("Available commands: about, projects, dosyebiz, haiti-ai, ayiti-ht, skills, contact, location, clear, help");
      break;
    case "about":
      appendTerminalLine("THOMPSON Tcholvens — student developer based in Haiti. Learning through practical projects, programming, and software exploration.");
      break;
    case "projects":
      appendTerminalLine("Current work: DOSYEBIZ (business platform), HAITI AI (document-based AI research), and Ayiti HT (early language-model research).");
      break;
    case "dosyebiz":
      appendTerminalLine("DOSYEBIZ — bilingual business-management product for Haiti. Currently in active development; public release is not being claimed.");
      break;
    case "haiti-ai":
      appendTerminalLine("HAITI AI — an early research platform exploring source-grounded answers from Haitian documents, with Haitian Creole as the priority language.");
      break;
    case "ayiti-ht":
      appendTerminalLine("Ayiti HT — an exploratory language-technology research track connected to the wider HAITI AI ambition. No trained model is being presented as complete.");
      break;
    case "skills":
      appendTerminalLine("Current toolkit: HTML, CSS, JavaScript, Python, SQL fundamentals, Git, GitHub, VS Code, and Linux fundamentals.");
      break;
    case "contact":
      appendTerminalLine("Professional contact: tcholvensdevs@gmail.com", "response", "mailto:tcholvensdevs@gmail.com");
      break;
    case "location":
      appendTerminalLine("Based in Haiti. Building, learning, and exploring technology.");
      break;
    case "clear":
      if (terminalOutput) terminalOutput.replaceChildren();
      break;
    default:
      appendTerminalLine(`Command not found: ${command}. Type "help" to see available commands.`);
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
