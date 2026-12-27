/* page-dashboard.js - totals, calendar, next events and latest activity. */

const month = toDate(today().slice(0, 8) + "01"); // the first day of the shown month
const upcoming = sortByDate(events.filter(event => !hasStarted(event)));
const linkTo = event => `<a href="pages/event-details.html?id=${event.eventId}">${escapeHtml(event.title)}</a>`;

function drawTotals() {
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

function drawCalendar() {
    const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const emptyDays = (month.getDay() + 6) % 7; // the week starts on Monday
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

function changeMonth(step) {
    month.setMonth(month.getMonth() + step);
    drawCalendar();
}

function drawNextEvents() {
    const [next, ...later] = upcoming;
    if (!next) return byId("nextEvent").innerHTML = `<p class="empty">Nothing is planned yet.</p>`;

    byId("nextEvent").innerHTML = `
        <h3>${linkTo(next)}</h3>
        <p>${formatDate(next.eventDate)} at ${formatTime(next.eventTime)}, ${relativeDay(next.eventDate)}</p>
        <p>${escapeHtml(next.venue)}</p>
        ${capacityBar(next)}
        <ul class="list">${later.slice(0, 3).map(event => `
            <li>${linkTo(event)} <small>${formatDate(event.eventDate)}</small></li>`).join("")}
        </ul>`;
}

function drawActivity() {
    const latest = [...registrations].sort((a, b) => b.registeredAt.localeCompare(a.registeredAt)).slice(0, 5);
    const past = events.filter(hasStarted);

    byId("latest").innerHTML = latest.map(item => `
        <li><b>${escapeHtml(item.name)}</b> <span>${escapeHtml(findEvent(item.eventId).title)}</span> <small>${relativeDay(item.registeredAt)}</small></li>`).join("")
        || `<li class="empty">No one has registered yet.</li>`;

    byId("attendance").innerHTML = past.map(function (event) {
        const list = studentsOf(event.eventId);
        const came = list.filter(item => item.attended).length;
        return `<li>${linkTo(event)} <small>${came} of ${list.length} came</small></li>`;
    }).join("") || `<li class="empty">No past events yet.</li>`;
}

byId("todayText").textContent = formatDate(today());
drawTotals();
drawCalendar();
drawNextEvents();
drawActivity();
