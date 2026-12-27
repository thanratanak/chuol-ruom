/* page-participants.js - search, edit, remove, attendance, export and print. */

const form = byId("editForm");
let editedId = null;

const findRegistration = id => registrations.find(item => item.registrationId === id);

function getVisible() {
    const words = byId("search").value.trim().toLowerCase();
    const eventId = byId("eventFilter").value;
    const sort = byId("sort").value;

    return registrations
        .filter(item => (item.name + item.studentId + item.email).toLowerCase().includes(words))
        .filter(item => !eventId || item.eventId === eventId)
        .sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : b.registeredAt.localeCompare(a.registeredAt));
}

function drawParticipants() {
    const visible = getVisible();
    byId("count").textContent = plural(visible.length, "registration");
    byId("rows").innerHTML = visible.map(function (item) {
        const event = findEvent(item.eventId);
        const id = item.registrationId;
        return `
        <tr>
            <td data-label="Student"><b>${escapeHtml(item.name)}</b><small>${escapeHtml(item.studentId)}</small></td>
            <td data-label="Contact">${escapeHtml(item.email)}<small>${escapeHtml(item.phone)}</small></td>
            <td data-label="Event">${escapeHtml(event.title)}</td>
            <td data-label="Registered">${formatDate(item.registeredAt)}</td>
            <td data-label="Attended">${event.eventDate > today() ? "<small>Not started</small>"
                : `<input type="checkbox" aria-label="Attended" onchange="markAttended('${id}', this.checked)" ${item.attended ? "checked" : ""}>`}</td>
            <td class="actions">
                <button class="icon-button" onclick="openForm('${id}')" title="Edit">${icon("edit")}</button>
                <button class="icon-button" onclick="removeStudent('${id}')" title="Remove">${icon("trash")}</button>
            </td>
        </tr>`;
    }).join("") || `<tr><td class="empty" colspan="6">No participants found.</td></tr>`;
}

function openForm(id) {
    editedId = id;
    fillForm(form, findRegistration(id));
    byId("editDialog").showModal();
}

function removeStudent(id) {
    askToConfirm(`Remove ${findRegistration(id).name}?`, "The registration will be deleted and the seat becomes free.", "Remove", function () {
        if (deleteRegistration(id)) showMessage("Registration removed.");
        drawParticipants();
    });
}

function markAttended(id, attended) {
    if (updateRegistration(id, { attended })) showMessage(attended ? "Marked as attended." : "Marked as not attended.");
}

form.addEventListener("submit", function (submit) {
    submit.preventDefault();
    const data = readForm(form);
    const errors = checkStudent(data, findRegistration(editedId).eventId, editedId);
    if (!isValid(form, errors, "Changes not saved")) return;

    byId("editDialog").close();
    if (updateRegistration(editedId, data)) showMessage("Changes saved.");
    drawParticipants();
});

function exportCsv() {
    const rows = getVisible().map(item => [item.studentId, item.name, item.email, item.phone,
        findEvent(item.eventId).title, item.registeredAt, item.attended ? "Yes" : "No"]);
    if (rows.length === 0) return showProblem("Nothing to export", "The list is empty.");

    // Quotes keep a comma inside a value. The ' stops Excel from running a value as a formula.
    const cell = value => `"${value.replace(/^[=+@-]/, "'$&").replace(/"/g, '""')}"`;
    const csv = [["Student ID", "Name", "Email", "Phone", "Event", "Registered", "Attended"], ...rows]
        .map(row => row.map(cell).join(",")).join("\n");

    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\uFEFF" + csv])); // \uFEFF makes Excel read Khmer correctly
    link.download = "participants.csv";
    link.click();
    showMessage("CSV file downloaded.");
}

function printSheet() {
    const event = findEvent(byId("eventFilter").value);
    if (!event) return showProblem("Choose an event first", "An attendance sheet is for one event.");

    byId("sheet").innerHTML = `
        <h1>${escapeHtml(event.title)}</h1>
        <p>${escapeHtml(organiser)}, ${formatDate(event.eventDate)}, ${escapeHtml(event.venue)}</p>
        <table>
            <tr><th>No.</th><th>Student ID</th><th>Name</th><th>Phone</th><th>Signature</th></tr>
            ${studentsOf(event.eventId).map((item, index) => `
                <tr><td>${index + 1}</td><td>${escapeHtml(item.studentId)}</td><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.phone)}</td><td></td></tr>`).join("")}
        </table>`;
    window.print();
}

sortByDate(events).forEach(event => byId("eventFilter").add(new Option(event.title, event.eventId)));

// participants.html?event=EV-001 opens with that event chosen.
const chosen = new URLSearchParams(location.search).get("event");
if (findEvent(chosen)) byId("eventFilter").value = chosen;

byId("filters").addEventListener("input", drawParticipants);
drawParticipants();
