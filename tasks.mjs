// Pure data operations shared by the browser and Node tests.
export function validateTasks(value) {
  if (!Array.isArray(value) || value.length > 10000) throw new Error('Expected at most 10000 tasks');
  const ids = new Set();
  return value.map(task => {
    if (!task || typeof task !== 'object' || Array.isArray(task) ||
        typeof task.id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(task.id) ||
        ids.has(task.id) || typeof task.title !== 'string' ||
        !task.title.trim() || task.title.length > 2000 || typeof task.done !== 'boolean') {
      throw new Error('Invalid task or duplicate identifier');
    }
    ids.add(task.id);
    return {id: task.id, title: task.title, done: task.done};
  });
}

export function importTasks(text) {
  if (typeof text !== 'string' || text.length > 5 * 1024 * 1024) throw new Error('Import is too large');
  const data = JSON.parse(text);
  if (!data || data.format !== 'rtl-local-tasks/0.1') throw new Error('Unsupported backup format');
  return validateTasks(data.tasks);
}

export function exportTasks(tasks) {
  return JSON.stringify({format: 'rtl-local-tasks/0.1', tasks: validateTasks(tasks)}, null, 2) + '\n';
}

export function mergeTasks(current, incoming) {
  const result = new Map(validateTasks(current).map(task => [task.id, task]));
  for (const task of validateTasks(incoming)) {
    const existing = result.get(task.id);
    if (existing && (existing.title !== task.title || existing.done !== task.done)) {
      throw new Error('Conflicting task identifier; current tasks were kept');
    }
    result.set(task.id, task);
  }
  return validateTasks([...result.values()]);
}

export function toggleTask(tasks, id) {
  return validateTasks(tasks).map(task => task.id === id ? {...task, done: !task.done} : task);
}

const escapeText = value => value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');

// RFC 5545 content lines: fold at 75 UTF-8 octets, preserving code points.
export function foldLine(line) {
  const encoder = new TextEncoder();
  let output = '', width = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (width + bytes > 75) { output += '\r\n '; width = 1; }
    output += character; width += bytes;
  }
  return output;
}

export function toICalendar(tasks, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//z2ray//RTL Local Tasks 0.1//EN'];
  for (const task of validateTasks(tasks)) {
    lines.push('BEGIN:VTODO', `UID:${task.id}@rtl-local-tasks.invalid`, `DTSTAMP:${stamp}`,
      `SUMMARY:${escapeText(task.title)}`, `STATUS:${task.done ? 'COMPLETED' : 'NEEDS-ACTION'}`, 'END:VTODO');
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
