import test from 'node:test';
import assert from 'node:assert/strict';
import {validateTasks, importTasks, exportTasks, mergeTasks, toggleTask, toICalendar} from './tasks.mjs';

const tasks = [{id: 'demo-1', title: 'کار امروز', done: false}];
test('Persian JSON backup round trips', () => assert.deepEqual(importTasks(exportTasks(tasks)), tasks));
test('toggle is immutable', () => {
  assert.equal(toggleTask(tasks, 'demo-1')[0].done, true);
  assert.equal(tasks[0].done, false);
});
test('duplicate and malformed IDs are rejected', () => {
  assert.throws(() => validateTasks([...tasks, ...tasks]));
  assert.throws(() => validateTasks([{id: 'x\r\nEND:VTODO', title: 'a', done: false}]));
});
test('unknown fields are stripped on import', () => {
  assert.deepEqual(validateTasks([{...tasks[0], payload: 'x'}]), tasks);
});
test('conflicting backups do not overwrite work', () => {
  assert.throws(() => mergeTasks(tasks, [{...tasks[0], title: 'different'}]));
  assert.equal(tasks[0].title, 'کار امروز');
  assert.deepEqual(mergeTasks(tasks, tasks), tasks);
});
test('format and type checks', () => {
  assert.throws(() => importTasks('{"format":"other","tasks":[]}'));
  assert.throws(() => validateTasks([{...tasks[0], done: 'false'}]));
  assert.throws(() => validateTasks([{...tasks[0], title: '  '}]));
});
test('iCalendar escapes content injection and folds Persian by UTF-8 bytes', () => {
  const result = toICalendar([{...tasks[0], title: 'سلام'.repeat(50) + '\nEND:VTODO;test,a\\b'}], new Date('2026-01-01T00:00:00Z'));
  assert.ok(result.includes('DTSTAMP:20260101T000000Z'));
  assert.equal(result.split('\r\n').filter(line => line === 'END:VTODO').length, 1);
  for (const line of result.split('\r\n')) assert.ok(Buffer.byteLength(line, 'utf8') <= 75);
  const unfolded = result.replace(/\r\n /g, '');
  assert.ok(unfolded.includes('\\nEND:VTODO\\;test\\,a\\\\b'));
});
