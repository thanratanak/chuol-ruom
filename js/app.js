/* app.js - used by every page: the menu, dates, messages and popups. */

// Pages inside the "pages" folder must go up one folder to find the images.
const ROOT = location.pathname.includes("/pages/") ? "../" : "";

// Short way to find an element by its id.
const byId = id => document.getElementById(id);

// Makes the HTML of one icon, for example icon("trash").
const icon = name => `<img class="icon" src="${ROOT}assets/icons/${name}.png" alt="">`;


/* ---------- 1. Top bar and menu ---------- */

// Each menu link: name, icon, file.
const MENU = [
    ["Dashboard", "dashboard", "index.html"],
    ["Events", "calendar", "pages/events.html"],
    ["Participants", "people", "pages/participants.html"],
    ["Settings", "settings", "pages/settings.html"]
];

// Turn the list above into links. aria-current marks the page we are on (yellow).
const menuLinks = MENU.map(([name, picture, file]) => `
    <a href="${ROOT + file}" ${name === document.body.dataset.page ? 'aria-current="page"' : ""}>${icon(picture)} ${name}</a>`).join("");

// Put the menu at the start of the page. We write it once here, not in all five HTML files.
document.body.insertAdjacentHTML("afterbegin", `
    <header class="topbar">
        <button class="menu-button" id="menuButton" aria-label="Hide or show the menu">${icon("menu")}</button>
        <a class="brand" href="${ROOT}index.html">
            <img src="${ROOT}assets/images/logo.png" alt="">
            <span>Chuol Ruom <small>Event registration</small></span>
        </a>
    </header>
    <nav class="sidebar">${menuLinks}</nav>`);

// phone.matches is true when the screen is 680px or smaller.
const phone = window.matchMedia("(max-width: 680px)");

// The CSS class "menu-hidden" hides the menu.
const hideMenu = isHidden => document.body.classList.toggle("menu-hidden", isHidden);

// On a phone the menu starts hidden. On a laptop we remember the last choice.
function startMenu() {
    hideMenu(phone.matches || sessionStorage.getItem("menu") === "hidden");
}

startMenu();
phone.addEventListener("change", startMenu); // when the window becomes small or big

document.addEventListener("click", function (click) {
    if (click.target.closest("#menuButton")) {
        // The menu button: hide the menu if it is open, show it if it is hidden.
        const isHidden = document.body.classList.toggle("menu-hidden");
        if (!phone.matches) sessionStorage.setItem("menu", isHidden ? "hidden" : "open");
    } else if (phone.matches && !click.target.closest(".sidebar")) {
        // On a phone, a touch outside the menu closes it.
        hideMenu(true);
    }
});


/* ---------- 2. Dates ----------
   We save dates as text: "2026-12-20" (year-month-day).
   In this order, < and > can compare two dates. */

// Date object -> "2026-12-20". padStart makes 5 into 05.
function toDateString(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0"); // January is 0, so we add 1
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

// "2026-12-20" -> Date object.
const toDate = (date, time = "00:00") => new Date(date + "T" + time);

// Today as text.
const today = () => toDateString(new Date());

// The date some days later. A minus number goes back.
function addDays(dateString, days) {
    const date = toDate(dateString);
    date.setDate(date.getDate() + days);
    return toDateString(date);
}

// "2026-12-20" -> "Sun, 20 Dec 2026"
function formatDate(date) {
    return toDate(date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

// "13:30" -> "1:30 PM"
function formatTime(time) {
    return toDate(today(), time).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

// Gives "today", "in 5 days" or "3 days ago".
function relativeDay(date) {
    const oneDay = 24 * 60 * 60 * 1000; // one day in milliseconds
    const days = Math.round((toDate(date) - toDate(today())) / oneDay);
    if (days === 0) return "today";
    if (days > 0) return `in ${plural(days, "day")}`;
    return `${plural(-days, "day")} ago`;
}


/* ---------- 3. Text ---------- */

// plural(1, "seat") -> "1 seat", plural(3, "seat") -> "3 seats"
const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

// Makes typed text safe. Without this, HTML typed in a name would run on our page.
function escapeHtml(text) {
    const box = document.createElement("div");
    box.textContent = text;
    return box.innerHTML;
}


/* ---------- 4. Messages and popups ---------- */

// The green message at the bottom. It disappears after 4 seconds.
function showMessage(text) {
    document.querySelector(".message")?.remove(); // remove the old message, if there is one
    const message = document.createElement("p");
    message.className = "message";
    message.role = "status"; // screen readers read it aloud
    message.innerHTML = `${icon("check")} ${escapeHtml(text)}`;
    document.body.append(message);
    setTimeout(() => message.remove(), 4000);
}

// Builds and opens a popup. The two functions below use it.
function openPopup(picture, title, text, lines, buttons) {
    const popup = document.createElement("dialog");
    popup.className = "popup";
    popup.innerHTML = `
        <div class="popup-icon">${icon(picture)}</div>
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(text)}</p>
        <ul>${lines.map(line => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
        <form method="dialog" class="buttons">${buttons}</form>`;
    document.body.append(popup);
    popup.addEventListener("close", () => popup.remove());
    popup.showModal();
    return popup;
}

// Popup 1: tells the user why something was not accepted.
function showProblem(title, text, lines = []) {
    openPopup("warning", title, text, lines, `<button class="button">OK</button>`);
}

// Popup 2: asks first. The function onYes runs only when the user agrees.
// color "warning" makes the button red, for deleting.
function askToConfirm(title, text, buttonText, onYes, lines = [], color = "warning") {
    const popup = openPopup(color, title, text, lines, `
        <button class="button plain">Cancel</button>
        <button class="button ${color}" value="yes">${buttonText}</button>`);
    popup.addEventListener("close", function () {
        if (popup.returnValue === "yes") onYes();
    });
}
