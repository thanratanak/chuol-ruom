/* page-event-details.js - one event, and the form to register a student. */

const id = new URLSearchParams(location.search).get("id");
const event = findEvent(id);
const form = byId("registerForm");

function drawEvent() {
    byId("eventInfo").innerHTML = `
        <p>${eventLabels(event)}</p>
        <h1>${escapeHtml(event.title)}</h1>
        <p>${icon("calendar")} ${formatDate(event.eventDate)} <small>${relativeDay(event.eventDate)}</small></p>
        <p>${icon("clock")} ${formatTime(event.eventTime)}</p>
        <p>${icon("place")} ${escapeHtml(event.venue)}</p>
        <p class="description">${escapeHtml(event.description)}</p>
        <a class="button plain" href="events.html?edit=${id}">${icon("edit")} Edit event</a>`;

    const messages = {
        Open: `${plural(seatsLeft(event), "seat")} left. Registration closes ${relativeDay(event.deadline)}.`,
        Full: "Every seat is taken.",
        Closed: `Registration closed on ${formatDate(event.deadline)}.`,
        Past: "This event has already started."
    };
    byId("seats").innerHTML = capacityBar(event) + `<p>${messages[getStatus(event)]}</p>`;
    form.hidden = getStatus(event) !== "Open";

    byId("names").innerHTML = studentsOf(id).map(item => `
        <li>${escapeHtml(item.name)} <small>${escapeHtml(item.studentId)}</small></li>`).join("")
        || `<li class="empty">No one has registered yet.</li>`;
}

// Shows the result in the place of the form.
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

form.addEventListener("submit", function (submit) {
    submit.preventDefault();
    const data = readForm(form);
    if (getStatus(event) !== "Open") return showProblem("Registration not accepted", "Registration is no longer open.");
    if (!isValid(form, checkStudent(data, id), "Registration not accepted")) return;

    askToConfirm("Register this student?", "Check the details first.", "Yes, register", function () {
        if (!createRegistration(id, data)) return;
        drawEvent();
        showDone(data.name);
    }, [`Student ID: ${data.studentId}`, `Name: ${data.name}`, `Email: ${data.email}`, `Phone: ${data.phone}`]);
});

if (event) drawEvent();
else document.querySelector("main").innerHTML = `<h1>Event not found</h1><p><a href="events.html">See all events</a></p>`;
