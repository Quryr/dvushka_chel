// Interactive Architectural Floorplan & Scope Specification Sheet
// Mounted ONCE — zero innerHTML wipes while sliding area or toggling rooms!

import { SITE_CONFIG } from "../config/site.js";

const SPACE_TYPES = [
  { id: "newbuild", label: "Новостройка" },
  { id: "secondary", label: "Вторичка" },
  { id: "house", label: "Частный дом" },
  { id: "commercial", label: "Коммерция" }
];

const WORK_ZONES = [
  {
    id: "rough",
    title: "Черновая база и стяжка",
    desc: "Полусухая стяжка пола по уровню, штукатурка и подготовка стен",
    stageTitle: "Черновые работы и геометрия",
    stageDesc: "Полусухая стяжка пола, выравнивание и подготовка стен."
  },
  {
    id: "engineering",
    title: "Электрика и сантехника",
    desc: "Разводка труб и коммуникаций, розетки, выключатели, выводы света",
    stageTitle: "Инженерная разводка",
    stageDesc: "Скрытая прокладка труб, электрики, выводов под свет и приборы."
  },
  {
    id: "bathroom",
    title: "Санузел под ключ",
    desc: "Керамогранит, запил 45°, эпоксидная затирка, трап, инсталляция, душ",
    stageTitle: "Санузел и плиточные узлы",
    stageDesc: "Облицовка, запил под 45°, эпоксидная затирка, сантехника и перегородки."
  },
  {
    id: "rooms",
    title: "Чистовая отделка комнат",
    desc: "Ламинат «ёлочкой» или классика, покраска, обои, молдинги, двери",
    stageTitle: "Чистовая отделка и сдача",
    stageDesc: "Полы, стены, установка дверей, зеркал с LED-подсветкой и мебели."
  },
  {
    id: "merge",
    title: "Перепланировка / объединение",
    desc: "Организация пространства или объединение соседних квартир",
    stageTitle: "Организация пространства",
    stageDesc: "Зонирование и подготовка перегородок под новый сценарий жизни."
  }
];

function checkSvg() {
  return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;
}

export function createScopePlanner({ rootEl, initialState, onNotify }) {
  if (!rootEl) return null;

  const state = {
    spaceType: initialState?.spaceType || "newbuild",
    area: initialState?.area || 54,
    zones: new Set(initialState?.zones || ["bathroom", "engineering", "rooms"]),
    district: initialState?.district || "",
    refProjectTitle: ""
  };

  let spaceButtons = [];
  let areaValueEl = null;
  let areaSliderEl = null;
  let decBtn = null;
  let incBtn = null;
  let bpRoomEls = [];
  let zoneButtons = [];
  let districtInput = null;
  let roadmapEl = null;
  let briefEl = null;
  let tgBtn = null;
  let vkBtn = null;

  function mount() {
    rootEl.innerHTML = `
      <div class="planner-frame">
        <div class="planner-controls">
          <div class="planner-group">
            <span class="planner-label">1. Тип помещения</span>
            <div class="space-type-grid" role="group" aria-label="Тип помещения">
              ${SPACE_TYPES.map(
                (t) => `
                <button
                  type="button"
                  class="choice-btn"
                  data-space-type="${t.id}"
                  aria-pressed="false"
                >
                  ${t.label}
                </button>
              `
              ).join("")}
            </div>
          </div>

          <div class="planner-group">
            <div class="area-bar">
              <label class="planner-label" for="area-range-input">2. Ориентировочная площадь</label>
              <div class="area-steppers">
                <button type="button" class="stepper-btn" data-area-dec aria-label="Уменьшить площадь на 5 м²">−</button>
                <span class="area-readout" data-area-value>54 м²</span>
                <button type="button" class="stepper-btn" data-area-inc aria-label="Увеличить площадь на 5 м²">+</button>
              </div>
            </div>
            <input
              id="area-range-input"
              class="area-range"
              type="range"
              min="15"
              max="180"
              step="1"
              value="${state.area}"
            />
          </div>

          <div class="planner-group">
            <span class="planner-label">3. Какие зоны и работы планируются (нажмите на плане или в списке)</span>

            <div class="blueprint-stage">
              <svg class="blueprint-svg" viewBox="0 0 520 220" role="group" aria-label="Интерактивный план помещения">
                <rect x="8" y="8" width="504" height="204" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />

                <rect
                  class="bp-room"
                  data-bp-zone="bathroom"
                  x="18" y="18" width="152" height="106" rx="3"
                  tabindex="0" role="button" aria-pressed="true" aria-label="Санузел под ключ"
                />
                <text class="bp-room-label" x="32" y="54">Санузел</text>
                <text class="bp-room-sub" x="32" y="72">45° · трап · плитка</text>

                <rect
                  class="bp-room"
                  data-bp-zone="engineering"
                  x="18" y="132" width="152" height="70" rx="3"
                  tabindex="0" role="button" aria-pressed="true" aria-label="Электрика и сантехника"
                />
                <text class="bp-room-label" x="32" y="164">Инженерия</text>
                <text class="bp-room-sub" x="32" y="182">трубы · электрика</text>

                <rect
                  class="bp-room"
                  data-bp-zone="rooms"
                  x="178" y="18" width="194" height="184" rx="3"
                  tabindex="0" role="button" aria-pressed="true" aria-label="Чистовая отделка комнат"
                />
                <text class="bp-room-label" x="196" y="96">Жилые комнаты</text>
                <text class="bp-room-sub" x="196" y="114">ламинат «ёлочкой» · стены · двери</text>

                <rect
                  class="bp-room"
                  data-bp-zone="rough"
                  x="380" y="18" width="122" height="88" rx="3"
                  tabindex="0" role="button" aria-pressed="false" aria-label="Черновая база и стяжка"
                />
                <text class="bp-room-label" x="394" y="56">Черновая</text>
                <text class="bp-room-sub" x="394" y="74">стяжка · стены</text>

                <rect
                  class="bp-room"
                  data-bp-zone="merge"
                  x="380" y="114" width="122" height="88" rx="3"
                  tabindex="0" role="button" aria-pressed="false" aria-label="Перепланировка или объединение"
                />
                <text class="bp-room-label" x="394" y="152">Планировка</text>
                <text class="bp-room-sub" x="394" y="170">объединение</text>
              </svg>
            </div>

            <div class="zone-checklist" role="group" aria-label="Список видов работ">
              ${WORK_ZONES.map(
                (z) => `
                <button
                  type="button"
                  class="zone-toggle"
                  data-zone-id="${z.id}"
                  aria-pressed="false"
                >
                  <span>
                    <span class="zone-toggle-title">${z.title}</span>
                    <span class="zone-toggle-desc">${z.desc}</span>
                  </span>
                  <span class="zone-check-box" data-zone-check="${z.id}"></span>
                </button>
              `
              ).join("")}
            </div>
          </div>

          <div class="planner-group">
            <label class="planner-label" for="planner-district-input">4. ЖК или район Челябинска (необязательно)</label>
            <input
              id="planner-district-input"
              type="text"
              class="planner-input"
              placeholder="Например: ЖК НИКС СИТИ"
              autocomplete="off"
            />
          </div>
        </div>

        <aside class="planner-sheet" aria-live="polite">
          <div>
            <div class="sheet-top">
              <span class="sheet-free-note">Выезд на замер и смета: 0&nbsp;₽</span>
              <h3 class="sheet-heading">Порядок работ по вашему объекту</h3>
              <p style="font-size: 0.875rem; color: var(--color-ink-muted);">
                Точную стоимость работ фиксируем в подробной смете после замера помещения.
              </p>
            </div>

            <ol class="roadmap-list" data-roadmap-list></ol>
          </div>

          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div class="brief-preview" data-brief-preview></div>

            <div class="sheet-cta-stack">
              <button type="button" class="btn btn-primary" data-send-tg>
                Отправить ТЗ в Telegram
              </button>
              <button type="button" class="btn btn-outline" data-send-vk>
                Отправить ТЗ в ВК
              </button>
              <a class="btn btn-outline" href="${SITE_CONFIG.phoneHref}">
                Позвонить ${SITE_CONFIG.phoneDisplay}
              </a>
            </div>
          </div>
        </aside>
      </div>
    `;

    spaceButtons = Array.from(rootEl.querySelectorAll("[data-space-type]"));
    areaValueEl = rootEl.querySelector("[data-area-value]");
    areaSliderEl = rootEl.querySelector("#area-range-input");
    decBtn = rootEl.querySelector("[data-area-dec]");
    incBtn = rootEl.querySelector("[data-area-inc]");
    bpRoomEls = Array.from(rootEl.querySelectorAll("[data-bp-zone]"));
    zoneButtons = Array.from(rootEl.querySelectorAll("[data-zone-id]"));
    districtInput = rootEl.querySelector("#planner-district-input");
    roadmapEl = rootEl.querySelector("[data-roadmap-list]");
    briefEl = rootEl.querySelector("[data-brief-preview]");
    tgBtn = rootEl.querySelector("[data-send-tg]");
    vkBtn = rootEl.querySelector("[data-send-vk]");

    spaceButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.spaceType = btn.dataset.spaceType;
        sync();
      });
    });

    if (areaSliderEl) {
      areaSliderEl.addEventListener("input", (e) => {
        state.area = Number(e.target.value);
        sync();
      });
    }

    if (decBtn) {
      decBtn.addEventListener("click", () => {
        state.area = Math.max(15, state.area - 5);
        sync();
      });
    }

    if (incBtn) {
      incBtn.addEventListener("click", () => {
        state.area = Math.min(180, state.area + 5);
        sync();
      });
    }

    const toggleZone = (id) => {
      if (state.zones.has(id)) {
        if (state.zones.size > 1) state.zones.delete(id);
      } else {
        state.zones.add(id);
      }
      sync();
    };

    bpRoomEls.forEach((el) => {
      el.addEventListener("click", () => toggleZone(el.dataset.bpZone));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleZone(el.dataset.bpZone);
        }
      });
    });

    zoneButtons.forEach((btn) => {
      btn.addEventListener("click", () => toggleZone(btn.dataset.zoneId));
    });

    if (districtInput) {
      districtInput.addEventListener("input", (e) => {
        state.district = e.target.value;
        syncBrief();
      });
    }

    const handleSend = async (targetUrl, channelName) => {
      const text = buildBriefText();
      try {
        await navigator.clipboard.writeText(text);
        onNotify(`Заявка скопирована, вставьте её в ${channelName}`);
      } catch {
        onNotify(`Откройте ${channelName} и отправьте заявку на замер`);
      }
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    };

    if (tgBtn) tgBtn.addEventListener("click", () => handleSend(SITE_CONFIG.telegramUrl, "Telegram"));
    if (vkBtn) vkBtn.addEventListener("click", () => handleSend(SITE_CONFIG.vkMessageUrl, "ВК"));
  }

  function buildBriefText() {
    const typeObj = SPACE_TYPES.find((t) => t.id === state.spaceType) || SPACE_TYPES[0];
    const selectedTitles = WORK_ZONES.filter((z) => state.zones.has(z.id)).map((z) => z.title);
    const dist = state.district.trim();
    return [
      "Здравствуйте! Нужен бесплатный замер и смета от DVUSHKA.CHEL:",
      `Помещение: ${typeObj.label}, около ${state.area} м²`,
      `Работы: ${selectedTitles.join(", ")}`,
      state.refProjectTitle ? `Ориентир по стилю: ${state.refProjectTitle}` : null,
      dist ? `Локация: ${dist}` : null,
      "Подскажите, когда специалист сможет выехать на замер?"
    ]
      .filter(Boolean)
      .join("\n");
  }

  function syncBrief() {
    if (briefEl) briefEl.textContent = buildBriefText();
  }

  function sync() {
    spaceButtons.forEach((btn) => {
      const act = btn.dataset.spaceType === state.spaceType;
      btn.classList.toggle("is-active", act);
      btn.setAttribute("aria-pressed", act ? "true" : "false");
    });

    if (areaValueEl) areaValueEl.textContent = `${state.area}\u00A0м²`;
    if (areaSliderEl && Number(areaSliderEl.value) !== state.area) {
      areaSliderEl.value = String(state.area);
    }

    bpRoomEls.forEach((el) => {
      const act = state.zones.has(el.dataset.bpZone);
      el.classList.toggle("is-active", act);
      el.setAttribute("aria-pressed", act ? "true" : "false");
    });

    zoneButtons.forEach((btn) => {
      const id = btn.dataset.zoneId;
      const act = state.zones.has(id);
      btn.classList.toggle("is-active", act);
      btn.setAttribute("aria-pressed", act ? "true" : "false");
      const box = btn.querySelector(`[data-zone-check="${id}"]`);
      if (box) box.innerHTML = act ? checkSvg() : "";
    });

    if (roadmapEl) {
      const stages = [
        {
          title: "Бесплатный замер и смета (0 ₽)",
          desc: "Специалист выезжает на объект и готовит подробный расчёт стоимости."
        },
        ...WORK_ZONES.filter((z) => state.zones.has(z.id)).map((z) => ({
          title: z.stageTitle,
          desc: z.stageDesc
        }))
      ];
      roadmapEl.innerHTML = stages
        .map(
          (st, idx) => `
          <li class="roadmap-item">
            <span class="roadmap-num">0${idx + 1}</span>
            <div>
              <strong>${st.title}</strong>
              <span>${st.desc}</span>
            </div>
          </li>
        `
        )
        .join("");
    }

    syncBrief();
  }

  mount();
  sync();

  return {
    applyProjectPreset(project) {
      if (project.suggestedArea) state.area = project.suggestedArea;
      if (Array.isArray(project.suggestedZones) && project.suggestedZones.length) {
        state.zones = new Set(project.suggestedZones);
      }
      state.refProjectTitle = project.title || "";
      sync();
    }
  };
}
