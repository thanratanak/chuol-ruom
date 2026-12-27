/* validation.js - checks the forms with regular expressions and simple rules.
   Each check returns the errors, for example { email: "Enter an email ..." }. */

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE = /^0[1-9]\d{7,8}$/;                        // 012345678 or 0961234567
const STUDENT_ID = /^(?=.*\d)[A-Z0-9][A-Z0-9-]{2,14}$/; // ST-24001
const NAME = /^[\p{L}\p{M}\s.'\u200B-]{2,60}$/u;        // letters of any language, Khmer too

function checkEvent(data, oldEvent) {
    const errors = {};
    const registered = oldEvent ? studentsOf(oldEvent.eventId).length : 0;

    if (data.title.length < 3) errors.title = "Enter a title with at least 3 characters.";
    if (!data.category) errors.category = "Choose a category.";
    if (!data.venue) errors.venue = "Enter where the event takes place.";
    if (!data.eventDate) errors.eventDate = "Choose the event date.";
    else if (data.eventDate < today() && data.eventDate !== oldEvent?.eventDate) errors.eventDate = "The event date cannot be in the past.";
    if (!data.eventTime) errors.eventTime = "Choose a start time.";
    if (!data.deadline) errors.deadline = "Choose the last day to register.";
    else if (data.eventDate && data.deadline > data.eventDate) errors.deadline = "The deadline must be on or before the event date.";
    if (!Number.isInteger(data.capacity) || data.capacity < 1) errors.capacity = "Enter a whole number, 1 or more.";
    else if (data.capacity < registered) errors.capacity = `${plural(registered, "student")} already registered. Capacity cannot be lower.`;
    return errors;
}

// oldId is the registration being edited, so it is not compared with itself.
function checkStudent(data, eventId, oldId) {
    const errors = {};
    const others = studentsOf(eventId).filter(item => item.registrationId !== oldId);

    if (!STUDENT_ID.test(data.studentId)) errors.studentId = "Enter a student ID like ST-24001.";
    if (!NAME.test(data.name)) errors.name = "Enter the full name using letters only.";
    if (!EMAIL.test(data.email)) errors.email = "Enter an email like name@example.com.";
    if (!PHONE.test(data.phone)) errors.phone = "Enter a phone number like 012 345 678.";
    if (others.find(item => item.studentId === data.studentId)) errors.studentId = "This student ID is already registered for this event.";
    if (others.find(item => item.email === data.email)) errors.email = "This email is already registered for this event.";
    return errors;
}

// Reads a form into an object: { title: "...", venue: "..." }
function readForm(form) {
    const data = Object.fromEntries(new FormData(form));
    Object.keys(data).forEach(key => data[key] = data[key].trim());

    if ("capacity" in data) data.capacity = Number(data.capacity);
    if ("studentId" in data) data.studentId = data.studentId.toUpperCase();
    if ("email" in data) data.email = data.email.toLowerCase();
    if ("phone" in data) data.phone = data.phone.replace(/[\s()-]/g, "").replace(/^\+?855/, "0"); // +855 12 becomes 012
    return data;
}

// Puts the values of a record into the form fields with the same names.
function fillForm(form, record) {
    form.reset();
    clearErrors(form);
    Object.keys(record).forEach(key => form.elements[key] && (form.elements[key].value = record[key]));
}

function clearErrors(form) {
    form.querySelectorAll(".error").forEach(item => item.remove());
    form.querySelectorAll(".wrong").forEach(item => item.classList.remove("wrong"));
}

// Shows the errors under the fields and in a popup. Returns true when there are none.
function isValid(form, errors, title) {
    clearErrors(form);
    const names = Object.keys(errors);

    names.forEach(function (name) {
        form.elements[name].classList.add("wrong");
        form.elements[name].insertAdjacentHTML("afterend", `<span class="error">${errors[name]}</span>`);
    });
    if (names.length === 0) return true;

    form.querySelector(".wrong").focus();
    showProblem(title, `${plural(names.length, "field")} to correct:`, Object.values(errors));
    return false;
}
