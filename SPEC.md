# Portable data and iCalendar export

JSON backup: `{"format":"rtl-local-tasks/0.1","tasks":[{"id":"...","title":"...","done":false}]}`. IDs contain 1–80 ASCII letters, digits or hyphens and are unique. Titles must be nonblank and at most 2000 UTF-16 code units. Unknown task properties are dropped. Maximum task count: 10000. Import limit: 5 MiB file bytes in the UI and 5 MiB string code units in the parser.

Imports merge by id; a changed title or completion state for an existing id is a conflict. The entire operation is rejected before storage mutation. This is backup exchange, not distributed conflict resolution.

iCalendar export: VCALENDAR version 2.0 containing VTODO with UID, DTSTAMP, SUMMARY and STATUS. CRLF content lines fold at 75 UTF-8 octets. Text escapes backslash, newline, semicolon and comma. UIDs end in `@rtl-local-tasks.invalid`. No due date, recurrence or timezone model is implemented.

Reference: [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545). Interoperability with specific calendar applications still needs manual validation.
