"use strict";

/* -----------------------------
   Global: year + theme toggle
-------------------------------- */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

const themeToggleBtn = document.getElementById("themeToggle");
const storedTheme = localStorage.getItem("befitTheme");

if (storedTheme === "light") document.body.classList.add("light");
if (themeToggleBtn) updateThemeIcon();

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("light");
    const mode = document.body.classList.contains("light") ? "light" : "dark";
    localStorage.setItem("befitTheme", mode);
    updateThemeIcon();
  });
}

function updateThemeIcon() {
  if (!themeToggleBtn) return;
  themeToggleBtn.textContent = document.body.classList.contains("light") ? "☀️" : "🌙";
}

/* -----------------------------
   Membership Registration
-------------------------------- */
const membershipTypes = ["Basic", "Standard", "Premium", "Student"]; // array
const form = document.getElementById("registrationForm");

// Populate membership select (DOM + loop)
const membershipSelect = document.getElementById("membershipType");
if (membershipSelect) {
  membershipSelect.innerHTML = `<option value="">Select a plan</option>`;
  for (let i = 0; i < membershipTypes.length; i++) {
    const opt = document.createElement("option");
    opt.value = membershipTypes[i];
    opt.textContent = membershipTypes[i];
    membershipSelect.appendChild(opt);
  }
}

// Form submit event
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // variables
    const data = {
      fullName: val("fullName"),
      email: val("email"),
      phone: val("phone"),
      age: val("age"),
      membershipType: val("membershipType"),
      goals: val("goals"),
      startDate: val("startDate"),
      experience: val("experience"),
      agree: document.getElementById("agree")?.checked === true
    };

    // array of errors
    const errors = validateForm(data);

    clearAllErrors(); // loop to clear

    if (errors.length > 0) {
      // loop to show errors
      for (let i = 0; i < errors.length; i++) {
        const { field, message } = errors[i];
        setError(field, message);
      }
      setStatus("Please fix the highlighted fields before submitting.");
      return;
    }

    setStatus(`Success! Welcome to BeFit, ${data.fullName}. Your "${data.membershipType}" request was submitted.`);
    form.reset();
  });

  const resetBtn = document.getElementById("resetBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      clearAllErrors();
      setStatus("Form reset. Waiting for submission…");
    });
  }
}

function val(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

function validateForm(data) {
  const errors = [];

  // if/else checks
  if (!data.fullName) errors.push({ field: "FullName", message: "Full name is required." });

  if (!data.email) {
    errors.push({ field: "Email", message: "Email is required." });
  } else if (!isValidEmail(data.email)) {
    errors.push({ field: "Email", message: "Enter a valid email (example: name@email.com)." });
  }

  if (!data.phone) {
    errors.push({ field: "Phone", message: "Phone number is required." });
  } else if (!isValidPhone(data.phone)) {
    errors.push({ field: "Phone", message: "Use a valid pattern like 123-456-7890." });
  }

  if (!data.age) {
    errors.push({ field: "Age", message: "Age is required." });
  } else {
    const ageNum = Number(data.age);
    if (Number.isNaN(ageNum)) {
      errors.push({ field: "Age", message: "Age must be a number." });
    } else if (ageNum < 13 || ageNum > 90) {
      errors.push({ field: "Age", message: "Age must be between 13 and 90." });
    }
  }

  if (!data.membershipType) errors.push({ field: "MembershipType", message: "Select a membership plan." });

  if (!data.goals) {
    errors.push({ field: "Goals", message: "Enter your fitness goals." });
  } else if (data.goals.length < 10) {
    errors.push({ field: "Goals", message: "Goals must be at least 10 characters." });
  }

  if (!data.startDate) errors.push({ field: "StartDate", message: "Choose a start date." });

  // switch statement requirement
  switch (data.experience) {
    case "Beginner":
    case "Intermediate":
    case "Advanced":
      break;
    default:
      errors.push({ field: "Experience", message: "Select an experience level." });
  }

  if (!data.agree) errors.push({ field: "Agree", message: "You must agree to the gym policies." });

  return errors;
}

function isValidEmail(email) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return pattern.test(email);
}

function isValidPhone(phone) {
  // 123-456-7890 OR (123) 456-7890 OR 1234567890
  const pattern = /^(\(\d{3}\)\s?|\d{3}[-\s]?)\d{3}[-\s]?\d{4}$/;
  return pattern.test(phone);
}

function setError(fieldSuffix, message) {
  const el = document.getElementById("err" + fieldSuffix);
  if (el) el.textContent = message;
}

function clearAllErrors() {
  const errorEls = document.querySelectorAll(".error");
  for (let i = 0; i < errorEls.length; i++) {
    errorEls[i].textContent = "";
  }
}

function setStatus(message) {
  const status = document.getElementById("formStatus");
  if (status) status.innerHTML = `<strong>Status:</strong> ${message}`;
}

/* -----------------------------
   BeFit Lab: Workout Generator
-------------------------------- */
const generateWorkoutBtn = document.getElementById("generateWorkoutBtn");
const clearWorkoutBtn = document.getElementById("clearWorkoutBtn");
const workoutBox = document.getElementById("workoutBox");

// arrays for random workout
const workoutMoves = [
  "Push-ups", "Bodyweight Squats", "Plank", "Jumping Jacks",
  "Lunges", "Mountain Climbers", "Glute Bridges", "Burpees"
];
const repSchemes = ["3 x 10", "4 x 8", "5 x 6", "AMRAP 10 min", "3 rounds"];
const finishers = ["1-min plank hold", "2-min walk cooldown", "Stretch 5 minutes", "Breathing reset (2 minutes)"];

if (generateWorkoutBtn && workoutBox) {
  generateWorkoutBtn.addEventListener("click", () => {
    workoutBox.innerHTML = makeWorkout();
  });
}

if (clearWorkoutBtn && workoutBox) {
  clearWorkoutBtn.addEventListener("click", () => {
    workoutBox.innerHTML = `<p class="muted">Your workout will appear here.</p>`;
  });
}

function makeWorkout() {
  const pick1 = workoutMoves[rand(workoutMoves.length)];
  let pick2 = workoutMoves[rand(workoutMoves.length)];
  while (pick2 === pick1) pick2 = workoutMoves[rand(workoutMoves.length)];

  const scheme = repSchemes[rand(repSchemes.length)];
  const finisher = finishers[rand(finishers.length)];

  return `
    <h3>BeFit Workout</h3>
    <ul>
      <li><strong>Main Move A:</strong> ${pick1} — ${scheme}</li>
      <li><strong>Main Move B:</strong> ${pick2} — ${scheme}</li>
      <li><strong>Finisher:</strong> ${finisher}</li>
    </ul>
    <p class="small">Tip: Focus on form and control.</p>
  `;
}

function rand(max) {
  return Math.floor(Math.random() * max);
}

/* -----------------------------
   Goal Tracker Progress Bar
-------------------------------- */
const updateProgressBtn = document.getElementById("updateProgressBtn");
const resetProgressBtn = document.getElementById("resetProgressBtn");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const goalTarget = document.getElementById("goalTarget");
const goalDone = document.getElementById("goalDone");
const errGoal = document.getElementById("errGoal");

if (updateProgressBtn && progressBar && progressText) {
  updateProgressBtn.addEventListener("click", () => {
    if (errGoal) errGoal.textContent = "";

    const target = Number(goalTarget?.value || "");
    const done = Number(goalDone?.value || "0");

    if (!target || Number.isNaN(target) || target < 1 || target > 14) {
      if (errGoal) errGoal.textContent = "Goal must be a number between 1 and 14.";
      return;
    }

    const safeDone = Number.isNaN(done) ? 0 : done;
    const percent = Math.max(0, Math.min(100, Math.round((safeDone / target) * 100)));

    progressBar.style.width = percent + "%";
    progressText.textContent = `Progress: ${safeDone} of ${target} workouts (${percent}%).`;

    if (percent >= 100) {
      progressText.textContent += " ✅ Goal reached!";
    }
  });
}

if (resetProgressBtn && progressBar && progressText) {
  resetProgressBtn.addEventListener("click", () => {
    if (goalTarget) goalTarget.value = "";
    if (goalDone) goalDone.value = "0";
    if (errGoal) errGoal.textContent = "";
    progressBar.style.width = "0%";
    progressText.textContent = "Set a goal to begin tracking.";
  });
}
