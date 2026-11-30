# School ERP — Product Vision

## What we're building

A school management system (ERP) for schools and colleges in Pakistan — one
place for a school to handle admissions, attendance, exams, fees, HR,
transport, and talking to parents, instead of juggling spreadsheets, WhatsApp
groups, and paper registers.

It's built specifically for how schools actually work in Pakistan, not a
foreign product with a few things bolted on.

## Why Pakistan-specific, and why now

Every existing school ERP — foreign or local — treats Pakistan as an
afterthought. That leaves real gaps:

- **Grading is fragmented.** Pakistan has ~29 different exam boards (BISE),
  plus the Federal Board, AKU-EB, and O-Level/A-Level/IB schools. Each grades
  differently, and the rules change over time (a new 10-tier scale is rolling
  out in 2026–2027). Most systems assume one grading scale. Ours doesn't.
- **Low-cost private schools are ignored.** These schools — often on
  government voucher programs (PEF/SEF) — are a huge share of the market and
  almost nobody builds for them.
- **Local languages are missing.** Urdu, Sindhi, Pashto, Punjabi, Balochi —
  almost no competitor supports any of these properly.
- **Connectivity and power are unreliable.** Load-shedding and patchy
  internet (especially in Balochistan and rural Sindh) break apps that assume
  a constant connection. Ours is built to keep working offline and sync later.
- **Payments mean JazzCash, EasyPaisa, and Raast**, not generic "add a
  payment gateway" support.
- **Compliance is provincial, not national.** Registration rules, tax
  treatment, and voucher programs differ by province and change often.

## Who it's for

- **School/college owners and administrators** — running one campus or a
  trust with many.
- **Teachers** — attendance, grades, communicating with parents.
- **Parents and students** — fee status, attendance alerts, report cards,
  homework, circulars — mostly over WhatsApp/SMS, since not every parent will
  install a new app.
- **Accountants/finance staff** — fee collection, defaulter tracking,
  reconciliation, compliance reporting.

## What it does (in plain terms)

- **Admissions** — online applications, merit lists, offer letters, online
  payment at admission.
- **Student records** — one profile per student, attendance history,
  certificates, promotion between classes.
- **Attendance** — biometric, card, QR, or manual, with automatic alerts to
  parents when a child is absent.
- **Exams & report cards** — built for Pakistan's many grading systems, so a
  school running both a local board and O-Levels doesn't need two systems.
- **Fees** — flexible fee structures, JazzCash/EasyPaisa/Raast payments,
  installment plans, voucher tracking for low-cost schools, reminders for
  late payers.
- **Day-to-day operations** — timetables, substitute teachers, library,
  transport (with live bus tracking), hostel, inventory.
- **Talking to parents** — WhatsApp-first communication, in Urdu and other
  local languages, with an app for schools that want more.
- **Multi-campus support** — a school trust running several campuses gets
  one dashboard, shared rules, and consolidated accounting, while each
  campus can still follow its own province's regulations.
- **Staying compliant** — registration renewals, tax rules, and voucher
  program requirements tracked per province, since they change often and
  vary by region.
- **Reliability and trust** — encrypted data, audit logs, tested backups, and
  a real security review — things the research found most competitors in
  this market can't actually prove they have.

## How we're building it

A dedicated backend API (not a single bundled web app) so a web admin panel,
and parent/teacher/student mobile apps can all talk to the same system
reliably. Built offline-first from day one — attendance, homework, and fee
status should keep working even when the internet or power goes out, and
sync up automatically once it's back.

## What comes first (MVP)

Admissions, student records, attendance, fees (JazzCash/EasyPaisa), exams
with multi-board grading, and WhatsApp communication in Urdu — the things
every school needs on day one. Multi-campus dashboards, payroll, library,
transport, hostel, additional languages, and deeper compliance automation
follow after.
