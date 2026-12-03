import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateTask, addTask, toggleDone, deleteTask, filterTasks, getStats, canEdit, ROLES, TITLE_MAX,
} from '../src/logic.js';

const TODAY = '2026-12-03';
const S = ROLES.STUDENT;
const C = ROLES.CURATOR;
const sample = () => [
  { id: '1', title: 'Лабораторная №3', subject: 'Программирование', deadline: '2026-12-10', done: false },
  { id: '2', title: 'Реферат', subject: 'История', deadline: '2026-12-05', done: true },
  { id: '3', title: 'Контрольная', subject: 'Математика', deadline: '2026-12-01', done: false },
];

// История 1: добавление задачи
test('US1: корректная задача добавляется в список', () => {
  const r = addTask([], { title: '  Курсовая  ', subject: 'Физика', deadline: '2026-12-20' }, S, TODAY, 'x');
  assert.deepEqual(r.errors, {});
  assert.equal(r.tasks.length, 1);
  assert.equal(r.tasks[0].title, 'Курсовая');
  assert.equal(r.tasks[0].done, false);
});

test('US1: пустое название не принимается', () => {
  const r = addTask([], { title: '   ', subject: 'Физика', deadline: '2026-12-20' }, S, TODAY);
  assert.equal(r.tasks.length, 0);
  assert.equal(r.errors.title, 'Введите название задачи');
});

test('US1: граница длины названия 100/101 символ', () => {
  // Требование из критерия приемки: допустимо ровно 100 символов, 101 — ошибка
  assert.equal(TITLE_MAX, 100);
  assert.equal(validateTask({ title: 'а'.repeat(100), subject: 'Физика', deadline: TODAY }, TODAY).ok, true);
  assert.equal(validateTask({ title: 'а'.repeat(101), subject: 'Физика', deadline: TODAY }, TODAY).ok, false);
});

test('US1: срок в прошлом и пустой предмет отклоняются', () => {
  const v = validateTask({ title: 'Тест', subject: '', deadline: '2026-12-02' }, TODAY);
  assert.equal(v.ok, false);
  assert.ok(v.errors.subject);
  assert.equal(v.errors.deadline, 'Срок сдачи не может быть в прошлом');
});

// История 2: отметка выполнения
test('US2: отметка выполнения и возврат в работу', () => {
  const once = toggleDone(sample(), '1', S);
  assert.equal(once.find((t) => t.id === '1').done, true);
  const twice = toggleDone(once, '1', S);
  assert.equal(twice.find((t) => t.id === '1').done, false);
});

// История 3: поиск и фильтрация
test('US3: фильтр по предмету и статусу, сортировка по сроку', () => {
  assert.deepEqual(filterTasks(sample(), { subject: 'История' }).map((t) => t.id), ['2']);
  assert.deepEqual(filterTasks(sample(), { status: 'active' }).map((t) => t.id), ['3', '1']);
  assert.deepEqual(filterTasks(sample()).map((t) => t.id), ['3', '2', '1']);
});

test('US3: поиск без учёта регистра, пустой результат', () => {
  assert.deepEqual(filterTasks(sample(), { query: 'ЛАБОР' }).map((t) => t.id), ['1']);
  assert.equal(filterTasks(sample(), { query: 'диплом' }).length, 0);
});

// История 4: удаление
test('US4: удаление задачи по id', () => {
  const r = deleteTask(sample(), '2', S);
  assert.equal(r.length, 2);
  assert.equal(r.some((t) => t.id === '2'), false);
});

// История 5: куратор
test('US5: куратор не может изменять данные', () => {
  assert.equal(canEdit(C), false);
  assert.equal(canEdit(S), true);
  assert.equal(addTask([], { title: 'X', subject: 'Физика', deadline: TODAY }, C, TODAY).tasks.length, 0);
  assert.deepEqual(toggleDone(sample(), '1', C), sample());
  assert.equal(deleteTask(sample(), '1', C).length, 3);
});

test('US5: статистика выполнения', () => {
  assert.deepEqual(getStats(sample(), TODAY), { total: 3, done: 1, active: 2, overdue: 1, percent: 33 });
  assert.deepEqual(getStats([], TODAY), { total: 0, done: 0, active: 0, overdue: 0, percent: 0 });
});
