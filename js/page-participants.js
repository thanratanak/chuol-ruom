/* page-participants.js - search, edit, remove, attendance, export and print. */

const form = byId("editForm");
let editedId = null; // the registration we are editing

// Search, filter and sort: returns only the registrations the user wants to see.
function getVisible() {
    const words = byId("search").value.trim().toLowerCase();
    const eventId = byId("eventFilter").value;
    const sort = byId("sort").value;

    return registrations
        .filter(item => (item.name + item.studentId + item.email).toLowerCase().includes(words))
        .filter(item => !eventId || item.eventId === eventId)
        .sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : b.registeredAt.localeCompare(a.registeredAt));
}

// Makes one table row for each registration.
function drawParticipants() {
    const visible = getVisible();
    byId("count").textContent = plural(visible.length, "registration");
    byId("rows").innerHTML = visible.map(function (item) {
        const event = findEvent(item.eventId);
        const id = item.registrationId;
        // Attendance can be marked only when the day of the event has come.
        const attendance = event.eventDate > today()
            ? "<small>Not started</small>"
            : `<input type="checkbox" aria-label="Attended" onchange="markAttended('${id}', this.checked)" ${item.attended ? "checked" : ""}>`;
        return `
        <tr>
            <td data-label="Student"><b>${escapeHtml(item.name)}</b><small>${escapeHtml(item.studentId)}</small></td>
            <td data-label="Contact">${escapeHtml(item.email)}<small>${escapeHtml(item.phone)}</small></td>
            <td data-label="Event">${escapeHtml(event.title)}</td>
            <td data-label="Registered">${formatDate(item.registeredAt)}</td>
            <td data-label="Attended">${attendance}</td>
            <td class="actions">
                <button class="icon-button" onclick="openForm('${id}')" title="Edit">${icon("edit")}</button>
                <button class="icon-button" onclick="removeStudent('${id}')" title="Remove">${icon("trash")}</button>
            </td>
        </tr>`;
    }).join("") || `<tr><td class="empty" colspan="6">No participants found.</td></tr>`;
}

// Opens the edit form with the details of one student.
function openForm(id) {
    editedId = id;
    fillForm(form, findRegistration(id));
    byId("editDialog").showModal();
}

// Asks first, then removes the registration.
function removeStudent(id) {
    askToConfirm(`Remove ${findRegistration(id).name}?`, "The registration will be deleted and the seat becomes free.", "Remove", function () {
        if (deleteRegistration(id)) showMessage("Registration removed.");
        drawParticipants();
    });
}

// The checkbox in the "Attended" column.
function markAttended(id, attended) {
    if (updateRegistration(id, { attended })) showMessage(attended ? "Marked as attended." : "Marked as not attended.");
}

// When the user presses "Save changes".
form.addEventListener("submit", function (submit) {
    submit.preventDefault(); // stop the browser from reloading the page
    const data = readForm(form);
    const errors = checkStudent(data, findRegistration(editedId).eventId, editedId);
    if (!isValid(form, errors, "Changes not saved")) return;

    byId("editDialog").close();
    if (updateRegistration(editedId, data)) showMessage("Changes saved.");
    drawParticipants();
});

// Downloads the list as a CSV file, which opens in Excel.
function exportCsv() {
    const visible = getVisible();
    if (visible.length === 0) return showProblem("Nothing to export", "The list is empty.");

    // One line for each student, with a comma between the values.
    let csv = "Student ID,Name,Email,Phone,Event,Registered,Attended\n";
    visible.forEach(function (item) {
        const title = findEvent(item.eventId).title.replaceAll('"', "'"); // a " inside the title would break the line
        csv += `${item.studentId},"${item.name.replaceAll('"', "'")}","${item.email}",${item.phone},"${title}",${item.registeredAt},${item.attended ? "Yes" : "No"}\n`;
    });

    // Make a link to the file and click it with code.
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\uFEFF" + csv])); // \uFEFF makes Excel read Khmer correctly
    link.download = "participants.csv";
    link.click();
    showMessage("CSV file downloaded.");
}

// Prints a list with an empty column for signatures.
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

// Start: put the events in the filter.
sortByDate(events).forEach(event => byId("eventFilter").add(new Option(event.title, event.eventId)));

// participants.html?event=EV-001 opens with that event chosen.
const chosen = new URLSearchParams(location.search).get("event");
if (findEvent(chosen)) byId("eventFilter").value = chosen;

// Draw the table again each time the user types or chooses a filter.
byId("filters").addEventListener("input", drawParticipants);
drawParticipants();
