/* ========== APP STATE ========== */
const ADMIN_PASSWORD = 'qwer123';
const STORAGE_KEY = 'asmko_roadmap_v3';
const COMPLEXITY_LABELS = ['', 'Легко', 'Обычный', 'Сложный', 'Тяжело', 'Экстремальный'];

let state = {
  role: null,        // 'admin' | 'member' | 'guest'
  userId: null,      // for member: member id; for guest: null
  guestName: '',
  memberName: '',
  theme: 'light',
  meta: { title: 'АСМКО', start: '2026-07-01', end: '2027-04-30' },
  members: [],       // [{id, name, password}, ...]
  phases: []
};

let editingPhaseId = null;
let editingTaskPhaseId = null;
let editingTaskId = null;
let newTaskPhaseId = null;
let tempChecklist = [];
let draggedPhaseId = null;
let draggedTaskInfo = null;
let pendingComplexityTaskInfo = null; // {phaseId, taskId} for complexity modal
let selectedComplexity = 0;

/* ========== SEED DATA ========== */
function getDefaultData() {
  return {
    meta: { title: 'АСМКО', start: '2026-07-01', end: '2027-04-30' },
    members: [],
    phases: [
      {
        id: 'p1', title: 'Аналитика и проектирование', order: 0, deadline: '2026-08-15', expanded: true,
        tasks: [
          { id: 't1', title: 'Анализ ТЗ и сбор требований', description: 'Сбор и систематизация требований из технического задания', status: 'completed', priority: 'high', deadline: '2026-07-15', order: 0, expanded: false, complexity: null, comments: [
            { id: 'c1', text: 'Требования собраны и структурированы.', author: 'Админ' }
          ], checklist: [] },
          { id: 't2', title: 'Проектирование архитектуры', description: 'Проектирование 5-уровневого конвейера обработки данных', status: 'completed', priority: 'high', deadline: '2026-07-25', order: 1, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't3', title: 'Проектирование БД (PostgreSQL)', description: '', status: 'in_progress', priority: 'medium', deadline: '2026-08-01', order: 2, expanded: false, complexity: null, comments: [], checklist: [
            { id: 'cl1', text: 'Схема таблиц', checked: true },
            { id: 'cl2', text: 'Индексы', checked: false },
            { id: 'cl3', text: 'Роли и права', checked: false }
          ] },
          { id: 't4', title: 'Прототипы интерфейсов', description: 'Панель мониторинга и личный кабинет оператора', status: 'not_started', priority: 'medium', deadline: '2026-08-10', order: 3, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't5', title: 'Утверждение плана-графика', description: '', status: 'not_started', priority: 'low', deadline: '2026-08-15', order: 4, expanded: false, complexity: null, comments: [], checklist: [] }
        ]
      },
      {
        id: 'p2', title: 'Разработка ИИ-модулей', order: 1, deadline: '2026-10-30', expanded: false,
        tasks: [
          { id: 't6', title: 'Уровень 1: Диаризация спикеров', description: 'pyannote community-1 или аналог. Разделение речи оператора и заявителя.', status: 'not_started', priority: 'high', deadline: '2026-09-10', order: 0, expanded: false, complexity: null, comments: [
            { id: 'c2', text: 'Рассматриваем pyannote community-1.', author: 'Иван' }
          ], checklist: [] },
          { id: 't7', title: 'Уровень 2: Транскрибация (STT)', description: 'GigaAM-v3. Преобразование аудио в текст с пунктуацией.', status: 'not_started', priority: 'high', deadline: '2026-09-30', order: 1, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't8', title: 'Уровень 3: Анализ эмоций', description: 'GigaAM Emotion / Aniemore. Выявление негатива и конфликтов.', status: 'not_started', priority: 'medium', deadline: '2026-10-10', order: 2, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't9', title: 'Уровень 4: Просодический анализ', description: 'Темп, паузы, интонация, громкость, признаки стресса.', status: 'not_started', priority: 'medium', deadline: '2026-10-20', order: 3, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't10', title: 'Уровень 5: Интеллектуальный анализ (LLM)', description: 'Комплексная оценка качества, резюмирование, рекомендации.', status: 'not_started', priority: 'high', deadline: '2026-10-30', order: 4, expanded: false, complexity: null, comments: [], checklist: [] }
        ]
      },
      {
        id: 'p3', title: 'Разработка backend', order: 2, deadline: '2026-12-15', expanded: false,
        tasks: [
          { id: 't11', title: 'Интеграция с источниками данных', description: 'ВАТС, Авантелеком, ACD — получение аудио и метаданных.', status: 'not_started', priority: 'high', deadline: '2026-11-05', order: 0, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't12', title: 'Семантический поиск', description: 'Поиск по транскриптам, ключевым словам, фильтрация.', status: 'not_started', priority: 'medium', deadline: '2026-11-15', order: 1, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't13', title: 'Выявление инцидентов', description: 'Нецензурная лексика, угрозы, мошенничество, утечка данных.', status: 'not_started', priority: 'high', deadline: '2026-11-25', order: 2, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't14', title: 'Расчёт KPI', description: 'QA, SL, ASA, AHT, FCR, CSAT, NPS.', status: 'not_started', priority: 'medium', deadline: '2026-12-01', order: 3, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't15', title: 'Контроль качества', description: 'Автоматическая оценка по чек-листам и скриптам.', status: 'not_started', priority: 'medium', deadline: '2026-12-08', order: 4, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't16', title: 'Рекомендации ИИ', description: 'Персонализированные рекомендации для операторов.', status: 'not_started', priority: 'low', deadline: '2026-12-15', order: 5, expanded: false, complexity: null, comments: [], checklist: [] }
        ]
      },
      {
        id: 'p4', title: 'Разработка frontend', order: 3, deadline: '2027-02-15', expanded: false,
        tasks: [
          { id: 't17', title: 'Главный дашборд', description: 'Ключевые метрики для руководителя и администратора.', status: 'not_started', priority: 'high', deadline: '2026-12-30', order: 0, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't18', title: 'Раздел «Все звонки»', description: 'Просмотр звонков с фильтрацией и сортировкой.', status: 'not_started', priority: 'medium', deadline: '2027-01-10', order: 1, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't19', title: 'Раздел «Операторы»', description: 'Аналитика по каждому оператору.', status: 'not_started', priority: 'medium', deadline: '2027-01-20', order: 2, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't20', title: 'Раздел «Инциденты» и «Отчёты»', description: '', status: 'not_started', priority: 'medium', deadline: '2027-01-31', order: 3, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't21', title: 'Личный кабинет оператора', description: 'Мои звонки, аналитика, рекомендации, рейтинг.', status: 'not_started', priority: 'high', deadline: '2027-02-10', order: 4, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't22', title: 'Адаптивная вёрстка', description: 'Полировка UI/UX для всех устройств.', status: 'not_started', priority: 'medium', deadline: '2027-02-15', order: 5, expanded: false, complexity: null, comments: [], checklist: [] }
        ]
      },
      {
        id: 'p5', title: 'Интеграция и тестирование', order: 4, deadline: '2027-03-30', expanded: false,
        tasks: [
          { id: 't23', title: 'Интеграционное тестирование', description: 'Сквозное тестирование конвейера ИИ.', status: 'not_started', priority: 'high', deadline: '2027-03-01', order: 0, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't24', title: 'Нагрузочное тестирование', description: '', status: 'not_started', priority: 'medium', deadline: '2027-03-10', order: 1, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't25', title: 'Аудит безопасности', description: '152-ФЗ, 149-ФЗ, требования РЦИТ.', status: 'not_started', priority: 'high', deadline: '2027-03-20', order: 2, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't26', title: 'Аутентификация и авторизация', description: '3 роли: Администратор, Руководитель, Оператор.', status: 'not_started', priority: 'high', deadline: '2027-03-25', order: 3, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't27', title: 'Исправление дефектов', description: '', status: 'not_started', priority: 'medium', deadline: '2027-03-30', order: 4, expanded: false, complexity: null, comments: [], checklist: [] }
        ]
      },
      {
        id: 'p6', title: 'Внедрение и обучение', order: 5, deadline: '2027-04-30', expanded: false,
        tasks: [
          { id: 't28', title: 'Развертывание в контуре РЦИТ', description: '', status: 'not_started', priority: 'high', deadline: '2027-04-10', order: 0, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't29', title: 'Миграция данных', description: 'Настройка интеграций с телефониями.', status: 'not_started', priority: 'medium', deadline: '2027-04-17', order: 1, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't30', title: 'Обучение руководителей', description: '', status: 'not_started', priority: 'medium', deadline: '2027-04-24', order: 2, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't31', title: 'Обучение операторов', description: '', status: 'not_started', priority: 'medium', deadline: '2027-04-28', order: 3, expanded: false, complexity: null, comments: [], checklist: [] },
          { id: 't32', title: 'Приёмо-сдаточные испытания', description: 'Ввод в эксплуатацию.', status: 'not_started', priority: 'high', deadline: '2027-04-30', order: 4, expanded: false, complexity: null, comments: [], checklist: [] }
        ]
      }
    ]
  };
}

/* ========== HELPERS ========== */
function uid() { return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7); }
function esc(str) { if (!str) return ''; const d = document.createElement('div'); d.textContent = str; return d.innerHTML; }
function formatDate(d) { if (!d) return ''; const p = d.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
function statusLabel(s) { return { not_started:'Не начато', in_progress:'В работе', testing:'Тестируется', paused:'Приостановлено', completed:'Завершён' }[s] || s; }
function priorityLabel(p) { return { low:'Низкий', medium:'Средний', high:'Высокий' }[p] || p; }
function getPhaseProgress(phase) { if (!phase.tasks.length) return 0; return Math.round((phase.tasks.filter(t => t.status === 'completed').length / phase.tasks.length) * 100); }
function getAllTasks() { return state.phases.flatMap(p => p.tasks); }
function isAdmin() { return state.role === 'admin'; }
function isMember() { return state.role === 'member'; }
function isEditor() { return isAdmin() || isMember(); }
function currentUser() { if (isAdmin()) return 'Админ'; if (isMember()) return state.memberName; return state.guestName; }

function toast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = 'toast ' + type; el.textContent = msg;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}
function editorOnly(fn) { return function(e) { if (!isEditor()) { toast('Нет прав для этого действия', 'error'); return; } fn(e); }; }

/* ========== STORAGE ========== */
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    meta: state.meta, phases: state.phases, theme: state.theme, members: state.members
  }));
}
function load() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const d = JSON.parse(raw);
      state.meta = d.meta || getDefaultData().meta;
      state.phases = d.phases || getDefaultData().phases;
      state.theme = d.theme || 'light';
      state.members = d.members || [];
      return true;
    } catch(e) { return false; }
  }
  return false;
}

/* ========== RENDER ========== */
function render() { renderHeader(); renderOverallProgress(); renderPhases(); applyTheme(); applyRole(); }

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const icon = document.getElementById('themeIcon');
  icon.innerHTML = state.theme === 'dark'
    ? '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>'
    : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
}

function applyRole() {
  document.querySelectorAll('.editor-only').forEach(el => {
    el.classList.toggle('hidden', !isEditor());
  });
  const badge = document.getElementById('roleBadge');
  if (isAdmin()) { badge.textContent = 'Администратор'; badge.className = 'role-badge admin'; }
  else if (isMember()) { badge.textContent = 'Участник: ' + state.memberName; badge.className = 'role-badge member'; }
  else { badge.textContent = 'Гость: ' + state.guestName; badge.className = 'role-badge guest'; }
}

function renderHeader() { document.getElementById('projectTitle').textContent = state.meta.title; }

function renderOverallProgress() {
  const allTasks = getAllTasks();
  const total = allTasks.length;
  const completed = allTasks.filter(t => t.status === 'completed').length;
  const pct = total ? Math.round((completed / total) * 100) : 0;
  document.getElementById('overallPercent').textContent = pct + '%';
  document.getElementById('overallBar').style.width = pct + '%';
  document.getElementById('phaseCount').textContent = state.phases.length;
  document.getElementById('taskTotal').textContent = total;
  document.getElementById('countPaused').textContent = allTasks.filter(t => t.status === 'paused').length;
  document.getElementById('countNotStarted').textContent = allTasks.filter(t => t.status === 'not_started').length;
  document.getElementById('countInProgress').textContent = allTasks.filter(t => t.status === 'in_progress').length;
  document.getElementById('countTesting').textContent = allTasks.filter(t => t.status === 'testing').length;
  document.getElementById('countCompleted').textContent = completed;
  // Date progress
  renderDateProgress();
}

function renderDateProgress() {
  const s = state.meta.start, e = state.meta.end;
  const label = document.getElementById('dateRangeLabel');
  const pctLabel = document.getElementById('datePctLabel');
  const bar = document.getElementById('dateBar');
  if (!s || !e) { label.textContent = '—'; pctLabel.textContent = ''; bar.style.width = '0%'; return; }
  label.textContent = formatDate(s) + ' — ' + formatDate(e);
  const start = new Date(s + 'T00:00:00').getTime();
  const end = new Date(e + 'T00:00:00').getTime();
  const now = Date.now();
  const total = end - start;
  if (total <= 0) { pctLabel.textContent = '—'; bar.style.width = '0%'; return; }
  const elapsed = Math.max(0, Math.min(now - start, total));
  const pct = Math.round((elapsed / total) * 100);
  pctLabel.textContent = pct + '%';
  pctLabel.style.color = dateProgressColor(pct);
  bar.style.width = pct + '%';
  bar.style.backgroundColor = dateProgressColor(pct);
}

function dateProgressColor(pct) {
  // 0% = dark green #166534, 100% = red #dc2626
  const r = Math.round(22 + (220 - 22) * pct / 100);
  const g = Math.round(101 + (38 - 101) * pct / 100);
  const b = Math.round(52 + (38 - 52) * pct / 100);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function renderPhases() {
  const container = document.getElementById('phasesList');
  container.innerHTML = '';
  const sorted = [...state.phases].sort((a, b) => a.order - b.order);
  sorted.forEach(phase => {
    const progress = getPhaseProgress(phase);
    const card = document.createElement('div');
    card.className = 'phase-card' + (phase.expanded ? ' expanded' : '');
    card.dataset.phaseId = phase.id;

    // Phase drop zone
    card.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; });
    card.addEventListener('dragenter', e => { e.preventDefault(); if (draggedPhaseId && card.dataset.phaseId !== draggedPhaseId) card.classList.add('drag-over-phase'); });
    card.addEventListener('dragleave', () => card.classList.remove('drag-over-phase'));
    card.addEventListener('drop', e => { e.preventDefault(); card.classList.remove('drag-over-phase'); const dt = e.dataTransfer.getData('text/plain'); if (dt.startsWith('phase:') && draggedPhaseId && draggedPhaseId !== card.dataset.phaseId) reorderPhases(draggedPhaseId, card.dataset.phaseId); });

    card.innerHTML = `
      <div class="phase-header">
        <div class="phase-header-left" draggable="true">
          <span class="phase-drag-handle" title="Перетащить">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>
          </span>
          <span class="phase-title">${esc(phase.title)}</span>
          ${phase.deadline ? '<span class="phase-deadline">до ' + formatDate(phase.deadline) + '</span>' : ''}
        </div>
        <div class="phase-header-right">
          <div class="phase-progress-bar"><div class="phase-progress-fill" style="width:${progress}%"></div></div>
          <span class="phase-progress-text">${progress}%</span>
          <button class="btn-icon-sm phase-edit-btn editor-only" data-phase-id="${phase.id}" title="Редактировать этап">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="phase-chevron" data-phase-id="${phase.id}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </div>
      </div>
      <div class="phase-body">
        <div class="phase-tasks">
          ${renderTasks(phase)}
          <button class="add-task-btn editor-only" data-phase-id="${phase.id}">+ Добавить задачу</button>
        </div>
      </div>`;
    container.appendChild(card);

    // Phase drag start — only on the left (drag handle area)
    const left = card.querySelector('.phase-header-left');
    left.addEventListener('dragstart', e => {
      draggedPhaseId = phase.id; draggedTaskInfo = null;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', 'phase:' + phase.id);
    });
    left.addEventListener('dragend', () => { draggedPhaseId = null; });
  });

  container.querySelectorAll('.phase-chevron').forEach(btn => btn.addEventListener('click', () => togglePhase(btn.dataset.phaseId)));
  container.querySelectorAll('.phase-edit-btn').forEach(btn => btn.addEventListener('click', editorOnly(() => openPhaseModal(btn.dataset.phaseId))));
  container.querySelectorAll('.add-task-btn').forEach(btn => btn.addEventListener('click', editorOnly(() => openAddTaskModal(btn.dataset.phaseId))));
  bindTaskEvents(container);
}

function renderTasks(phase) {
  return [...phase.tasks].sort((a, b) => a.order - b.order).map(t => renderSingleTask(phase.id, t)).join('');
}

function renderStars(complexity) {
  if (!complexity) return '';
  let html = '<span class="task-complexity" title="' + COMPLEXITY_LABELS[complexity] + '">';
  for (let i = 1; i <= 5; i++) html += '<span class="' + (i <= complexity ? 'star-on' : 'star-off') + '">&#9733;</span>';
  html += '</span>';
  return html;
}

function renderSingleTask(phaseId, task) {
  const cc = (task.comments || []).length;
  const clDone = (task.checklist || []).filter(c => c.checked).length;
  const clTotal = (task.checklist || []).length;
  const user = currentUser();

  let checklistHtml = '';
  if (clTotal > 0) {
    checklistHtml = '<div class="task-checklist">' + (task.checklist || []).map(cl =>
      '<div class="checklist-item ' + (cl.checked ? 'checked' : '') + '">' +
      '<input type="checkbox" ' + (cl.checked ? 'checked' : '') + ' data-task-id="' + task.id + '" data-cl-id="' + cl.id + '" class="cl-check">' +
      '<span>' + esc(cl.text) + '</span></div>'
    ).join('') + '<span style="font-size:0.78rem;color:var(--text-muted)">' + clDone + '/' + clTotal + '</span></div>';
  }

  let commentsHtml = '<div class="comments-section"><button class="comments-toggle ' + (cc ? 'has-comments' : '') + '" data-task-id="' + task.id + '" data-phase-id="' + phaseId + '">' +
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
    ' Комментарии <span class="badge">' + cc + '</span></button>' +
    '<div class="comments-list hidden" id="comments-' + task.id + '">' +
    (task.comments || []).map(c => {
      const canDel = isAdmin() || c.author === user;
      return '<div class="comment-item"><div class="comment-header"><span class="comment-author">' + esc(c.author) + '</span>' +
        (canDel ? '<button class="comment-delete" data-task-id="' + task.id + '" data-phase-id="' + phaseId + '" data-comment-id="' + c.id + '" title="Удалить">&times;</button>' : '') +
        '</div><div class="comment-text">' + esc(c.text) + '</div></div>';
    }).join('') +
    '<div class="comment-input-row"><input type="text" placeholder="Написать комментарий..." id="comment-input-' + task.id + '" data-task-id="' + task.id + '" data-phase-id="' + phaseId + '">' +
    '<button class="btn btn-small btn-primary comment-send-btn" data-task-id="' + task.id + '" data-phase-id="' + phaseId + '">></button></div></div></div>';

  return '<div class="task-card ' + (task.expanded ? 'expanded' : '') + '" data-status="' + task.status + '" data-task-id="' + task.id + '" data-phase-id="' + phaseId + '" draggable="true">' +
    '<div class="task-header">' +
    '<span class="task-drag-handle" title="Перетащить"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/></svg></span>' +
    '<div class="task-info"><div class="task-title-row"><span class="task-title">' + esc(task.title) + '</span>' +
    '<span class="task-priority ' + task.priority + '">' + priorityLabel(task.priority) + '</span>' +
    renderStars(task.complexity) +
    '</div><div class="task-meta"><span class="task-status-badge ' + task.status + '">' + statusLabel(task.status) + '</span>' +
    (task.deadline ? '<span>до ' + formatDate(task.deadline) + '</span>' : '') +
    '</div></div>' +
    '<div class="task-actions">' +
    '<button class="btn-icon-sm task-edit-btn editor-only" data-task-id="' + task.id + '" data-phase-id="' + phaseId + '" title="Редактировать"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>' +
    '<button class="task-collapse-btn" data-task-id="' + task.id + '" data-phase-id="' + phaseId + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg></button>' +
    '</div></div>' +
    '<div class="task-detail ' + (task.expanded ? '' : 'hidden') + '"><div class="task-detail-inner">' +
    (task.description ? '<div class="task-desc">' + esc(task.description) + '</div>' : '') +
    checklistHtml + commentsHtml +
    '</div></div></div>';
}

/* ========== BIND TASK EVENTS ========== */
function bindTaskEvents(container) {
  container.querySelectorAll('.task-card[draggable]').forEach(el => {
    el.addEventListener('dragstart', e => {
      draggedTaskInfo = { phaseId: el.dataset.phaseId, taskId: el.dataset.taskId };
      draggedPhaseId = null;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', 'task:' + el.dataset.phaseId + ':' + el.dataset.taskId);
      el.style.opacity = '0.4';
    });
    el.addEventListener('dragend', () => { draggedTaskInfo = null; el.style.opacity = '1'; document.querySelectorAll('.task-card.drag-over-task').forEach(x => x.classList.remove('drag-over-task')); });
    el.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; el.classList.add('drag-over-task'); });
    el.addEventListener('dragleave', () => el.classList.remove('drag-over-task'));
    el.addEventListener('drop', e => {
      e.preventDefault(); e.stopPropagation(); el.classList.remove('drag-over-task');
      if (draggedTaskInfo && draggedTaskInfo.taskId !== el.dataset.taskId) reorderTask(draggedTaskInfo.phaseId, draggedTaskInfo.taskId, el.dataset.phaseId, el.dataset.taskId);
    });
  });
  container.querySelectorAll('.task-edit-btn').forEach(btn => btn.addEventListener('click', editorOnly(() => openTaskModal(btn.dataset.phaseId, btn.dataset.taskId))));
  container.querySelectorAll('.task-collapse-btn').forEach(btn => btn.addEventListener('click', () => toggleTask(btn.dataset.phaseId, btn.dataset.taskId)));
  container.querySelectorAll('.comments-toggle').forEach(btn => btn.addEventListener('click', () => document.getElementById('comments-' + btn.dataset.taskId).classList.toggle('hidden')));
  container.querySelectorAll('.comment-send-btn').forEach(btn => btn.addEventListener('click', () => addComment(btn.dataset.phaseId, btn.dataset.taskId)));
  container.querySelectorAll('.comment-input-row input').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') addComment(inp.dataset.phaseId, inp.dataset.taskId); }));
  container.querySelectorAll('.comment-delete').forEach(btn => btn.addEventListener('click', () => deleteComment(btn.dataset.phaseId, btn.dataset.taskId, btn.dataset.commentId)));
  container.querySelectorAll('.cl-check').forEach(cb => cb.addEventListener('change', () => toggleChecklist(cb.dataset.taskId, cb.dataset.clId)));
}

/* ========== PHASE DND ========== */
function reorderPhases(fromId, toId) {
  if (!isEditor()) { toast('Нет прав', 'error'); return; }
  const phases = state.phases.sort((a, b) => a.order - b.order);
  const fi = phases.findIndex(p => p.id === fromId), ti = phases.findIndex(p => p.id === toId);
  if (fi < 0 || ti < 0) return;
  const [moved] = phases.splice(fi, 1);
  phases.splice(ti, 0, moved);
  phases.forEach((p, i) => p.order = i);
  save(); render();
}

/* ========== TASK DND ========== */
function reorderTask(fromPhaseId, fromTaskId, toPhaseId, toTaskId) {
  if (!isEditor()) { toast('Нет прав', 'error'); return; }
  const fp = state.phases.find(p => p.id === fromPhaseId), tp = state.phases.find(p => p.id === toPhaseId);
  if (!fp || !tp) return;
  const ft = fp.tasks.sort((a, b) => a.order - b.order);
  const fi = ft.findIndex(t => t.id === fromTaskId);
  const [moved] = ft.splice(fi, 1);
  if (fromPhaseId === toPhaseId) { const ti = ft.findIndex(t => t.id === toTaskId); ft.splice(ti, 0, moved); ft.forEach((t, i) => t.order = i); fp.tasks = ft; }
  else { ft.forEach((t, i) => t.order = i); fp.tasks = ft; const tt = tp.tasks.sort((a, b) => a.order - b.order); const ti = tt.findIndex(t => t.id === toTaskId); tt.splice(ti, 0, moved); tt.forEach((t, i) => t.order = i); tp.tasks = tt; }
  save(); render();
}

/* ========== TOGGLE ========== */
function togglePhase(id) { const p = state.phases.find(x => x.id === id); if (p) { p.expanded = !p.expanded; save(); render(); } }
function toggleTask(pid, tid) { const p = state.phases.find(x => x.id === pid); if (p) { const t = p.tasks.find(x => x.id === tid); if (t) { t.expanded = !t.expanded; save(); render(); } } }

/* ========== COMMENTS ========== */
function addComment(phaseId, taskId) {
  const input = document.getElementById('comment-input-' + taskId);
  const text = input.value.trim(); if (!text) return;
  const phase = state.phases.find(p => p.id === phaseId); if (!phase) return;
  const task = phase.tasks.find(t => t.id === taskId); if (!task) return;
  if (!task.comments) task.comments = [];
  task.comments.push({ id: uid(), text, author: currentUser() });
  save(); render(); toast('Комментарий добавлен', 'success');
}

function deleteComment(phaseId, taskId, commentId) {
  const phase = state.phases.find(p => p.id === phaseId); if (!phase) return;
  const task = phase.tasks.find(t => t.id === taskId); if (!task) return;
  const c = (task.comments || []).find(x => x.id === commentId); if (!c) return;
  const user = currentUser();
  if (isAdmin() || c.author === user) { task.comments = task.comments.filter(x => x.id !== commentId); save(); render(); toast('Комментарий удалён', 'info'); }
  else { toast('Можно удалять только свои комментарии', 'error'); }
}

/* ========== CHECKLIST ========== */
function toggleChecklist(taskId, clId) {
  for (const p of state.phases) { const t = p.tasks.find(x => x.id === taskId); if (t && t.checklist) { const c = t.checklist.find(x => x.id === clId); if (c) { c.checked = !c.checked; save(); render(); return; } } }
}

/* ========== PHASE MODAL ========== */
function openPhaseModal(phaseId) {
  editingPhaseId = phaseId;
  const p = state.phases.find(x => x.id === phaseId); if (!p) return;
  document.getElementById('phaseModalTitle').textContent = 'Редактировать этап';
  document.getElementById('phaseName').value = p.title;
  document.getElementById('phaseDeadline').value = p.deadline || '';
  document.getElementById('phaseModal').classList.remove('hidden');
}
function closePhaseModal() { editingPhaseId = null; document.getElementById('phaseModal').classList.add('hidden'); }
function savePhase() {
  const p = state.phases.find(x => x.id === editingPhaseId); if (!p) return;
  p.title = document.getElementById('phaseName').value.trim() || p.title;
  p.deadline = document.getElementById('phaseDeadline').value;
  save(); render(); closePhaseModal(); toast('Этап сохранён', 'success');
}
function deletePhase() {
  state.phases = state.phases.filter(p => p.id !== editingPhaseId);
  state.phases.sort((a, b) => a.order - b.order).forEach((p, i) => p.order = i);
  save(); render(); closePhaseModal(); toast('Этап удалён', 'info');
}
function addPhase() {
  if (!isEditor()) { toast('Нет прав', 'error'); return; }
  state.phases.push({ id: uid(), title: 'Новый этап', order: state.phases.length, deadline: '', expanded: true, tasks: [] });
  save(); render(); toast('Этап добавлен', 'success');
}

/* ========== TASK MODAL ========== */
function openTaskModal(phaseId, taskId) {
  editingTaskPhaseId = phaseId; editingTaskId = taskId;
  const p = state.phases.find(x => x.id === phaseId); if (!p) return;
  const t = p.tasks.find(x => x.id === taskId); if (!t) return;
  document.getElementById('taskModalTitle').textContent = 'Редактировать задачу';
  document.getElementById('taskName').value = t.title;
  document.getElementById('taskDesc').value = t.description || '';
  document.getElementById('taskPriority').value = t.priority;
  document.getElementById('taskStatus').value = t.status;
  document.getElementById('taskDeadline').value = t.deadline || '';
  tempChecklist = (t.checklist || []).map(c => ({ ...c }));
  renderChecklistModal();
  document.getElementById('taskModal').classList.remove('hidden');
}
function closeTaskModal() { editingTaskPhaseId = null; editingTaskId = null; tempChecklist = []; document.getElementById('taskModal').classList.add('hidden'); }

function saveTask() {
  const p = state.phases.find(x => x.id === editingTaskPhaseId); if (!p) return;
  const t = p.tasks.find(x => x.id === editingTaskId); if (!t) return;
  const newStatus = document.getElementById('taskStatus').value;
  t.title = document.getElementById('taskName').value.trim() || t.title;
  t.description = document.getElementById('taskDesc').value.trim();
  t.priority = document.getElementById('taskPriority').value;
  t.deadline = document.getElementById('taskDeadline').value;
  t.checklist = tempChecklist.filter(c => c.text.trim());

  // If completing and no complexity yet — show complexity modal
  if (newStatus === 'completed' && !t.complexity && isEditor()) {
    t.status = newStatus; save(); render(); closeTaskModal();
    pendingComplexityTaskInfo = { phaseId: editingTaskPhaseId, taskId: editingTaskId };
    openComplexityModal(); return;
  }

  t.status = newStatus;
  save(); render(); closeTaskModal(); toast('Задача сохранена', 'success');
}
function deleteTask() {
  const p = state.phases.find(x => x.id === editingTaskPhaseId); if (!p) return;
  p.tasks = p.tasks.filter(t => t.id !== editingTaskId);
  p.tasks.sort((a, b) => a.order - b.order).forEach((t, i) => t.order = i);
  save(); render(); closeTaskModal(); toast('Задача удалена', 'info');
}
function renderChecklistModal() {
  document.getElementById('checklistContainer').innerHTML = tempChecklist.map((cl, i) =>
    '<div class="checklist-item ' + (cl.checked ? 'checked' : '') + '">' +
    '<input type="checkbox" ' + (cl.checked ? 'checked' : '') + ' onchange="tempChecklist[' + i + '].checked=this.checked">' +
    '<span>' + esc(cl.text) + '</span>' +
    '<button class="checklist-remove" style="opacity:1" onclick="tempChecklist.splice(' + i + ',1);renderChecklistModal()">&times;</button></div>'
  ).join('');
}
function addChecklistItem() {
  const input = document.getElementById('checklistInput');
  const text = input.value.trim(); if (!text) return;
  tempChecklist.push({ id: uid(), text, checked: false });
  input.value = ''; renderChecklistModal();
}

/* ========== ADD TASK MODAL ========== */
function openAddTaskModal(phaseId) {
  newTaskPhaseId = phaseId;
  document.getElementById('newTaskName').value = '';
  document.getElementById('newTaskDesc').value = '';
  document.getElementById('newTaskPriority').value = 'medium';
  document.getElementById('newTaskDeadline').value = '';
  document.getElementById('addTaskModal').classList.remove('hidden');
}
function closeAddTaskModal() { newTaskPhaseId = null; document.getElementById('addTaskModal').classList.add('hidden'); }
function saveNewTask() {
  const p = state.phases.find(x => x.id === newTaskPhaseId); if (!p) return;
  p.tasks.push({ id: uid(), title: document.getElementById('newTaskName').value.trim() || 'Новая задача', description: document.getElementById('newTaskDesc').value.trim(), status: 'not_started', priority: document.getElementById('newTaskPriority').value, deadline: document.getElementById('newTaskDeadline').value, order: p.tasks.length, expanded: false, complexity: null, comments: [], checklist: [] });
  save(); render(); closeAddTaskModal(); toast('Задача добавлена', 'success');
}

/* ========== COMPLEXITY MODAL ========== */
function openComplexityModal() {
  selectedComplexity = 0;
  document.getElementById('starLabel').textContent = '—';
  document.querySelectorAll('#starRating .star').forEach(s => s.classList.remove('active'));
  document.getElementById('complexityModal').classList.remove('hidden');
}
function closeComplexityModal() { document.getElementById('complexityModal').classList.add('hidden'); pendingComplexityTaskInfo = null; }
function saveComplexity() {
  if (!pendingComplexityTaskInfo || selectedComplexity < 1) { toast('Выберите уровень сложности', 'error'); return; }
  const p = state.phases.find(x => x.id === pendingComplexityTaskInfo.phaseId);
  if (p) { const t = p.tasks.find(x => x.id === pendingComplexityTaskInfo.taskId); if (t) { t.complexity = selectedComplexity; save(); } }
  closeComplexityModal(); render(); toast('Сложность: ' + COMPLEXITY_LABELS[selectedComplexity], 'success');
}
function skipComplexity() { closeComplexityModal(); render(); }

/* ========== SETTINGS MODAL ========== */
function openSettings() {
  document.getElementById('settingsTitle').value = state.meta.title;
  document.getElementById('settingsStart').value = state.meta.start || '';
  document.getElementById('settingsEnd').value = state.meta.end || '';
  document.getElementById('membersSection').classList.toggle('hidden', !isAdmin());
  if (isAdmin()) renderMembersList();
  document.getElementById('settingsModal').classList.remove('hidden');
}
function closeSettings() { document.getElementById('settingsModal').classList.add('hidden'); }
function saveSettings() {
  state.meta.title = document.getElementById('settingsTitle').value.trim() || 'АСМКО';
  state.meta.start = document.getElementById('settingsStart').value;
  state.meta.end = document.getElementById('settingsEnd').value;
  // Save member edits from the list
  if (isAdmin()) {
    document.querySelectorAll('.member-row').forEach(row => {
      const mid = row.dataset.memberId;
      const m = state.members.find(x => x.id === mid);
      if (m) { m.name = row.querySelector('.me-name').value.trim() || m.name; m.password = row.querySelector('.me-pass').value || m.password; }
    });
  }
  save(); render(); closeSettings(); toast('Настройки сохранены', 'success');
}

/* ========== MEMBERS ========== */
function renderMembersList() {
  const list = document.getElementById('membersList');
  if (!state.members.length) { list.innerHTML = '<p style="font-size:0.83rem;color:var(--text-muted);">Нет участников</p>'; return; }
  list.innerHTML = state.members.map(m =>
    '<div class="member-row" data-member-id="' + m.id + '">' +
    '<input type="text" class="me-name" value="' + esc(m.name) + '" placeholder="Имя">' +
    '<input type="text" class="me-pass" value="' + esc(m.password) + '" placeholder="Пароль">' +
    '<button class="btn-icon-sm member-del-btn" data-member-id="' + m.id + '" title="Удалить">&times;</button>' +
    '</div>'
  ).join('');
  list.querySelectorAll('.member-del-btn').forEach(btn => btn.addEventListener('click', () => {
    state.members = state.members.filter(m => m.id !== btn.dataset.memberId);
    renderMembersList();
  }));
}
function addMember() {
  const name = document.getElementById('newMemberName').value.trim();
  const pass = document.getElementById('newMemberPass').value.trim();
  if (!name || !pass) { toast('Заполните имя и пароль', 'error'); return; }
  state.members.push({ id: uid(), name, password: pass });
  document.getElementById('newMemberName').value = '';
  document.getElementById('newMemberPass').value = '';
  renderMembersList();
}

/* ========== LOGIN ========== */
function loginAdmin() {
  if (document.getElementById('adminPass').value === ADMIN_PASSWORD) { state.role = 'admin'; enterApp(); }
  else { const e = document.getElementById('adminError'); e.textContent = 'Неверный пароль'; e.classList.remove('hidden'); }
}
function loginMember() {
  const sel = document.getElementById('memberSelect');
  const mid = sel.value, pass = document.getElementById('memberPass').value;
  if (!mid) { const e = document.getElementById('memberError'); e.textContent = 'Выберите участника'; e.classList.remove('hidden'); return; }
  const m = state.members.find(x => x.id === mid);
  if (m && m.password === pass) { state.role = 'member'; state.userId = mid; state.memberName = m.name; enterApp(); }
  else { const e = document.getElementById('memberError'); e.textContent = 'Неверный пароль'; e.classList.remove('hidden'); }
}
function loginGuest() {
  const name = document.getElementById('guestName').value.trim();
  if (!name) { const e = document.getElementById('guestError'); e.textContent = 'Введите имя'; e.classList.remove('hidden'); return; }
  state.role = 'guest'; state.guestName = name; enterApp();
}
function enterApp() {
  document.getElementById('loginModal').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  render();
}
function logout() {
  state.role = null; state.userId = null; state.guestName = ''; state.memberName = '';
  document.getElementById('app').classList.add('hidden');
  document.getElementById('loginModal').classList.remove('hidden');
  document.getElementById('adminPass').value = '';
  document.getElementById('memberPass').value = '';
  document.getElementById('guestName').value = '';
  document.getElementById('adminError').classList.add('hidden');
  document.getElementById('memberError').classList.add('hidden');
  document.getElementById('guestError').classList.add('hidden');
}
function populateMemberSelect() {
  const sel = document.getElementById('memberSelect');
  sel.innerHTML = '<option value="">— Выберите участника —</option>' +
    state.members.map(m => '<option value="' + m.id + '">' + esc(m.name) + '</option>').join('');
}
function toggleTheme() { state.theme = state.theme === 'light' ? 'dark' : 'light'; save(); render(); }
function closeAllModals() { document.querySelectorAll('.modal-overlay').forEach(m => { if (m.id !== 'loginModal') m.classList.add('hidden'); }); }

/* ========== INIT ========== */
function init() {
  if (!load()) { const d = getDefaultData(); state.meta = d.meta; state.phases = d.phases; state.members = d.members; save(); }

  // Login tabs
  document.querySelectorAll('.login-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const t = tab.dataset.tab;
      document.getElementById('adminForm').classList.toggle('hidden', t !== 'admin');
      document.getElementById('memberForm').classList.toggle('hidden', t !== 'member');
      document.getElementById('guestForm').classList.toggle('hidden', t !== 'guest');
      document.getElementById('adminError').classList.add('hidden');
      document.getElementById('memberError').classList.add('hidden');
      document.getElementById('guestError').classList.add('hidden');
      if (t === 'member') populateMemberSelect();
    });
  });

  document.getElementById('adminLoginBtn').addEventListener('click', loginAdmin);
  document.getElementById('memberLoginBtn').addEventListener('click', loginMember);
  document.getElementById('guestLoginBtn').addEventListener('click', loginGuest);
  document.getElementById('adminPass').addEventListener('keydown', e => { if (e.key === 'Enter') loginAdmin(); });
  document.getElementById('memberPass').addEventListener('keydown', e => { if (e.key === 'Enter') loginMember(); });
  document.getElementById('guestName').addEventListener('keydown', e => { if (e.key === 'Enter') loginGuest(); });

  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
  document.getElementById('settingsBtn').addEventListener('click', openSettings);
  document.getElementById('addPhaseBtn').addEventListener('click', editorOnly(addPhase));
  document.getElementById('logoutBtn').addEventListener('click', logout);

  document.getElementById('settingsSaveBtn').addEventListener('click', saveSettings);
  document.getElementById('settingsCancelBtn').addEventListener('click', closeSettings);
  document.getElementById('addMemberBtn').addEventListener('click', addMember);

  document.getElementById('phaseSaveBtn').addEventListener('click', savePhase);
  document.getElementById('phaseDeleteBtn').addEventListener('click', editorOnly(deletePhase));
  document.getElementById('phaseCancelBtn').addEventListener('click', closePhaseModal);

  document.getElementById('taskSaveBtn').addEventListener('click', saveTask);
  document.getElementById('taskDeleteBtn').addEventListener('click', editorOnly(deleteTask));
  document.getElementById('taskCancelBtn').addEventListener('click', closeTaskModal);
  document.getElementById('checklistAddBtn').addEventListener('click', addChecklistItem);
  document.getElementById('checklistInput').addEventListener('keydown', e => { if (e.key === 'Enter') addChecklistItem(); });

  document.getElementById('newTaskSaveBtn').addEventListener('click', saveNewTask);
  document.getElementById('newTaskCancelBtn').addEventListener('click', closeAddTaskModal);

  // Complexity modal
  document.querySelectorAll('#starRating .star').forEach(s => {
    s.addEventListener('click', () => {
      selectedComplexity = parseInt(s.dataset.val);
      document.getElementById('starLabel').textContent = COMPLEXITY_LABELS[selectedComplexity];
      document.querySelectorAll('#starRating .star').forEach(x => x.classList.toggle('active', parseInt(x.dataset.val) <= selectedComplexity));
    });
    s.addEventListener('mouseenter', () => {
      const v = parseInt(s.dataset.val);
      document.querySelectorAll('#starRating .star').forEach(x => { x.style.color = parseInt(x.dataset.val) <= v ? '#f59e0b' : ''; });
      document.getElementById('starLabel').textContent = COMPLEXITY_LABELS[v];
    });
  });
  document.getElementById('starRating').addEventListener('mouseleave', () => {
    document.querySelectorAll('#starRating .star').forEach(x => { x.style.color = ''; x.classList.toggle('active', parseInt(x.dataset.val) <= selectedComplexity); });
    document.getElementById('starLabel').textContent = selectedComplexity ? COMPLEXITY_LABELS[selectedComplexity] : '—';
  });
  document.getElementById('complexitySaveBtn').addEventListener('click', saveComplexity);
  document.getElementById('complexitySkipBtn').addEventListener('click', skipComplexity);

  document.querySelectorAll('.modal-close').forEach(btn => btn.addEventListener('click', closeAllModals));
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    if (overlay.id !== 'loginModal') overlay.addEventListener('click', e => { if (e.target === overlay) closeAllModals(); });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAllModals(); });
}

document.addEventListener('DOMContentLoaded', init);