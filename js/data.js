/* data.js - the records: save, load, sample data, rules, and create / update / delete. */

const CATEGORIES = ["Technology", "Workshop", "Business", "Culture", "Sport"];

// All records are kept in these variables while the page is open.
let events = [];
let registrations = [];
let organiser = "Student Activities Club";


/* ---------- 1. Save and load ----------
   localStorage can only keep text.
   JSON.stringify changes our records into text. JSON.parse changes the text back. */

// Saves everything. Returns true when it worked.
function saveData() {
    try {
        localStorage.setItem("chuol_events", JSON.stringify(events));
        localStorage.setItem("chuol_registrations", JSON.stringify(registrations));
        localStorage.setItem("chuol_organiser", JSON.stringify(organiser));
        return true;
    } catch (error) { // for example, the storage is full
        showProblem("Changes not saved", "The browser storage is full or blocked.");
        return false;
    }
}

// Runs when a page opens. On the first visit it loads the sample data.
function loadData() {
    try {
        events = JSON.parse(localStorage.getItem("chuol_events"));
        registrations = JSON.parse(localStorage.getItem("chuol_registrations"));
        organiser = JSON.parse(localStorage.getItem("chuol_organiser")) || organiser;

        if (!events || !registrations) return loadSampleData();

        // Read every record once. If one is broken, this makes an error and we go to catch.
        events.forEach(event => formatDate(event.eventDate) + event.title.trim());
        registrations.forEach(item => item.name.trim() + findEvent(item.eventId).title);
    } catch (error) { // the saved text is damaged
        console.warn("Saved data could not be read", error);
        loadSampleData();
        showProblem("Saved data was damaged", "It could not be opened, so the sample data was loaded.");
    }
}


/* ---------- 2. Sample data ----------
   The days are counted from today: -24 is 24 days ago, 3 is in 3 days.
   So there are always past and upcoming events. */

const SAMPLE_EVENTS = [
    // title, category, venue, event day, time, deadline day, capacity, students, description
    ["Git and GitHub for Beginners", "Workshop", "Computer Lab 2, Building B", -24, "08:30", -27, 10, 6, "Set up Git, make a first commit and open a pull request."],
    ["Inter-Faculty Football Final", "Sport", "University Sports Ground", -9, "16:00", -12, 8, 5, "The last match of the season, with seats in the covered stand."],
    ["Web Design Challenge", "Technology", "Innovation Hall, Building A", 3, "09:00", 2, 8, 6, "Teams design and build a one-page website in five hours. Lunch is provided."],
    ["JavaScript Debugging Clinic", "Workshop", "Computer Lab 1, Building B", 4, "13:30", -1, 10, 4, "Bring a bug from your own project and we will fix it together."],
    ["CV Review Morning", "Business", "Career Centre, Room 104", 8, "08:00", 6, 4, 4, "Fifteen minutes with a reviewer. Print two copies of your CV."],
    ["Khmer Calligraphy Evening", "Culture", "Library, Reading Room 3", 12, "17:30", 9, 10, 3, "Practise letter shapes with a brush and ink. No experience is needed."],
    ["Pitch Night: Student Startups", "Business", "Main Auditorium", 23, "18:00", 19, 20, 4, "Eight teams, five minutes each, then questions from the audience."]
];

const SAMPLE_STUDENTS = ["Sok Dara", "Chan Sreymom", "Keo Visal", "Phan Sokunthea", "Lim Ratanak", "Heng Bopha",
    "Nuon Piseth", "Chea Sreyneang", "Ros Vannak", "Meas Chanthy", "Tep Kosal", "Khiev Sophea"];

// Builds the events and registrations from the two lists above.
function loadSampleData() {
    events = [];
    registrations = [];

    SAMPLE_EVENTS.forEach(function ([title, category, venue, day, time, deadlineDay, capacity, students, description], index) {
        const eventId = nextId("EV", events, "eventId");
        events.push({
            eventId, title, category, venue, capacity, description,
            eventDate: addDays(today(), day),
            eventTime: time,
            deadline: addDays(today(), deadlineDay)
        });

        // Register some students for this event.
        for (let i = 0; i < students; i++) {
            const number = (i + index * 5) % SAMPLE_STUDENTS.length; // each event starts at a different student
            const name = SAMPLE_STUDENTS[number];
            registrations.push({
                registrationId: nextId("RG", registrations, "registrationId"),
                eventId, name,
                studentId: "ST-" + (24001 + number),
                email: name.toLowerCase().replace(" ", ".") + "@example.com",
                phone: "0125550" + (number + 10),
                registeredAt: addDays(today(), Math.min(0, deadlineDay) - i - 1),
                attended: day < 0 && i !== 4 // past events: everyone came, except the fifth student
            });
        }
    });
    return saveData();
}


/* ---------- 3. Find records and check rules ---------- */

// One event, by its id.
const findEvent = id => events.find(event => event.eventId === id);

// One registration, by its id.
const findRegistration = id => registrations.find(item => item.registrationId === id);

// All students registered for one event.
const studentsOf = id => registrations.filter(item => item.eventId === id);

// Capacity minus the number of students.
const seatsLeft = event => event.capacity - studentsOf(event.eventId).length;

// true when the start time is before now.
const hasStarted = event => toDate(event.eventDate, event.eventTime) <= new Date();

// Earliest event first. [...list] makes a copy, so the real list does not change.
const sortByDate = list => [...list].sort((a, b) => (a.eventDate + a.eventTime).localeCompare(b.eventDate + b.eventTime));

// Decides the status. Students can register only when it is "Open".
function getStatus(event) {
    if (hasStarted(event)) return "Past";
    if (event.deadline < today()) return "Closed";
    if (seatsLeft(event) <= 0) return "Full";
    return "Open";
}

// Makes the next id: EV-001, EV-002, EV-003 ...
// slice(3) removes "EV-", then reduce finds the highest number.
function nextId(letters, list, field) {
    const highest = list.reduce((max, item) => Math.max(max, Number(item[field].slice(3))), 0);
    return letters + "-" + String(highest + 1).padStart(3, "0");
}


/* ---------- 4. Create, update, delete ----------
   Each function changes the list, then saves it. */

// { ...data } copies all fields of the form into the new record.
function createEvent(data) {
    events.push({ eventId: nextId("EV", events, "eventId"), ...data });
    return saveData();
}

// Object.assign writes the new values over the old ones.
function updateEvent(id, data) {
    Object.assign(findEvent(id), data);
    return saveData();
}

// Keeps every event except this one, and deletes its registrations too.
function deleteEvent(id) {
    events = events.filter(event => event.eventId !== id);
    registrations = registrations.filter(item => item.eventId !== id);
    return saveData();
}

function createRegistration(eventId, data) {
    registrations.push({
        registrationId: nextId("RG", registrations, "registrationId"),
        eventId, ...data, registeredAt: today(), attended: false
    });
    return saveData();
}

function updateRegistration(id, data) {
    Object.assign(findRegistration(id), data);
    return saveData();
}

function deleteRegistration(id) {
    registrations = registrations.filter(item => item.registrationId !== id);
    return saveData();
}


/* ---------- 5. HTML used on more than one page ---------- */

// "6 of 8 seats taken" and the bar under it.
function capacityBar(event) {
    const count = studentsOf(event.eventId).length;
    return `
        <div class="capacity"><b>${count}</b> of ${event.capacity} seats taken
            <div class="bar"><div style="width: ${count / event.capacity * 100}%"></div></div>
        </div>`;
}

// The status and the category of an event.
function eventLabels(event) {
    const status = getStatus(event);
    return `<span class="status ${status}">${status}</span> <span class="category ${event.category}">${event.category}</span>`;
}

loadData(); // start
