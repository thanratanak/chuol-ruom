/* page-dashboard.js - totals, calendar, next events and latest activity. */

// The month in the calendar, starting with this month. slice(0, 8) keeps "2026-12-".
const month = toDate(today().slice(0, 8) + "01");

// Events that have not started, earliest first.
const upcoming = sortByDate(events.filter(event => !hasStarted(event)));

// A link to the details page of an event.
const linkTo = event => `<a href="pages/event-details.html?id=${event.eventId}">${escapeHtml(event.title)}</a>`;

// The four numbers at the top.
function drawTotals() {
    // reduce adds the free seats of all open events together.
    const openSeats = upcoming
        .filter(event => getStatus(event) === "Open")
        .reduce((total, event) => total + seatsLeft(event), 0);

    byId("totals").innerHTML = [
        ["Total events", events.length],
        ["Upcoming events", upcoming.length],
        ["Total registrations", registrations.length],
        ["Available seats", openSeats]
    ].map(([label, number]) => `<div><b>${number}</b> ${label}</div>`).join("");
}

// The calendar. Each day is one box.
function drawCalendar() {
    const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(); // day 0 of next month = last day of this month
    const emptyDays = (month.getDay() + 6) % 7; // empty boxes before day 1, because our week starts on Monday
    let html = `<div class="day"></div>`.repeat(emptyDays);

    for (let day = 1; day <= lastDay; day++) {
        const date = toDateString(new Date(month.getFullYear(), month.getMonth(), day));
        const list = events.filter(event => event.eventDate === date);
        html += `
            <div class="day ${date === today() ? "today" : ""}"><span>${day}</span>
                ${list.map(event => `<div class="${event.category}">${linkTo(event)}</div>`).join("")}
            </div>`;
    }
    byId("monthName").textContent = month.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    byId("days").innerHTML = html;
}

// The arrows: -1 is the month before, 1 is the next month.
function changeMonth(step) {
    month.setMonth(month.getMonth() + step);
    drawCalendar();
}

// The next event with its details, then three more events under it.
function drawNextEvents() {
    const next = upcoming[0];
    if (!next) {
        byId("nextEvent").innerHTML = `<p class="empty">Nothing is planned yet.</p>`;
        return;
    }

    byId("nextEvent").innerHTML = `
        <h3>${linkTo(next)}</h3>
        <p>${formatDate(next.eventDate)} at ${formatTime(next.eventTime)}, ${relativeDay(next.eventDate)}</p>
        <p>${escapeHtml(next.venue)}</p>
        ${capacityBar(next)}
        <ul class="list">${upcoming.slice(1, 4).map(event => `
            <li>${linkTo(event)} <small>${formatDate(event.eventDate)}</small></li>`).join("")}
        </ul>`;
}

// The five newest registrations.
function drawLatest() {
    const latest = [...registrations].sort((a, b) => b.registeredAt.localeCompare(a.registeredAt)).slice(0, 5);

    byId("latest").innerHTML = latest.map(item => `
        <li><b>${escapeHtml(item.name)}</b> <span>${escapeHtml(findEvent(item.eventId).title)}</span> <small>${relativeDay(item.registeredAt)}</small></li>`).join("")
        || `<li class="empty">No one has registered yet.</li>`;
}

// How many students came to each past event.
function drawAttendance() {
    byId("attendance").innerHTML = events.filter(hasStarted).map(function (event) {
        const list = studentsOf(event.eventId);
        const came = list.filter(item => item.attended).length;
        return `<li>${linkTo(event)} <small>${came} of ${list.length} came</small></li>`;
    }).join("") || `<li class="empty">No past events yet.</li>`;
}

// Start: draw every part of the page.
byId("todayText").textContent = formatDate(today());
drawTotals();
drawCalendar();
drawNextEvents();
drawLatest();
drawAttendance();
