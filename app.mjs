import {importTasks, exportTasks, mergeTasks, toggleTask, toICalendar} from './tasks.mjs';
const STORAGE = 'rtl-local-tasks/0.1';
const $ = id => document.getElementById(id);
const copy = {
  en: {heading:'A little space to get things done.', intro:'Your tasks stay in this browser. No account, no cloud, no telemetry.', add:'Add task', empty:'A clear page. Add your first task.', backup:'Export JSON backup', calendar:'Export iCalendar', import:'Import JSON backup', footer:'Prototype 0.1 · Export backups regularly. Clearing browser storage removes local tasks. Sync is not implemented.', placeholder:'What is next?', newTask:'New task', remove:'Delete', count:(done,total)=>`${done} of ${total} completed`, saved:'Saved locally.', imported:'Backup merged. Conflicting changes are never overwritten.', error:'Could not save or import. Export a backup and check browser storage and the backup format.', loadError:'Saved data could not be read. Existing storage was kept. Recover or export it before editing.', deleted:'Task deleted. Undo is available.', undo:'Undo deletion', large:'Backup exceeds the 5 MiB import limit.', conflict:'A conflicting change was found. Current tasks were kept.'},
  fa: {heading:'فضایی کوچک برای کارهای امروز.', intro:'کارها در همین مرورگر می‌مانند. بدون حساب، ابر یا ارسال آمار.', add:'افزودن کار', empty:'صفحه خالی است؛ اولین کار را اضافه کنید.', backup:'دریافت پشتیبان JSON', calendar:'دریافت iCalendar', import:'ورود پشتیبان JSON', footer:'نمونهٔ اولیه ۰٫۱ · مرتب پشتیبان بگیرید. پاک‌کردن داده‌های مرورگر، کارها را حذف می‌کند. همگام‌سازی هنوز پیاده نشده است.', placeholder:'کار بعدی چیست؟', newTask:'کار جدید', remove:'حذف', count:(done,total)=>`${done.toLocaleString('fa')} از ${total.toLocaleString('fa')} کار انجام شده`, saved:'در مرورگر ذخیره شد.', imported:'پشتیبان ادغام شد. تغییرهای متعارض بازنویسی نمی‌شوند.', error:'ذخیره یا ورود انجام نشد. پشتیبان بگیرید و فضای مرورگر و قالب فایل را بررسی کنید.', loadError:'خواندن دادهٔ ذخیره‌شده ممکن نشد. دادهٔ قبلی حفظ شد. پیش از ویرایش آن را بازیابی کنید.', deleted:'کار حذف شد. امکان بازگردانی وجود دارد.', undo:'بازگردانی حذف', large:'حجم فایل بیشتر از ۵ مگابایت است.', conflict:'تغییر متعارض پیدا شد. کارهای فعلی حفظ شدند.'}
};
let language = 'en', tasks = [], healthy = true, deleted = null;
try { const saved = localStorage.getItem(STORAGE); if (saved !== null) tasks = importTasks(saved); }
catch { healthy = false; }
const text = () => copy[language];
const status = message => { $('status').textContent = message; };

function commit(next) {
  if (!healthy) { status(text().loadError); return false; }
  try {
    localStorage.setItem(STORAGE, exportTasks(next));
    tasks = next; render(); status(text().saved); return true;
  } catch { status(text().error); return false; }
}

function render() {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-text]').forEach(element => { element.textContent = text()[element.dataset.text]; });
  $('language').textContent = language === 'en' ? 'فارسی' : 'English';
  $('language').lang = language === 'en' ? 'fa' : 'en';
  $('title').placeholder = text().placeholder; $('title').setAttribute('aria-label', text().newTask);
  $('import').setAttribute('aria-label', text().import);
  $('count').textContent = text().count(tasks.filter(task => task.done).length, tasks.length);
  $('empty').hidden = tasks.length > 0;
  $('tasks').replaceChildren();
  for (const task of tasks) {
    const item = document.createElement('li'); if (task.done) item.className = 'done';
    const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = task.done; checkbox.setAttribute('aria-label', task.title);
    checkbox.addEventListener('change', () => { if (!commit(toggleTask(tasks, task.id))) checkbox.checked = task.done; });
    const label = document.createElement('span'); label.dir = 'auto'; label.textContent = task.title;
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'secondary'; remove.textContent = text().remove;
    remove.addEventListener('click', () => {
      if (commit(tasks.filter(row => row.id !== task.id))) { deleted = task; status(text().deleted); showUndo(); }
    });
    item.append(checkbox, label, remove); $('tasks').append(item);
  }
  if (!healthy) status(text().loadError);
}
function showUndo() {
  if (!deleted) return;
  const undo = document.createElement('button'); undo.type = 'button'; undo.textContent = text().undo;
  undo.addEventListener('click', () => {
    try { if (commit(mergeTasks(tasks, [deleted]))) { deleted = null; } }
    catch { status(text().conflict); }
  });
  $('status').append(' ', undo);
}
function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], {type}));
  const link = document.createElement('a'); link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$('add-form').addEventListener('submit', event => {
  event.preventDefault(); const title = $('title').value.trim(); if (!title) return;
  if (commit([...tasks, {id: crypto.randomUUID(), title, done:false}])) { $('title').value = ''; $('title').focus(); }
});
$('language').addEventListener('click', () => { language = language === 'en' ? 'fa' : 'en'; render(); if (healthy) status(''); });
$('backup').addEventListener('click', () => {
  try {
    const content = healthy ? exportTasks(tasks) : localStorage.getItem(STORAGE);
    if (content === null) throw new Error('No saved backup');
    download(healthy ? 'tasks.json' : 'tasks-recovery.json', content, 'application/json');
  } catch { status(text().error); }
});
$('calendar').addEventListener('click', () => download('tasks.ics', toICalendar(tasks), 'text/calendar;charset=utf-8'));
$('import').addEventListener('change', async event => {
  const file = event.target.files[0]; if (!file) return;
  try {
    if (file.size > 5 * 1024 * 1024) { status(text().large); return; }
    if (commit(mergeTasks(tasks, importTasks(await file.text())))) status(text().imported);
  } catch { status(text().error); }
  finally { event.target.value = ''; }
});
// Prevent an old tab from silently overwriting a newer tab's saved state.
window.addEventListener('storage', event => {
  if (event.key !== STORAGE && event.key !== null) return;
  try { tasks = event.newValue === null ? [] : importTasks(event.newValue); healthy = true; render(); status(text().saved); }
  catch { healthy = false; render(); }
});
render();
