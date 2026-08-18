const form = document.getElementById("applicationForm");
const inputs = form.querySelectorAll("input, select, textarea");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const profileImage = document.getElementById("profileImage");
const imagePreviewContainer = document.getElementById("imagePreviewContainer");
const imagePreview = document.getElementById("imagePreview");
const removeImage = document.getElementById("removeImage");

const resume = document.getElementById("resume");
const resumeName = document.getElementById("resumeName");

const about = document.getElementById("about");
const charCount = document.getElementById("charCount");

const saveDraft = document.getElementById("saveDraft");
const clearDraft = document.getElementById("clearDraft");
const message = document.getElementById("message");

// Feature 1: Dynamic progress indicator
function updateProgress() {
    const requiredFields = [...form.querySelectorAll("[required]")];
    const completed = requiredFields.filter(field => field.value.trim() !== "").length;
    const percentage = Math.round((completed / requiredFields.length) * 100);

    progressFill.style.width = percentage + "%";
    progressText.textContent = percentage + "%";
}

inputs.forEach(input => {
    input.addEventListener("input", updateProgress);
    input.addEventListener("change", updateProgress);
});

// Feature 2: Image upload + preview
profileImage.addEventListener("change", function () {
    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showMessage("Please select a valid image file.", "error");
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        imagePreview.src = event.target.result;
        imagePreviewContainer.classList.remove("hidden");
    };

    reader.readAsDataURL(file);
});

removeImage.addEventListener("click", function () {
    profileImage.value = "";
    imagePreview.src = "";
    imagePreviewContainer.classList.add("hidden");
});

// Feature 3: Resume file name
resume.addEventListener("change", function () {
    if (this.files.length > 0) {
        const file = this.files[0];

        if (file.type !== "application/pdf") {
            showMessage("Please upload a PDF resume.", "error");
            this.value = "";
            resumeName.textContent = "No file selected";
            return;
        }

        resumeName.textContent = "Selected: " + file.name;
    } else {
        resumeName.textContent = "No file selected";
    }
});

// Feature 4: Character counter
about.addEventListener("input", function () {
    if (this.value.length > 500) {
        this.value = this.value.substring(0, 500);
    }

    charCount.textContent = this.value.length;
});

// Feature 5: Save and restore draft using localStorage
saveDraft.addEventListener("click", function () {
    const data = {};

    inputs.forEach(input => {
        if (input.type !== "file") {
            data[input.name || input.id] = input.value;
        }
    });

    localStorage.setItem("internshipApplicationDraft", JSON.stringify(data));
    showMessage("Application draft saved successfully!", "success");
});

function loadDraft() {
    const saved = localStorage.getItem("internshipApplicationDraft");

    if (!saved) return;

    const data = JSON.parse(saved);

    inputs.forEach(input => {
        const key = input.name || input.id;

        if (input.type !== "file" && data[key] !== undefined) {
            input.value = data[key];
        }
    });

    charCount.textContent = about.value.length;
    updateProgress();
}

clearDraft.addEventListener("click", function () {
    localStorage.removeItem("internshipApplicationDraft");
    form.reset();
    charCount.textContent = "0";
    resumeName.textContent = "No file selected";

    imagePreview.src = "";
    imagePreviewContainer.classList.add("hidden");

    updateProgress();
    showMessage("Saved draft cleared.", "success");
});

// Form validation + submission
form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.checkValidity()) {
        form.reportValidity();
        showMessage("Please complete all required fields.", "error");
        return;
    }

    showMessage(
        "Application submitted successfully! Your details have been received.",
        "success"
    );

    localStorage.removeItem("internshipApplicationDraft");
});

// Message helper
function showMessage(text, type) {
    message.textContent = text;
    message.className = "message " + type;

    setTimeout(() => {
        message.classList.add("hidden");
    }, 4000);
}

loadDraft();
updateProgress();
