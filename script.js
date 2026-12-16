/* =========================================================
   Twin Cities Animal Rescue - script.js
   Touchstone 4: Interactivity and Client-Side Data

   1. "Find Your Way to Help" tool (services.html)
      - filter ways to help by category
      - save / remove interests
   2. Saved interests summary + form pre-fill (contact.html)
   3. JavaScript form validation (contact.html)
   4. localStorage to remember interests and contact details
   ========================================================= */

/* ---------- Data: array of objects ---------- */
const helpOptions = [
  {
    id: "dog-walker",
    title: "Dog Walker",
    category: "volunteer",
    commitment: "2-4 hours per week",
    description: "Walk and exercise dogs waiting in foster homes. Must be 16 or older."
  },
  {
    id: "event-helper",
    title: "Adoption Event Helper",
    category: "volunteer",
    commitment: "1 weekend per month",
    description: "Greet visitors and help families meet pets at weekend adoption events."
  },
  {
    id: "transport-driver",
    title: "Transport Driver",
    category: "volunteer",
    commitment: "Flexible",
    description: "Drive pets to vet visits and foster homes. A valid driver's license is required."
  },
  {
    id: "short-term-foster",
    title: "Short-Term Foster",
    category: "foster",
    commitment: "2-8 weeks",
    description: "Care for a dog or cat at home until it is adopted. Food and vet care are provided."
  },
  {
    id: "kitten-foster",
    title: "Kitten and Puppy Foster",
    category: "foster",
    commitment: "4-6 weeks",
    description: "Help young animals grow strong enough for adoption. Free training is included."
  },
  {
    id: "adopt-dog-cat",
    title: "Adopt a Dog or Cat",
    category: "adopt",
    commitment: "A lifetime of love",
    description: "Meet our dogs and cats and give one a permanent home. Fees range from $50 to $250."
  },
  {
    id: "adopt-small-pet",
    title: "Adopt a Small Pet",
    category: "adopt",
    commitment: "A lifetime of love",
    description: "Guinea pigs and rabbits make gentle companions for families and apartments."
  }
];

/* ---------- Data: objects for settings and messages ---------- */
const STORAGE_KEYS = {
  interests: "tcar-saved-interests",
  contact: "tcar-contact-details"
};

const categoryLabels = {
  all: "All Ways to Help",
  volunteer: "Volunteer",
  foster: "Foster",
  adopt: "Adopt"
};

/* Maps a help category to the matching option in the contact form */
const categoryToInterest = {
  volunteer: "volunteer",
  foster: "foster",
  adopt: "adoption"
};

const errorMessages = {
  nameMissing: "Please enter your full name.",
  nameShort: "Your name must be at least 2 characters long.",
  emailMissing: "Please enter your email address.",
  emailInvalid: "Please enter a valid email address, such as name@example.com.",
  interestMissing: "Please choose what you are interested in.",
  experienceMissing: "Please select your experience with pets.",
  messageLong: "Your message must be 500 characters or fewer."
};

/* ---------- Data: array of saved interest ids ---------- */
let savedInterests = [];
let currentFilter = "all";

/* =========================================================
   Storage helpers
   ========================================================= */
function loadSavedInterests() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.interests);
    savedInterests = stored ? JSON.parse(stored) : [];
  } catch (error) {
    savedInterests = [];
  }
}

function storeSavedInterests() {
  try {
    localStorage.setItem(STORAGE_KEYS.interests, JSON.stringify(savedInterests));
  } catch (error) {
    /* Storage can be unavailable in private mode; the page still works. */
  }
}

function findOption(id) {
  return helpOptions.find(function (option) {
    return option.id === id;
  });
}

/* =========================================================
   1. Find Your Way to Help (services.html)
   ========================================================= */
function getFilteredOptions(category) {
  if (category === "all") {
    return helpOptions;
  }
  return helpOptions.filter(function (option) {
    return option.category === category;
  });
}

function createOptionCard(option) {
  const isSaved = savedInterests.includes(option.id);
  const card = document.createElement("article");
  card.innerHTML =
    "<h3>" + option.title + "</h3>" +
    '<p class="tag">' + categoryLabels[option.category] + " &middot; " + option.commitment + "</p>" +
    "<p>" + option.description + "</p>";

  const button = document.createElement("button");
  button.type = "button";
  button.className = isSaved ? "save-button saved" : "save-button";
  button.textContent = isSaved ? "Saved ✓ (Remove)" : "Save to My Interests";
  button.setAttribute("aria-pressed", isSaved ? "true" : "false");
  button.addEventListener("click", function () {
    toggleInterest(option.id);
  });

  card.appendChild(button);
  return card;
}

function renderHelpOptions() {
  const list = document.getElementById("help-list");
  const status = document.getElementById("filter-status");
  if (!list) return;

  const options = getFilteredOptions(currentFilter);
  list.innerHTML = "";
  options.forEach(function (option) {
    list.appendChild(createOptionCard(option));
  });

  if (status) {
    status.textContent = "Showing " + options.length + " option" +
      (options.length === 1 ? "" : "s") + ": " + categoryLabels[currentFilter];
  }
}

function setFilter(category) {
  currentFilter = category;
  const buttons = document.querySelectorAll(".filter-button");
  buttons.forEach(function (button) {
    const isActive = button.dataset.filter === category;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
  renderHelpOptions();
}

function toggleInterest(id) {
  if (savedInterests.includes(id)) {
    savedInterests = savedInterests.filter(function (savedId) {
      return savedId !== id;
    });
  } else {
    savedInterests.push(id);
  }
  storeSavedInterests();
  renderHelpOptions();
  renderSavedList();
}

function clearInterests() {
  savedInterests = [];
  storeSavedInterests();
  renderHelpOptions();
  renderSavedList();
}

function renderSavedList() {
  const savedList = document.getElementById("saved-list");
  const savedCount = document.getElementById("saved-count");
  const clearButton = document.getElementById("clear-interests");
  if (!savedList) return;

  savedList.innerHTML = "";
  if (savedInterests.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "You have not saved any interests yet. Use the Save buttons above.";
    savedList.appendChild(empty);
  } else {
    savedInterests.forEach(function (id) {
      const option = findOption(id);
      if (option) {
        const item = document.createElement("li");
        item.textContent = option.title + " (" + categoryLabels[option.category] + ")";
        savedList.appendChild(item);
      }
    });
  }

  if (savedCount) {
    savedCount.textContent = savedInterests.length;
  }
  if (clearButton) {
    clearButton.hidden = savedInterests.length === 0;
  }
}

function setUpHelpFinder() {
  if (!document.getElementById("help-list")) return;

  document.querySelectorAll(".filter-button").forEach(function (button) {
    button.addEventListener("click", function () {
      setFilter(button.dataset.filter);
    });
  });

  const clearButton = document.getElementById("clear-interests");
  if (clearButton) {
    clearButton.addEventListener("click", clearInterests);
  }

  setFilter("all");
  renderSavedList();
}

/* =========================================================
   2. Saved interests on the contact page
   ========================================================= */
function showSavedSummary() {
  const summary = document.getElementById("saved-summary");
  if (!summary) return;

  if (savedInterests.length === 0) {
    summary.hidden = true;
    return;
  }

  const titles = savedInterests
    .map(findOption)
    .filter(Boolean)
    .map(function (option) {
      return option.title;
    });

  summary.hidden = false;
  summary.innerHTML =
    "<strong>Your saved interests:</strong> " + titles.join(", ") +
    '. We added them to your message below. <a href="services.html">Change my interests</a>';
}

function prefillFromInterests() {
  const interest = document.getElementById("interest");
  const message = document.getElementById("message");
  if (!interest || savedInterests.length === 0) return;

  const firstOption = findOption(savedInterests[0]);
  if (firstOption && interest.value === "") {
    interest.value = categoryToInterest[firstOption.category];
  }

  if (message && message.value.trim() === "") {
    const titles = savedInterests
      .map(findOption)
      .filter(Boolean)
      .map(function (option) {
        return option.title;
      });
    message.value = "I am interested in: " + titles.join(", ") + ".";
  }
}

function prefillContactDetails() {
  const nameField = document.getElementById("name");
  const emailField = document.getElementById("email");
  if (!nameField || !emailField) return;

  try {
    const stored = localStorage.getItem(STORAGE_KEYS.contact);
    if (!stored) return;
    const details = JSON.parse(stored);
    if (nameField.value === "") nameField.value = details.name || "";
    if (emailField.value === "") emailField.value = details.email || "";
  } catch (error) {
    /* Ignore unreadable stored data. */
  }
}

function saveContactDetails(name, email) {
  try {
    localStorage.setItem(STORAGE_KEYS.contact, JSON.stringify({ name: name, email: email }));
  } catch (error) {
    /* Storage unavailable; submission still succeeds. */
  }
}

/* =========================================================
   3. Form validation (contact.html)
   ========================================================= */
function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(fieldId + "-error");
  if (error) error.textContent = message;
  if (field) {
    field.classList.add("invalid");
    field.setAttribute("aria-invalid", "true");
  }
}

function clearError(fieldId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(fieldId + "-error");
  if (error) error.textContent = "";
  if (field) {
    field.classList.remove("invalid");
    field.removeAttribute("aria-invalid");
  }
}

function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailPattern.test(email);
}

function validateName() {
  const value = document.getElementById("name").value.trim();
  if (value === "") {
    showError("name", errorMessages.nameMissing);
    return false;
  }
  if (value.length < 2) {
    showError("name", errorMessages.nameShort);
    return false;
  }
  clearError("name");
  return true;
}

function validateEmail() {
  const value = document.getElementById("email").value.trim();
  if (value === "") {
    showError("email", errorMessages.emailMissing);
    return false;
  }
  if (!isValidEmail(value)) {
    showError("email", errorMessages.emailInvalid);
    return false;
  }
  clearError("email");
  return true;
}

function validateInterest() {
  if (document.getElementById("interest").value === "") {
    showError("interest", errorMessages.interestMissing);
    return false;
  }
  clearError("interest");
  return true;
}

function validateExperience() {
  const checked = document.querySelector('input[name="experience"]:checked');
  const error = document.getElementById("experience-error");
  if (!checked) {
    if (error) error.textContent = errorMessages.experienceMissing;
    return false;
  }
  if (error) error.textContent = "";
  return true;
}

function validateMessage() {
  const value = document.getElementById("message").value;
  if (value.length > 500) {
    showError("message", errorMessages.messageLong);
    return false;
  }
  clearError("message");
  return true;
}

function updateCharacterCount() {
  const message = document.getElementById("message");
  const counter = document.getElementById("message-count");
  if (message && counter) {
    counter.textContent = message.value.length + " / 500 characters";
  }
}

function validateForm() {
  const results = [
    validateName(),
    validateEmail(),
    validateInterest(),
    validateExperience(),
    validateMessage()
  ];
  return results.every(function (result) {
    return result === true;
  });
}

function focusFirstError() {
  const firstInvalid = document.querySelector('[aria-invalid="true"]');
  if (firstInvalid) {
    firstInvalid.focus();
  } else if (!document.querySelector('input[name="experience"]:checked')) {
    document.getElementById("exp-none").focus();
  }
}

function handleSubmit(event) {
  event.preventDefault();
  const success = document.getElementById("form-success");

  if (!validateForm()) {
    if (success) success.hidden = true;
    focusFirstError();
    return;
  }

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  saveContactDetails(name, email);

  if (success) {
    success.hidden = false;
    success.textContent = "Thank you, " + name +
      "! Your interest form was received. Our coordinator will email " +
      email + " within three business days.";
    success.focus();
  }
}

function recheckWhileTyping(fieldId, validator) {
  const field = document.getElementById(fieldId);
  field.addEventListener("input", function () {
    if (field.classList.contains("invalid")) {
      validator();
    }
  });
}

function setUpFormValidation() {
  const form = document.getElementById("interest-form");
  if (!form) return;

  /* Turn off browser pop-ups so our messages appear next to each field */
  form.setAttribute("novalidate", "");
  form.addEventListener("submit", handleSubmit);

  /* Re-check a field while the user is fixing it, so its error message
     disappears as they type instead of when they click somewhere else */
  recheckWhileTyping("name", validateName);
  recheckWhileTyping("email", validateEmail);
  document.getElementById("interest").addEventListener("change", validateInterest);
  document.querySelectorAll('input[name="experience"]').forEach(function (radio) {
    radio.addEventListener("change", validateExperience);
  });
  document.getElementById("message").addEventListener("input", function () {
    updateCharacterCount();
    validateMessage();
  });

  updateCharacterCount();
}

/* =========================================================
   Start everything when the page loads
   ========================================================= */
function init() {
  loadSavedInterests();
  setUpHelpFinder();
  showSavedSummary();
  prefillContactDetails();
  prefillFromInterests();
  setUpFormValidation();
}

document.addEventListener("DOMContentLoaded", init);
