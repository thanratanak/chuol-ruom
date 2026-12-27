/* app.js - used by every page: the menu, dates, popups and messages. */

// Pages inside the pages folder must go up one folder first.
const ROOT = location.pathname.includes("/pages/") ? "../" : "";

const byId = id => document.getElementById(id);
const icon = name => `<img class="icon" src="${ROOT}assets/icons/${name}.png" alt="">`;


/* ---------- Top bar and menu ---------- */

const MENU = [
    ["Dashboard", "dashboard", "index.html"],
    ["Events", "calendar", "pages/events.html"],
    ["Participants", "people", "pages/participants.html"],
    ["Settings", "settings", "pages/settings.html"]
];

// Written once here, so we do not repeat the same HTML in five pages.
document.body.insertAdjacentHTML("afterbegin", `
    <header class="topbar">
        <button class="menu-button" id="menuButton" aria-label="Hide or show the menu">${icon("menu")}</button>
        <a class="brand" href="${ROOT}index.html">
            <img src="${ROOT}assets/images/logo.png" alt="">
            <span>Chuol Ruom <small>Event registration</small></span>
        </a>
    </header>
    <nav class="sidebar" id="sidebar">
        ${MENU.map(([name, picture, file]) => `
            <a href="${ROOT + file}" ${name === document.body.dataset.page ? 'aria-current="page"' : ""}>${icon(picture)} ${name}</a>`).join("")}
    </nav>`);

// On a laptop the menu starts open. On a phone it starts hidden.
const phone = window.matchMedia("(max-width: 680px)");
const hideMenu = isHidden => document.body.classList.toggle("menu-hidden", isHidden);
const startMenu = () => hideMenu(phone.matches || sessionStorage.getItem("menu") === "hidden");

startMenu();
phone.addEventListener("change", startMenu);

document.addEventListener("click", function (click) {
    if (click.target.closest("#menuButton")) {
        const isHidden = document.body.classList.toggle("menu-hidden");
        if (!phone.matches) sessionStorage.setItem("menu", isHidden ? "hidden" : "open"); // for the next page
    } else if (phone.matches && !click.target.closest(".sidebar")) {
        hideMenu(true); // a touch outside the menu
    }
});


/* ---------- Dates ----------
   Dates are saved as "2026-12-20", so < and > compare them in the right order. */

function toDateString(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

const today = () => toDateString(new Date());

// Adding the time makes JavaScript use local time, not UTC.
const toDate = (date, time = "00:00") => new Date(date + "T" + time);

function addDays(dateString, days) {
    const date = toDate(dateString);
    date.setDate(date.getDate() + days);
    return toDateString(date);
}

const formatDate = date => toDate(date).toLocaleDateString("en-GB",
    { weekday: "short", day: "numeric", month: "short", year: "numeric" });

const formatTime = time => toDate(today(), time).toLocaleTimeString("en-US",
    { hour: "numeric", minute: "2-digit" });

// "today", "in 5 days" or "3 days ago"
function relativeDay(date) {
    const days = Math.round((toDate(date) - toDate(today())) / (24 * 60 * 60 * 1000));
    if (days === 0) return "today";
    return days > 0 ? `in ${plural(days, "day")}` : `${plural(-days, "day")} ago`;
}


/* ---------- Text, messages and popups ---------- */

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

// Makes text typed by a user safe to put into HTML.
function escapeHtml(text) {
    const box = document.createElement("div");
    box.textContent = text;
    return box.innerHTML.replace(/"/g, "&quot;");
}

// A green message after something worked.
function showMessage(text) {
    document.querySelector(".message")?.remove();
    document.body.insertAdjacentHTML("beforeend", `<p class="message" role="status">${icon("check")} ${escapeHtml(text)}</p>`);
    setTimeout(() => document.querySelector(".message")?.remove(), 4000);
}

function openPopup(picture, title, text, lines, buttons) {
    const popup = document.createElement("dialog");
    popup.className = "popup " + picture;
    popup.innerHTML = `
        <div class="popup-icon">${icon(picture)}</div>
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(text)}</p>
        <ul>${lines.map(line => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
        <form method="dialog" class="buttons">${buttons}</form>`;
    popup.addEventListener("close", () => popup.remove());
    document.body.append(popup);
    popup.showModal();
    return popup;
}

// Says why something was not accepted.
function showProblem(title, text, lines = []) {
    openPopup("warning", title, text, lines, `<button class="button">OK</button>`);
}

// Asks first. onYes runs only when the user agrees.
function askToConfirm(title, text, buttonText, onYes, lines = []) {
    const picture = lines.length > 0 ? "question" : "warning"; // details to check, or a delete
    const popup = openPopup(picture, title, text, lines, `
        <button class="button plain">Cancel</button>
        <button class="button ${picture}" value="yes">${buttonText}</button>`);
    popup.addEventListener("close", () => popup.returnValue === "yes" && onYes());
}
