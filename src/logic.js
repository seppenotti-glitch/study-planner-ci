// Чистая бизнес-логика StudyPlanner. Не зависит от DOM, поэтому покрыта автотестами.

export const SUBJECTS = ['Математика', 'Программирование', 'Физика', 'Английский язык', 'История', 'Литература'];
export const TITLE_MAX = 100;
export const ROLES = { STUDENT: 'student', CURATOR: 'curator' };

/** Право изменять данные есть только у студента. Куратор работает в режиме просмотра. */
export function canEdit(role) {
  return role === ROLES.STUDENT;
}

/** Дата в формате YYYY-MM-DD по локальному времени. */
export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Проверка данных новой задачи. Возвращает { ok, errors }. */
export function validateTask(data, today = toISODate(new Date())) {
  const errors = {};
  const title = (data.title ?? '').trim();
  if (title.length === 0) {
    errors.title = 'Введите название задачи';
  } else if (title.length > TITLE_MAX) {
    errors.title = `Название не длиннее ${TITLE_MAX} символов`;
  }
  if (!SUBJECTS.includes(data.subject)) {
    errors.subject = 'Выберите предмет из списка';
  }
  if (!data.deadline || !/^\d{4}-\d{2}-\d{2}$/.test(data.deadline)) {
    errors.deadline = 'Укажите срок сдачи';
  } else if (data.deadline < today) {
    errors.deadline = 'Срок сдачи не может быть в прошлом';
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

/** Добавление задачи. При ошибке валидации список не меняется. */
export function addTask(tasks, data, role, today = toISODate(new Date()), id = Date.now().toString(36)) {
  if (!canEdit(role)) {
    return { tasks, errors: { role: 'Недостаточно прав' } };
  }
  const { ok, errors } = validateTask(data, today);
  if (!ok) return { tasks, errors };
  const task = { id, title: data.title.trim(), subject: data.subject, deadline: data.deadline, done: false };
  return { tasks: [...tasks, task], errors: {} };
}

/** Отметка выполнения / возврат в работу. */
export function toggleDone(tasks, id, role) {
  if (!canEdit(role)) return tasks;
  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

/** Удаление задачи (подтверждение запрашивает интерфейс). */
export function deleteTask(tasks, id, role) {
  if (!canEdit(role)) return tasks;
  return tasks.filter((t) => t.id !== id);
}

/** Поиск и фильтрация: по тексту названия, предмету и статусу. Результат отсортирован по сроку. */
export function filterTasks(tasks, { query = '', subject = 'all', status = 'all' } = {}) {
  const q = query.trim().toLowerCase();
  return tasks
    .filter((t) => (q ? t.title.toLowerCase().includes(q) : true))
    .filter((t) => (subject === 'all' ? true : t.subject === subject))
    .filter((t) => (status === 'all' ? true : status === 'done' ? t.done : !t.done))
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
}

/** Статистика для куратора. */
export function getStats(tasks, today = toISODate(new Date())) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const overdue = tasks.filter((t) => !t.done && t.deadline < today).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return { total, done, active: total - done, overdue, percent };
}
