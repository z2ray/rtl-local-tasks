# RTL Local Tasks

A local-first Persian/English task app with JSON backup and iCalendar export.

**Status: experimental prototype 0.1.0.**

A small end-user productivity app for people who want their tasks in their own browser. It includes Persian RTL and English LTR interfaces and exports portable files.

## Available now

- Add tasks, mark them complete, delete them, and immediately undo the latest deletion.
- Store tasks in browser localStorage; refresh keeps the list on the same origin.
- Switch between Persian RTL and English LTR; individual titles use automatic direction.
- Export/import JSON backups; conflicting identifiers are rejected without overwriting tasks.
- Export a minimal RFC 5545 iCalendar VTODO file with escaped text and UTF-8 line folding.
- No accounts, remote APIs, analytics, external fonts, or runtime dependencies.

## Run

Serve this folder locally, using Python 3 if installed:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000` in a modern browser. JavaScript modules require HTTP serving. Stop the server with Ctrl+C. Internet access is unnecessary once the files are present; the local server must keep running to reopen the page. A service worker and installable PWA are not implemented.

Run the pure data-layer tests with Node.js 20 or newer:

```sh
node --test test_tasks.mjs
```

## Keep your data

Download JSON backups regularly. Clearing browser data, changing browser profile, or changing origin (host/port) makes the old list unavailable. Local storage is not encrypted. Imports merge new IDs; identical tasks are deduplicated; conflicts fail as a whole. Data remains under your control, including responsibility for backups.

If storage is corrupt, editing is blocked to preserve it; Export JSON downloads its original bytes as a recovery file. Recover it externally before clearing storage. An app open in a second tab listens for storage changes, though this is not a transactional collaboration system.

## Interoperability and limits

Calendar export is one-way; calendar import and CalDAV sync are planned, not implemented. Recipient calendar clients differ in task support. JSON backup is the complete round-trip format. No multi-user collaboration, encryption, remote sync, due dates, or background notifications are implemented.

This end-user, local-first and RTL-accessible direction relates to Restack. The project is independent and has no funding or endorsement. The app does not use a generative model at runtime.

## فارسی

ابزار سادهٔ کارهای روزانه با رابط فارسی راست‌به‌چپ و انگلیسی. داده‌ها در مرورگر می‌مانند و خروجی JSON و iCalendar دارند. با دستور بالا اجرا کنید و نشانی محلی را باز کنید. همگام‌سازی هنوز وجود ندارد؛ مرتب فایل پشتیبان بگیرید.

## Project documentation

See [SPEC.md](SPEC.md), [ROADMAP.md](ROADMAP.md), [SECURITY.md](SECURITY.md), [CONTRIBUTING.md](CONTRIBUTING.md), and [AI_USAGE.md](AI_USAGE.md). Code and original documentation are provided under the [MIT license](LICENSE).
