import {
  SUBJECTS, ROLES, canEdit, addTask, toggleDone, deleteTask, filterTasks, getStats, toISODate,
} from './logic.js';

const STORAGE_KEY = 'studyplanner.tasks';
const ROLE_KEY = 'studyplanner.role';

const state = {
  tasks: JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'),
  role: localStorage.getItem(ROLE_KEY) || ROLES.STUDENT,
  filters: { query: '', subject: 'all', status: 'all' },
};

const $ = (sel) => document.querySelector(sel);

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
  localStorage.setItem(ROLE_KEY, state.role);
}

function fillSubjects() {
  for (const s of SUBJECTS) {
    $('#subject').insertAdjacentHTML('beforeend', `<option value="${s}">${s}</option>`);
    $('#filter-subject').insertAdjacentHTML('beforeend', `<option value="${s}">${s}</option>`);
  }
  $('#deadline').min = toISODate(new Date());
}

function showErrors(errors) {
  for (const field of ['title', 'subject', 'deadline']) {
    const el = $(`#error-${field}`);
    el.textContent = errors[field] || '';
    $(`#${field}`).classList.toggle('invalid', Boolean(errors[field]));
  }
}

function render() {
  const editable = canEdit(state.role);
  $('#role').value = state.role;
  $('#task-form').hidden = !editable;
  $('#readonly-note').hidden = editable;

  const list = filterTasks(state.tasks, state.filters);
  const today = toISODate(new Date());
  $('#task-list').innerHTML = '';
  $('#empty').hidden = list.length > 0;
  for (const t of list) {
    const li = document.createElement('li');
    li.className = 'task' + (t.done ? ' done' : '') + (!t.done && t.deadline < today ? ' overdue' : '');
    li.dataset.id = t.id;
    li.innerHTML = `
      <label class="task-main">
        <input type="checkbox" class="toggle" ${t.done ? 'checked' : ''} ${editable ? '' : 'disabled'}
          aria-label="Отметить выполненной">
        <span class="title"></span>
      </label>
      <span class="subject">${t.subject}</span>
      <span class="deadline">до ${t.deadline}</span>
      ${editable ? '<button class="delete" type="button" aria-label="Удалить">Удалить</button>' : ''}`;
    li.querySelector('.title').textContent = t.title;
    $('#task-list').appendChild(li);
  }

  const s = getStats(state.tasks);
  $('#stat-total').textContent = s.total;
  $('#stat-done').textContent = s.done;
  $('#stat-active').textContent = s.active;
  $('#stat-overdue').textContent = s.overdue;
  $('#stat-percent').textContent = `${s.percent}%`;
  $('#progress').value = s.percent;
}

function bind() {
  $('#task-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = { title: $('#title').value, subject: $('#subject').value, deadline: $('#deadline').value };
    const result = addTask(state.tasks, data, state.role);
    showErrors(result.errors);
    if (Object.keys(result.errors).length === 0) {
      state.tasks = result.tasks;
      e.target.reset();
      save();
      render();
    }
  });

  $('#task-list').addEventListener('click', (e) => {
    const id = e.target.closest('.task')?.dataset.id;
    if (!id) return;
    if (e.target.classList.contains('toggle')) {
      state.tasks = toggleDone(state.tasks, id, state.role);
    } else if (e.target.classList.contains('delete')) {
      if (!confirm('Удалить задачу? Действие нельзя отменить.')) return;
      state.tasks = deleteTask(state.tasks, id, state.role);
    } else {
      return;
    }
    save();
    render();
  });

  $('#search').addEventListener('input', (e) => { state.filters.query = e.target.value; render(); });
  $('#filter-subject').addEventListener('change', (e) => { state.filters.subject = e.target.value; render(); });
  $('#filter-status').addEventListener('change', (e) => { state.filters.status = e.target.value; render(); });
  $('#role').addEventListener('change', (e) => { state.role = e.target.value; save(); render(); });
}

fillSubjects();
bind();
render();
