/* page-event-details.js - one event, and the form to register a student. */

// The address is event-details.html?id=EV-003. This reads the id from it.
const id = new URLSearchParams(location.search).get("id");
const event = findEvent(id);
const form = byId("registerForm");

// Shows the event, the seats and the names of the students.
function drawEvent() {
    byId("eventInfo").innerHTML = `
        <p>${eventLabels(event)}</p>
        <h1>${escapeHtml(event.title)}</h1>
        <p>${icon("calendar")} ${formatDate(event.eventDate)} <small>${relativeDay(event.eventDate)}</small></p>
        <p>${icon("clock")} ${formatTime(event.eventTime)}</p>
        <p>${icon("place")} ${escapeHtml(event.venue)}</p>
        <p class="description">${escapeHtml(event.description)}</p>
        <a class="button plain" href="events.html?edit=${id}">${icon("edit")} Edit event</a>`;

    // One message for each status.
    const messages = {
        Open: `${plural(seatsLeft(event), "seat")} left. Registration closes ${relativeDay(event.deadline)}.`,
        Full: "Every seat is taken.",
        Closed: `Registration closed on ${formatDate(event.deadline)}.`,
        Past: "This event has already started."
    };
    byId("seats").innerHTML = capacityBar(event) + `<p>${messages[getStatus(event)]}</p>`;
    form.hidden = getStatus(event) !== "Open"; // no form when registration is not open

    byId("names").innerHTML = studentsOf(id).map(item => `
        <li>${escapeHtml(item.name)} <small>${escapeHtml(item.studentId)}</small></li>`).join("")
        || `<li class="empty">No one has registered yet.</li>`;
}

// After registering: shows the result in the place of the form.
function showDone(name) {
    byId("registerArea").hidden = true;
    byId("done").hidden = false;
    byId("done").innerHTML = `
        <div class="done-mark">${icon("check")}</div>
        <h2>${escapeHtml(name)} is registered</h2>
        <p>${escapeHtml(event.title)}</p>
        <p>${formatDate(event.eventDate)} at ${formatTime(event.eventTime)}</p>
        ${getStatus(event) === "Open" ? `<button class="button" onclick="location.reload()">Register another student</button>` : ""}
        <a class="button plain" href="participants.html?event=${id}">View participants</a>`;
    byId("done").scrollIntoView({ block: "center" });
}

// When the user presses "Register student".
form.addEventListener("submit", function (submit) {
    submit.preventDefault(); // stop the browser from reloading the page
    const data = readForm(form);

    // Stop here if the registration has closed or something is wrong.
    if (getStatus(event) !== "Open") return showProblem("Registration not accepted", "Registration is no longer open.");
    if (!isValid(form, checkStudent(data, id), "Registration not accepted")) return;

    // This runs only after the user presses "Yes, register".
    function register() {
        if (!createRegistration(id, data)) return;
        drawEvent();
        showDone(data.name);
    }
    const details = [`Student ID: ${data.studentId}`, `Name: ${data.name}`, `Email: ${data.email}`, `Phone: ${data.phone}`];
    askToConfirm("Register this student?", "Check the details first.", "Yes, register", register, details, "question");
});

// Start: show the event, or a message when the id is wrong.
if (event) drawEvent();
else document.querySelector("main").innerHTML = `<h1>Event not found</h1><p><a href="events.html">See all events</a></p>`;
