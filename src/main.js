document.documentElement.classList.add("js");

import { SITE_CONFIG } from "./config/site.js";
import { renderPortfolio, renderProjectModal } from "./components/portfolio.js";
import { createScopePlanner } from "./components/scopePlanner.js";

const state = {
  projects: [],
  activeFilter: "all",
  modalProject: null,
  modalPhotoIdx: 0,
  toastTimer: null
};

const els = {
  projectsRoot: document.getElementById("projects-root"),
  plannerRoot: document.getElementById("planner-root"),
  modalBackdrop: document.getElementById("project-modal"),
  modalSheet: document.getElementById("modal-sheet"),
  toastPill: document.getElementById("toast-pill"),
  menuToggle: document.getElementById("menu-toggle"),
  mobileNav: document.getElementById("mobile-nav-panel")
};

let plannerApi = null;

function notify(msg) {
  if (!els.toastPill) return;
  els.toastPill.textContent = msg;
  els.toastPill.classList.add("is-open");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    els.toastPill.classList.remove("is-open");
  }, 3200);
}

function syncModal() {
  renderProjectModal({
    backdropEl: els.modalBackdrop,
    sheetEl: els.modalSheet,
    project: state.modalProject,
    activePhotoIdx: state.modalPhotoIdx,
    onSelectPhoto: (idx) => {
      state.modalPhotoIdx = idx;
      syncModal();
    },
    onClose: () => {
      state.modalProject = null;
      syncModal();
    },
    onApplyProject: applyProjectToPlanner
  });
}

function applyProjectToPlanner(project) {
  if (plannerApi) plannerApi.applyProjectPreset(project);
  const target = document.getElementById("planner");
  if (target) target.scrollIntoView({ behavior: "smooth" });
  notify(`Состав работ «${project.categoryLabel}» перенесён в ведомость`);
}

function syncPortfolio() {
  renderPortfolio({
    container: els.projectsRoot,
    projects: state.projects,
    activeFilter: state.activeFilter,
    onSelectFilter: (f) => {
      state.activeFilter = f;
      syncPortfolio();
    },
    onOpenProject: (proj) => {
      state.modalProject = proj;
      state.modalPhotoIdx = 0;
      syncModal();
    },
    onApplyProject: applyProjectToPlanner
  });
}

function wireNavigation() {
  if (els.menuToggle && els.mobileNav) {
    const closeNav = () => {
      els.mobileNav.classList.remove("is-open");
      els.mobileNav.setAttribute("aria-hidden", "true");
      els.menuToggle.setAttribute("aria-expanded", "false");
    };

    els.menuToggle.addEventListener("click", () => {
      const open = !els.mobileNav.classList.contains("is-open");
      els.mobileNav.classList.toggle("is-open", open);
      els.mobileNav.setAttribute("aria-hidden", open ? "false" : "true");
      els.menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    els.mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav));
  }

  if (els.modalBackdrop) {
    els.modalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.modalBackdrop) {
        state.modalProject = null;
        syncModal();
      }
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.modalProject) {
      state.modalProject = null;
      syncModal();
    }
  });

  // Accurate rAF scroll-spy
  const navLinks = Array.from(document.querySelectorAll(".nav-desktop .nav-link"));
  const sections = navLinks
    .map((link) => ({
      link,
      el: document.getElementById((link.getAttribute("href") || "").replace("#", ""))
    }))
    .filter((x) => x.el);

  if (sections.length) {
    let ticking = false;
    const syncNav = () => {
      ticking = false;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      let current = null;
      if (atBottom) {
        current = sections[sections.length - 1];
      } else {
        for (let i = 0; i < sections.length; i += 1) {
          if (sections[i].el.getBoundingClientRect().top <= 160) {
            current = sections[i];
          }
        }
      }
      navLinks.forEach((l) => l.classList.remove("is-current"));
      if (current) current.link.classList.add("is-current");
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(syncNav);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    syncNav();
  }
}

async function init() {
  wireNavigation();

  plannerApi = createScopePlanner({
    rootEl: els.plannerRoot,
    onNotify: notify
  });

  try {
    const resp = await fetch(SITE_CONFIG.projectsJsonUrl, { cache: "no-store" });
    if (resp.ok) {
      const data = await resp.json();
      state.projects = data.projects || [];
      syncPortfolio();
    }
  } catch (err) {
    console.error(err);
  }
}

init();
