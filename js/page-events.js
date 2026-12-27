/* page-events.js - the event list, and the form to create or edit an event. */

const form = byId("eventForm");
let editedId = null; // null means we are creating a new event

function getVisibleEvents() {
    const words = byId("search").value.trim().toLowerCase();
    const category = byId("category").value;
    const show = byId("show").value;

    const found = events.filter(function (event) {
        const status = getStatus(event);
        return (event.title + event.venue).toLowerCase().includes(words)
            && (!category || event.category === category)
            && (show === "All" || show === status || (show === "Upcoming" && status !== "Past"));
    });

    if (byId("sort").value === "title") return found.sort((a, b) => a.title.localeCompare(b.title));
    if (byId("sort").value === "seats") return found.sort((a, b) => seatsLeft(b) - seatsLeft(a));
    return sortByDate(found);
}

function drawEvents() {
    const visible = getVisibleEvents();
    byId("count").textContent = plural(visible.length, "event");
    byId("eventList").innerHTML = visible.map(function (event) {
        const date = toDate(event.eventDate);
        return `
        <li class="event-row">
            <div class="date"><span>${date.toLocaleDateString("en-GB", { month: "short" })}</span><b>${date.getDate()}</b></div>
            <div>
                <h2><a href="event-details.html?id=${event.eventId}">${escapeHtml(event.title)}</a></h2>
                <p>${icon("clock")} ${formatDate(event.eventDate)}, ${formatTime(event.eventTime)}</p>
                <p>${icon("place")} ${escapeHtml(event.venue)}</p>
            </div>
            <div><p>${eventLabels(event)}</p><p>Register by ${formatDate(event.deadline)}</p></div>
            ${capacityBar(event)}
            <div class="actions">
                <button class="icon-button" onclick="openForm('${event.eventId}')" title="Edit">${icon("edit")}</button>
                <button class="icon-button" onclick="removeEvent('${event.eventId}')" title="Delete">${icon("trash")}</button>
            </div>
        </li>`;
    }).join("") || `<li class="empty">No events found. Change the filters, or create an event.</li>`;
}

function openForm(id = null) {
    editedId = id;
    fillForm(form, id ? findEvent(id) : {});
    byId("formTitle").textContent = id ? "Edit event" : "Create event";
    byId("eventDialog").showModal();
}

function removeEvent(id) {
    const count = studentsOf(id).length;
    askToConfirm(`Delete "${findEvent(id).title}"?`, `This also deletes ${plural(count, "registration")}. It cannot be undone.`, "Delete event", function () {
        if (deleteEvent(id)) showMessage("Event deleted.");
        drawEvents();
    });
}

form.addEventListener("submit", function (submit) {
    submit.preventDefault();
    const data = readForm(form);
    if (!isValid(form, checkEvent(data, findEvent(editedId)), "Event not saved")) return;

    byId("eventDialog").close();
    if (editedId ? updateEvent(editedId, data) : createEvent(data)) showMessage("Event saved.");
    drawEvents();
});

CATEGORIES.forEach(function (name) {
    byId("category").add(new Option(name));
    form.elements.category.add(new Option(name));
});
byId("filters").addEventListener("input", drawEvents);
drawEvents();

// events.html?new=1 opens an empty form, events.html?edit=EV-003 opens that event.
const address = new URLSearchParams(location.search);
if (address.has("new")) openForm();
if (findEvent(address.get("edit"))) openForm(address.get("edit"));
if (location.search) history.replaceState(null, "", "events.html");
