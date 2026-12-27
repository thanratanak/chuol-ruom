# Chuol Ruom: Event Registration Management System

![Chuol Ruom](assets/images/title-image.png)

Chuol Ruom (ចូលរួម) means "to join" in Khmer. Topic 6 of the JavaScript Web Project Assignment, built with HTML, CSS and vanilla JavaScript.

## How to run

1. Open this folder in VS Code (**File > Open Folder**).
2. Right-click `index.html` and choose **Open with Live Server**.

Sample data loads on the first visit. To load it again, open **Settings > Load sample data**.

**On a phone:** use the same Wi-Fi as the laptop. Run `ipconfig` on the laptop to find the IPv4 address, then open `http://<that address>:5500` on the phone. The phone keeps its own data.

## Project proposal

**Problem.** Student clubs collect sign-ups on paper or in chats. Students sign up twice, events go over capacity, and people join after the deadline.

**Objectives.** Manage event information, register students without duplicates, and show seats, deadlines and attendance clearly.

## Features

| Page | What it does |
| --- | --- |
| Dashboard | Totals, calendar, next events, latest registrations, attendance |
| Events | Create, edit, delete, search, filter and sort events |
| Event details | Event information, seats, registration form |
| Participants | Search, filter, sort, edit, remove, mark attendance, export CSV, print attendance sheet |
| Settings | Organiser name, load sample data, delete all records |

**Rules:** one registration per student ID and per email for each event. Registration stops after the deadline, when the event is full, or when it has started. A popup asks before registering or deleting, and explains why something was not accepted.

## Files

```
chuol-ruom/
├── index.html            Dashboard
├── pages/                The other four pages
├── css/style.css         External CSS for every page
├── js/
│   ├── app.js            Menu, dates, popups (every page)
│   ├── data.js           localStorage, sample data, create / update / delete
│   ├── validation.js     Regular expressions and form checks
│   └── page-*.js         One file for each page
├── assets/               Icons and logo (PNG), font
└── docs/                 Presentation guide and screenshots
```

## JSON data

| localStorage key | Content |
| --- | --- |
| `chuol_events` | List of events |
| `chuol_registrations` | List of registrations |
| `chuol_organiser` | Organiser name |

```json
{ "eventId": "EV-003", "title": "Web Design Challenge", "category": "Technology", "venue": "Innovation Hall, Building A", "eventDate": "2026-12-30", "eventTime": "09:00", "deadline": "2026-12-29", "capacity": 8, "description": "Teams design and build a one-page website." }
```

```json
{ "registrationId": "RG-012", "eventId": "EV-003", "studentId": "ST-24011", "name": "Tep Kosal", "email": "tep.kosal@example.com", "phone": "012555020", "registeredAt": "2026-12-26", "attended": false }
```

`eventId` connects a registration to its event. localStorage is not a secure database: the data stays in one browser.

## Where each JavaScript concept is used

| Concept | File | Look at |
| --- | --- | --- |
| Variables | `data.js` | `const CATEGORIES`, `let events` |
| Operators | `data.js` | `seatsLeft`, `getStatus()` |
| Functions | `app.js` | `addDays()`, `showMessage()` |
| Objects | `data.js` | `createRegistration()` |
| Date and time | `app.js` | `toDate`, `relativeDay()` |
| Regular expressions | `validation.js` | `EMAIL`, `PHONE`, `STUDENT_ID`, `NAME` |
| Exception handling | `data.js` | `saveData()`, `loadData()` |
| Arrays, `push()` | `data.js` | `createEvent()` |
| `find()` | `data.js`, `validation.js` | `findEvent`, `checkStudent()` |
| `filter()`, `sort()` | `page-events.js` | `getVisibleEvents()` |
| `map()` | `page-events.js` | `drawEvents()` |
| `reduce()` | `page-dashboard.js` | `drawTotals()` |
| `forEach()` | `validation.js` | `isValid()` |
| JSON and localStorage | `data.js` | `saveData()`, `loadData()` |

## Acknowledgements

- Icons: [Phosphor Icons](https://phosphoricons.com), MIT licence, saved as PNG.
- Font: [Kantumruy Pro](https://github.com/googlefonts/kantumruy), SIL Open Font License.
- Developed with help from Claude, an AI assistant by Anthropic.
- All sample students, emails and phone numbers are invented.
