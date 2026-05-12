const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const STATES = {
  AC: "Acre",
  AL: "Alagoas",
  AP: "Amapá",
  AM: "Amazonas",
  BA: "Bahia",
  CE: "Ceará",
  DF: "Distrito Federal",
  ES: "Espírito Santo",
  GO: "Goiás",
  MA: "Maranhão",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  MG: "Minas Gerais",
  PA: "Pará",
  PB: "Paraíba",
  PR: "Paraná",
  PE: "Pernambuco",
  PI: "Piauí",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul",
  RO: "Rondônia",
  RR: "Roraima",
  SC: "Santa Catarina",
  SP: "São Paulo",
  SE: "Sergipe",
  TO: "Tocantins"
};

const STATE_HOLIDAY_RULES = {
  AC: [{ md: "01-23", name: "Dia do Evangélico" }],
  AL: [{ md: "06-24", name: "São João" }],
  AP: [{ md: "09-13", name: "Criação do Território Federal do Amapá" }],
  AM: [{ md: "09-05", name: "Elevação do Amazonas à categoria de província" }],
  BA: [{ md: "07-02", name: "Independência da Bahia" }],
  CE: [{ md: "03-25", name: "Data Magna do Ceará" }],
  DF: [{ md: "11-30", name: "Dia do Evangélico" }],
  ES: [{ md: "05-23", name: "Colonização do Solo Espírito-santense" }],
  GO: [],
  MA: [{ md: "07-28", name: "Adesão do Maranhão à Independência do Brasil" }],
  MT: [],
  MS: [{ md: "10-11", name: "Criação do Estado de Mato Grosso do Sul" }],
  MG: [],
  PA: [{ md: "08-15", name: "Adesão do Pará à Independência" }],
  PB: [{ md: "08-05", name: "Fundação do Estado da Paraíba" }],
  PR: [{ md: "12-19", name: "Emancipação Política do Paraná" }],
  PE: [{ md: "03-06", name: "Data Magna de Pernambuco" }],
  PI: [{ md: "10-19", name: "Dia do Piauí" }],
  RJ: [{ md: "04-23", name: "Dia de São Jorge" }],
  RN: [{ md: "10-03", name: "Mártires de Cunhaú e Uruaçu" }],
  RS: [{ md: "09-20", name: "Revolução Farroupilha" }],
  RO: [{ md: "01-04", name: "Criação do Estado de Rondônia" }],
  RR: [{ md: "10-05", name: "Criação de Roraima" }],
  SC: [{ md: "08-11", name: "Dia de Santa Catarina" }],
  SP: [{ md: "07-09", name: "Revolução Constitucionalista de 1932" }],
  SE: [{ md: "07-08", name: "Emancipação Política de Sergipe" }],
  TO: [{ md: "10-05", name: "Criação do Estado do Tocantins" }]
};

const ui = {
  yearSelect: document.getElementById("yearSelect"),
  stateSelect: document.getElementById("stateSelect"),
  nationalCalendar: document.getElementById("nationalCalendar"),
  stateCalendar: document.getElementById("stateCalendar"),
  nationalList: document.getElementById("nationalHolidayList"),
  stateList: document.getElementById("stateHolidayList"),
  statePanelTitle: document.getElementById("statePanelTitle"),
  tabButtons: document.querySelectorAll(".tab-button"),
  modeButtons: document.querySelectorAll(".mode-button"),
  prevRangeButton: document.getElementById("prevRangeButton"),
  nextRangeButton: document.getElementById("nextRangeButton"),
  rangeLabel: document.getElementById("rangeLabel"),
  printButton: document.getElementById("printButton"),
  nationalTab: document.getElementById("nationalTab"),
  stateTab: document.getElementById("stateTab")
};

const viewState = {
  visibleMonths: 12,
  startMonth: 0
};

let renderTimeoutId = null;

function pad2(value) {
  return String(value).padStart(2, "0");
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

function getEasterDate(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function toIsoDate(dateObj) {
  return `${dateObj.getFullYear()}-${pad2(dateObj.getMonth() + 1)}-${pad2(dateObj.getDate())}`;
}

function addDays(dateObj, days) {
  const date = new Date(dateObj);
  date.setDate(date.getDate() + days);
  return date;
}

function getNationalHolidays(year) {
  const easter = getEasterDate(year);

  const fixed = [
    { md: "01-01", name: "Confraternização Universal" },
    { md: "04-21", name: "Tiradentes" },
    { md: "05-01", name: "Dia do Trabalhador" },
    { md: "09-07", name: "Independência do Brasil" },
    { md: "10-12", name: "Nossa Senhora Aparecida" },
    { md: "11-02", name: "Finados" },
    { md: "11-15", name: "Proclamação da República" },
    { md: "11-20", name: "Dia da Consciência Negra" },
    { md: "12-25", name: "Natal" }
  ].map((item) => ({
    date: `${year}-${item.md}`,
    name: item.name,
    scope: "national",
    kind: "holiday"
  }));

  const movable = [
    { date: toIsoDate(addDays(easter, -47)), name: "Carnaval (Segunda-feira)", scope: "national", kind: "optional" },
    { date: toIsoDate(addDays(easter, -46)), name: "Carnaval (Terça-feira)", scope: "national", kind: "optional" },
    { date: toIsoDate(addDays(easter, -2)), name: "Sexta-feira Santa", scope: "national", kind: "holiday" },
    { date: toIsoDate(addDays(easter, 60)), name: "Corpus Christi", scope: "national", kind: "optional" }
  ];

  return [...fixed, ...movable].sort((a, b) => a.date.localeCompare(b.date));
}

function getStateHolidays(year, stateCode) {
  return (STATE_HOLIDAY_RULES[stateCode] || []).map((item) => ({
    date: `${year}-${item.md}`,
    name: item.name,
    scope: "state",
    kind: "holiday"
  }));
}

function buildHolidayMap(holidays) {
  const map = new Map();
  holidays.forEach((holiday) => {
    if (!map.has(holiday.date)) {
      map.set(holiday.date, []);
    }
    map.get(holiday.date).push(holiday);
  });
  return map;
}

function getVisibleMonths() {
  const list = [];
  const end = viewState.startMonth + viewState.visibleMonths;
  for (let month = viewState.startMonth; month < end; month += 1) {
    list.push(month);
  }
  return list;
}

function getMaxStartMonth() {
  return Math.max(0, 12 - viewState.visibleMonths);
}

function updateRangeControls() {
  const start = viewState.startMonth;
  const end = start + viewState.visibleMonths - 1;

  ui.prevRangeButton.disabled = start <= 0;
  ui.nextRangeButton.disabled = end >= 11;

  if (viewState.visibleMonths === 12) {
    ui.rangeLabel.textContent = "Ano completo";
  } else if (viewState.visibleMonths === 1) {
    ui.rangeLabel.textContent = MONTHS[start];
  } else {
    ui.rangeLabel.textContent = `${MONTHS[start]} - ${MONTHS[end]}`;
  }
}

function animateCalendarsBeforeRender() {
  ui.nationalCalendar.classList.add("updating");
  ui.stateCalendar.classList.add("updating");
}

function animateCalendarsAfterRender() {
  requestAnimationFrame(() => {
    ui.nationalCalendar.classList.remove("updating");
    ui.stateCalendar.classList.remove("updating");
  });
}

function createMonthCard(year, monthIndex, holidayMap) {
  const card = document.createElement("article");
  card.className = "month-card";
  card.style.animationDelay = `${monthIndex * 45}ms`;

  const title = document.createElement("h3");
  title.textContent = `${MONTHS[monthIndex]} ${year}`;
  card.appendChild(title);

  const table = document.createElement("table");
  table.className = "month-table";

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  WEEKDAYS.forEach((day) => {
    const th = document.createElement("th");
    th.textContent = day;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  const firstDay = new Date(year, monthIndex, 1);
  const firstWeekDay = firstDay.getDay();
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const today = new Date();

  let currentDay = 1;

  for (let week = 0; week < 6; week += 1) {
    const row = document.createElement("tr");

    for (let weekday = 0; weekday < 7; weekday += 1) {
      const cell = document.createElement("td");

      if ((week === 0 && weekday < firstWeekDay) || currentDay > totalDays) {
        cell.className = "empty";
      } else {
        const isoDate = `${year}-${pad2(monthIndex + 1)}-${pad2(currentDay)}`;
        const holidays = holidayMap.get(isoDate) || [];

        cell.textContent = String(currentDay);

        if (weekday === 0 || weekday === 6) {
          cell.classList.add("weekend");
        }

        if (
          today.getFullYear() === year &&
          today.getMonth() === monthIndex &&
          today.getDate() === currentDay
        ) {
          cell.classList.add("today");
        }

        if (holidays.length > 0) {
          cell.classList.add("holiday");
          const hasState = holidays.some((h) => h.scope === "state");
          const hasOptional = holidays.some((h) => h.kind === "optional");

          if (hasState) {
            cell.classList.add("state-day");
          } else if (hasOptional) {
            cell.classList.add("optional-day");
          } else {
            cell.classList.add("national-day");
          }

          cell.title = holidays.map((h) => h.name).join(" • ");
        }

        currentDay += 1;
      }

      row.appendChild(cell);
    }

    tbody.appendChild(row);

    if (currentDay > totalDays) {
      break;
    }
  }

  table.appendChild(tbody);
  card.appendChild(table);

  const note = document.createElement("p");
  note.className = "day-note";
  const monthPrefix = `${year}-${pad2(monthIndex + 1)}-`;
  const monthEvents = Array.from(holidayMap.keys())
    .filter((date) => date.startsWith(monthPrefix))
    .sort((a, b) => a.localeCompare(b))
    .flatMap((date) => holidayMap.get(date).map((h) => `${date.slice(8, 10)}: ${h.name}`));

  if (monthEvents.length > 0) {
    monthEvents.forEach((event, index) => {
      note.appendChild(document.createTextNode(event));
      if (index < monthEvents.length - 1) {
        note.appendChild(document.createElement("br"));
      }
    });
  } else {
    note.textContent = "Sem eventos cadastrados.";
  }
  card.appendChild(note);

  return card;
}

function renderHolidayList(target, holidays, emptyText) {
  target.innerHTML = "";

  if (holidays.length === 0) {
    const li = document.createElement("li");
    li.textContent = emptyText;
    target.appendChild(li);
    return;
  }

  holidays.forEach((holiday) => {
    const li = document.createElement("li");
    const left = document.createElement("span");
    left.textContent = `${formatDate(holiday.date)} - ${holiday.name}`;

    const tag = document.createElement("span");
    tag.className = `tag ${holiday.scope === "state" ? "state" : holiday.kind === "optional" ? "optional" : "national"}`;
    tag.textContent = holiday.scope === "state" ? "Estadual" : holiday.kind === "optional" ? "Facultativo" : "Nacional";

    li.appendChild(left);
    li.appendChild(tag);
    target.appendChild(li);
  });
}

function renderCalendarGrid(container, year, holidays) {
  container.innerHTML = "";
  const holidayMap = buildHolidayMap(holidays);

  const visible = getVisibleMonths();
  visible.forEach((month) => {
    container.appendChild(createMonthCard(year, month, holidayMap));
  });
}

function renderNationalTab(year) {
  const nationalHolidays = getNationalHolidays(year);
  renderCalendarGrid(ui.nationalCalendar, year, nationalHolidays);
  renderHolidayList(ui.nationalList, nationalHolidays, "Nenhum feriado nacional encontrado.");
}

function renderStateTab(year, stateCode) {
  const national = getNationalHolidays(year);
  const state = getStateHolidays(year, stateCode);
  const all = [...national, ...state].sort((a, b) => a.date.localeCompare(b.date));

  renderCalendarGrid(ui.stateCalendar, year, all);
  renderHolidayList(ui.stateList, state, "Este estado não possui feriado estadual fixo cadastrado.");
  ui.statePanelTitle.textContent = `Feriados Estaduais - ${STATES[stateCode]}`;
}

function setupYearSelect() {
  const baseYear = new Date().getFullYear();
  for (let year = baseYear - 2; year <= baseYear + 6; year += 1) {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = String(year);
    ui.yearSelect.appendChild(option);
  }
  ui.yearSelect.value = "2026";
}

function setupStateSelect() {
  Object.entries(STATES).forEach(([code, name]) => {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = `${name} (${code})`;
    ui.stateSelect.appendChild(option);
  });
  ui.stateSelect.value = "SP";
}

function setupTabs() {
  ui.tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      ui.tabButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      const target = button.dataset.tab;
      ui.nationalTab.classList.toggle("active", target === "national");
      ui.stateTab.classList.toggle("active", target === "state");
    });
  });
}

function setupViewModes() {
  ui.modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      ui.modeButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      viewState.visibleMonths = Number(button.dataset.months);
      viewState.startMonth = Math.min(viewState.startMonth, getMaxStartMonth());
      updateViews();
    });
  });

  ui.prevRangeButton.addEventListener("click", () => {
    viewState.startMonth = Math.max(0, viewState.startMonth - viewState.visibleMonths);
    updateViews();
  });

  ui.nextRangeButton.addEventListener("click", () => {
    viewState.startMonth = Math.min(getMaxStartMonth(), viewState.startMonth + viewState.visibleMonths);
    updateViews();
  });
}

function setupPrint() {
  ui.printButton.addEventListener("click", () => {
    const activeIsNational = ui.nationalTab.classList.contains("active");
    const activeCalendar = activeIsNational ? ui.nationalCalendar : ui.stateCalendar;
    const activeList = activeIsNational ? ui.nationalList : ui.stateList;
    const title = activeIsNational
      ? `Calendário Nacional ${ui.yearSelect.value}`
      : `Calendário Estadual ${STATES[ui.stateSelect.value]} - ${ui.yearSelect.value}`;

    const printableHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; margin: 14px; color: #1e2f40; }
    h1 { margin: 0 0 6px; font-size: 24px; }
    p { margin: 0 0 12px; color: #486177; font-size: 13px; }
    .print-grid { display: grid; grid-template-columns: 2.2fr 1fr; gap: 12px; }
    .calendar-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    .month-card { border: 1px solid #d6dbe2; border-radius: 10px; padding: 8px; break-inside: avoid; }
    .month-card h3 { margin: 0 0 6px; font-size: 16px; }
    .month-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    .month-table thead th { color: #66798a; font-size: 10px; padding-bottom: 2px; }
    .month-table td { text-align: center; height: 24px; font-size: 11px; border-radius: 6px; }
    .month-table td.holiday.national-day { background: rgba(242, 79, 79, 0.17); }
    .month-table td.holiday.state-day { background: rgba(6, 160, 97, 0.16); }
    .month-table td.holiday.optional-day { background: rgba(243, 180, 63, 0.23); }
    .day-note { margin-top: 4px; font-size: 10px; line-height: 1.25; border-top: 1px dashed #d2d9e1; padding-top: 4px; }
    .list-panel { border: 1px solid #d6dbe2; border-radius: 10px; padding: 8px; }
    .list-panel h2 { margin: 0 0 8px; font-size: 16px; }
    .list-panel ul { margin: 0; padding: 0; list-style: none; }
    .list-panel li { display: flex; justify-content: space-between; gap: 8px; border-bottom: 1px solid #e9eef4; padding: 4px 0; font-size: 11px; }
    .list-panel li:last-child { border-bottom: 0; }
    .tag { display: inline-flex; padding: 2px 6px; border-radius: 999px; font-size: 10px; white-space: nowrap; }
    .tag.national { background: rgba(242, 79, 79, 0.14); color: #b52525; }
    .tag.state { background: rgba(6, 160, 97, 0.15); color: #067848; }
    .tag.optional { background: rgba(243, 180, 63, 0.2); color: #8f5f00; }
    @media print { body { margin: 8px; } }
  </style>
</head>
<body>
  <h1>${title}</h1>
  <p>Gerado automaticamente em ${new Date().toLocaleString("pt-BR")}</p>
  <div class="print-grid">
    <section class="calendar-grid">${activeCalendar.innerHTML}</section>
    <aside class="list-panel">
      <h2>${activeIsNational ? "Feriados Nacionais" : `Feriados - ${STATES[ui.stateSelect.value]}`}</h2>
      <ul>${activeList.innerHTML}</ul>
    </aside>
  </div>
</body>
</html>`;

    // Impressão robusta sem abrir nova aba para evitar página em branco.
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    document.body.appendChild(iframe);

    iframe.srcdoc = printableHtml;
    iframe.onload = () => {
      const frameWindow = iframe.contentWindow;
      if (frameWindow) {
        frameWindow.focus();
        frameWindow.print();
      }

      window.setTimeout(() => {
        iframe.remove();
      }, 1400);
    };
  });
}

function updateViews() {
  const year = Number(ui.yearSelect.value);
  const state = ui.stateSelect.value;

  animateCalendarsBeforeRender();
  if (renderTimeoutId !== null) {
    window.clearTimeout(renderTimeoutId);
  }

  renderTimeoutId = window.setTimeout(() => {
    renderNationalTab(year);
    renderStateTab(year, state);
    updateRangeControls();
    animateCalendarsAfterRender();
    renderTimeoutId = null;
  }, 140);
}

function init() {
  setupYearSelect();
  setupStateSelect();
  setupTabs();
  setupViewModes();
  setupPrint();

  ui.yearSelect.addEventListener("change", updateViews);
  ui.stateSelect.addEventListener("change", updateViews);

  updateViews();
}

init();
