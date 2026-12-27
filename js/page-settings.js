/* page-settings.js - organiser name, sample data, and delete all records. */

// Show the saved name in the form.
const form = byId("organiserForm");
form.elements.organiser.value = organiser;

// When the user presses "Save name".
form.addEventListener("submit", function (submit) {
    submit.preventDefault(); // stop the browser from reloading the page
    const name = readForm(form).organiser;
    const errors = name ? {} : { organiser: "Enter a name." };
    if (!isValid(form, errors, "Name not saved")) return;

    organiser = name;
    if (saveData()) showMessage("Name saved.");
});

// Replaces everything with the sample data.
function resetSample() {
    askToConfirm("Load the sample data?", "Your current records will be replaced.", "Load sample data", function () {
        if (loadSampleData()) showMessage("Sample data loaded.");
    });
}

// Empties both lists.
function deleteAll() {
    askToConfirm("Delete all records?", "Every event and registration will be deleted. It cannot be undone.", "Delete everything", function () {
        events = [];
        registrations = [];
        if (saveData()) showMessage("All records deleted.");
    });
}
