// Realized Projects Gallery + Interactive Architectural Project Sheet Modal

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const FILTERS = [
  { id: "all", label: "Все объекты" },
  { id: "bathroom", label: "Санузлы" },
  { id: "rooms", label: "Комнаты" },
  { id: "complex", label: "Под ключ" }
];

export function renderPortfolio({
  container,
  projects,
  activeFilter,
  onSelectFilter,
  onOpenProject,
  onApplyProject
}) {
  if (!container || !projects || !projects.length) return;

  const filtered = projects.filter((p) => {
    if (activeFilter === "all") return true;
    return p.category === activeFilter;
  });

  const filtersHtml = FILTERS.map((f) => {
    const count =
      f.id === "all"
        ? projects.length
        : projects.filter((p) => p.category === f.id).length;
    const active = f.id === activeFilter;
    return `
      <button
        type="button"
        class="filter-tab ${active ? "is-active" : ""}"
        data-proj-filter="${f.id}"
        aria-pressed="${active ? "true" : "false"}"
      >
        ${f.label} (${count})
      </button>
    `;
  }).join("");

  const cardsHtml = filtered
    .map((proj) => {
      const photoCount = proj.images.length;
      const photoWord = photoCount === 1 ? "фото" : "фото";
      return `
        <article class="project-card">
          <button
            type="button"
            class="project-media-btn"
            data-open-project="${escapeHtml(proj.id)}"
            aria-label="Открыть проект: ${escapeHtml(proj.title)}"
          >
            <img
              class="project-img"
              src="${escapeHtml(proj.images[0])}"
              alt="${escapeHtml(proj.title)}"
              width="960"
              height="720"
              loading="lazy"
            />
          </button>
          <div class="project-body">
            <div>
              <div class="project-meta-row">
                <span>${escapeHtml(proj.categoryLabel)}</span>
                <span class="project-photo-count tabular">${photoCount} ${photoWord}</span>
              </div>
              <h3 class="project-title" style="margin-top: 8px;">${escapeHtml(proj.title)}</h3>
              <p class="project-summary" style="margin-top: 8px;">${escapeHtml(proj.summary)}</p>
            </div>
            <div class="project-actions">
              <button
                type="button"
                class="project-open-btn"
                data-open-project="${escapeHtml(proj.id)}"
              >
                Подробнее и фото
              </button>
              <button
                type="button"
                class="project-apply-btn"
                data-apply-project="${escapeHtml(proj.id)}"
              >
                Хочу похожее
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  container.innerHTML = `
    <div class="filter-grid" role="group" aria-label="Фильтр объектов по типу">
      ${filtersHtml}
    </div>
    <div class="projects-grid">
      ${cardsHtml}
    </div>
  `;

  container.querySelectorAll("[data-proj-filter]").forEach((btn) => {
    btn.addEventListener("click", () => onSelectFilter(btn.dataset.projFilter));
  });

  container.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = projects.find((p) => p.id === btn.dataset.openProject);
      if (item) onOpenProject(item);
    });
  });

  container.querySelectorAll("[data-apply-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = projects.find((p) => p.id === btn.dataset.applyProject);
      if (item) onApplyProject(item);
    });
  });
}

export function renderProjectModal({
  backdropEl,
  sheetEl,
  project,
  activePhotoIdx,
  onSelectPhoto,
  onClose,
  onApplyProject
}) {
  if (!backdropEl || !sheetEl) return;

  if (!project) {
    backdropEl.classList.remove("is-open");
    backdropEl.setAttribute("aria-hidden", "true");
    return;
  }

  const photo = project.images[activePhotoIdx] || project.images[0];
  const thumbsHtml =
    project.images.length > 1
      ? `
        <div class="modal-thumbs" role="group" aria-label="Фотографии объекта">
          ${project.images
            .map(
              (src, idx) => `
              <button
                type="button"
                class="modal-thumb-btn ${idx === activePhotoIdx ? "is-active" : ""}"
                data-modal-thumb="${idx}"
                aria-label="Фото ${idx + 1}"
              >
                <img src="${escapeHtml(src)}" alt="" width="72" height="56" />
              </button>
            `
            )
            .join("")}
        </div>
      `
      : "";

  sheetEl.innerHTML = `
    <div class="modal-head">
      <div>
        <div style="font-size: 0.8125rem; color: var(--color-sage); font-weight: 600;">
          ${escapeHtml(project.categoryLabel)} · ${escapeHtml(project.location)}
        </div>
        <h3 id="modal-title" class="project-title" style="margin-top: 2px;">${escapeHtml(project.title)}</h3>
      </div>
      <button type="button" class="modal-close" data-modal-close aria-label="Закрыть окно объекта">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>
    </div>

    <div class="modal-content">
      <img
        class="modal-main-img"
        src="${escapeHtml(photo)}"
        alt="${escapeHtml(project.title)}"
        width="1080"
        height="810"
      />
      ${thumbsHtml}

      <p class="section-lead" style="max-width: none;">${escapeHtml(project.summary)}</p>

      <div>
        <div style="font-weight: 600; margin-bottom: 8px;">Выполненные работы на объекте:</div>
        <ul class="modal-works-list">
          ${project.works.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}
        </ul>
      </div>

      <button type="button" class="btn btn-primary" data-modal-apply style="width: 100%;">
        Подобрать состав работ под мой объект
      </button>
    </div>
  `;

  backdropEl.classList.add("is-open");
  backdropEl.setAttribute("aria-hidden", "false");

  const closeBtn = sheetEl.querySelector("[data-modal-close]");
  if (closeBtn) closeBtn.addEventListener("click", onClose);

  sheetEl.querySelectorAll("[data-modal-thumb]").forEach((btn) => {
    btn.addEventListener("click", () => onSelectPhoto(Number(btn.dataset.modalThumb)));
  });

  const applyBtn = sheetEl.querySelector("[data-modal-apply]");
  if (applyBtn) {
    applyBtn.addEventListener("click", () => {
      onClose();
      onApplyProject(project);
    });
  }
}
