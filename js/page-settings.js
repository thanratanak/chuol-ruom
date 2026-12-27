/* page-settings.js - organiser name, sample data, and delete all records. */

const form = byId("organiserForm");
form.elements.organiser.value = organiser;

form.addEventListener("submit", function (submit) {
    submit.preventDefault();
    const name = readForm(form).organiser;
    if (!isValid(form, name ? {} : { organiser: "Enter a name." }, "Name not saved")) return;
    organiser = name;
    if (saveData()) showMessage("Name saved.");
});

function resetSample() {
    askToConfirm("Load the sample data?", "Your current records will be replaced.", "Load sample data", function () {
        if (loadSampleData()) showMessage("Sample data loaded.");
    });
}

function deleteAll() {
    askToConfirm("Delete all records?", "Every event and registration will be deleted. It cannot be undone.", "Delete everything", function () {
        events = [];
        registrations = [];
        if (saveData()) showMessage("All records deleted.");
    });
}
