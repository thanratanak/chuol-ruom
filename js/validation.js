/* validation.js - reads the forms and checks what the user typed. */

/* ---------- 1. Regular expressions ----------
   ^ is the start of the text and $ is the end. */

// some text @ some text . at least 2 letters
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

// starts with 0, then a digit 1-9, then 7 or 8 more digits: 012345678
const PHONE = /^0[1-9]\d{7,8}$/;

// 3 to 15 capital letters, digits or "-": ST-24001
const STUDENT_ID = /^[A-Z0-9-]{3,15}$/;

// 2 to 60 characters, but no digits or symbols. Khmer names work too.
const NAME = /^[^0-9<>@#$%&*=+]{2,60}$/;


/* ---------- 2. Rules ----------
   Both functions return the errors they find: { email: "Enter an email ..." }
   An empty object {} means everything is correct. */

// oldEvent is the event we are editing. It is undefined for a new event.
function checkEvent(data, oldEvent) {
    const errors = {};
    const registered = oldEvent ? studentsOf(oldEvent.eventId).length : 0;
    const dateChanged = data.eventDate !== oldEvent?.eventDate;

    if (data.title.length < 3) errors.title = "Enter a title with at least 3 characters.";
    if (!data.category) errors.category = "Choose a category.";
    if (!data.venue) errors.venue = "Enter where the event takes place.";
    if (!data.eventTime) errors.eventTime = "Choose a start time.";

    if (!data.eventDate) errors.eventDate = "Choose the event date.";
    else if (dateChanged && data.eventDate < today()) errors.eventDate = "The event date cannot be in the past.";

    if (!data.deadline) errors.deadline = "Choose the last day to register.";
    else if (data.eventDate && data.deadline > data.eventDate) errors.deadline = "The deadline must be on or before the event date.";

    if (!Number.isInteger(data.capacity) || data.capacity < 1) errors.capacity = "Enter a whole number, 1 or more.";
    else if (data.capacity < registered) errors.capacity = `${plural(registered, "student")} already registered. Capacity cannot be lower.`;

    return errors;
}

// oldId is the registration we are editing, so we do not compare it with itself.
function checkStudent(data, eventId, oldId) {
    const errors = {};
    const others = studentsOf(eventId).filter(item => item.registrationId !== oldId);

    // test() returns true when the text matches the regular expression.
    if (!STUDENT_ID.test(data.studentId)) errors.studentId = "Enter a student ID like ST-24001.";
    if (!NAME.test(data.name)) errors.name = "Enter the full name without numbers or symbols.";
    if (!EMAIL.test(data.email)) errors.email = "Enter an email like name@example.com.";
    if (!PHONE.test(data.phone)) errors.phone = "Enter a phone number like 012 345 678.";

    // The same student cannot register twice for one event.
    if (others.find(item => item.studentId === data.studentId)) errors.studentId = "This student ID is already registered for this event.";
    if (others.find(item => item.email === data.email)) errors.email = "This email is already registered for this event.";

    return errors;
}


/* ---------- 3. Forms ---------- */

// Reads a form into an object: { title: "...", venue: "..." }
function readForm(form) {
    const data = {};
    for (const [name, value] of new FormData(form)) data[name] = value.trim(); // trim removes spaces at the ends

    // Clean some values, so the same thing is always saved the same way.
    if (data.capacity !== undefined) data.capacity = Number(data.capacity);
    if (data.studentId) data.studentId = data.studentId.toUpperCase();
    if (data.email) data.email = data.email.toLowerCase();
    if (data.phone) data.phone = data.phone.replace(/[\s-]/g, "").replace("+855", "0"); // +855 12 345 678 -> 012345678
    return data;
}

// Puts a record into the form, for editing. An empty record {} gives an empty form.
function fillForm(form, record) {
    form.reset();
    clearErrors(form);
    for (const name in record) {
        if (form.elements[name]) form.elements[name].value = record[name];
    }
}

// Removes the old red errors.
function clearErrors(form) {
    form.querySelectorAll(".error").forEach(item => item.remove());
    form.querySelectorAll(".wrong").forEach(item => item.classList.remove("wrong"));
}

// Shows the errors under the fields and in a popup. Returns true when there are no errors.
function isValid(form, errors, title) {
    clearErrors(form);
    const names = Object.keys(errors); // the fields that are wrong
    if (names.length === 0) return true;

    names.forEach(function (name) {
        const field = form.elements[name];
        field.classList.add("wrong");
        field.insertAdjacentHTML("afterend", `<span class="error">${errors[name]}</span>`);
    });
    form.querySelector(".wrong").focus(); // go to the first wrong field
    showProblem(title, `${plural(names.length, "field")} to correct:`, Object.values(errors));
    return false;
}
