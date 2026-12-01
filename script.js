"use strict";

const form = document.getElementById("fortune-form");
const dobInput = document.getElementById("dob");
const result = document.getElementById("result");
const dateOutput = document.getElementById("date-output");

const DAY_IN_MS = 24 * 60 * 60 * 1000;

// Create a UTC date without the special handling Date.UTC applies to years 0–99.
function makeUTCDate(year, monthIndex, day) {
  const date = new Date(0);
  date.setUTCFullYear(year, monthIndex, day);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

function getTodayUTC() {
  const now = new Date();
  return makeUTCDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function getTodayInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

dobInput.max = getTodayInputValue();

function parseDateInput(value) {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = makeUTCDate(year, month - 1, day);

  // Make sure the entered date is a real calendar date.
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

function getAge(birthDate, today) {
  let age = today.getUTCFullYear() - birthDate.getUTCFullYear();

  const birthdayHasPassed =
    today.getUTCMonth() > birthDate.getUTCMonth() ||
    (
      today.getUTCMonth() === birthDate.getUTCMonth() &&
      today.getUTCDate() >= birthDate.getUTCDate()
    );

  if (!birthdayHasPassed) {
    age -= 1;
  }

  return age;
}

function birthdayAtAge(birthDate, age) {
  const year = birthDate.getUTCFullYear() + age;
  const month = birthDate.getUTCMonth();
  const birthDay = birthDate.getUTCDate();

  // Handle February 29 birthdays in non-leap years.
  const lastDayOfMonth = makeUTCDate(year, month + 1, 0).getUTCDate();
  return makeUTCDate(year, month, Math.min(birthDay, lastDayOfMonth));
}

function generateRandomDate(birthDate, currentAge) {
  const minAge = Math.max(60, currentAge + 1);
  const maxAge = Math.max(100, minAge + 9);

  const targetAge =
    minAge + Math.floor(Math.random() * (maxAge - minAge + 1));

  const start = birthdayAtAge(birthDate, targetAge);
  const nextBirthday = birthdayAtAge(birthDate, targetAge + 1);
  const daysInRange = Math.round((nextBirthday - start) / DAY_IN_MS);
  const randomDay = Math.floor(Math.random() * daysInRange);

  return new Date(start.getTime() + randomDay * DAY_IN_MS);
}

dobInput.addEventListener("input", () => {
  dobInput.setCustomValidity("");
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const birthDate = parseDateInput(dobInput.value);
  const today = getTodayUTC();

  if (!birthDate || birthDate > today) {
    dobInput.setCustomValidity("Please choose a valid date of birth that is not in the future.");
    dobInput.reportValidity();
    return;
  }

  dobInput.setCustomValidity("");

  const currentAge = getAge(birthDate, today);
  const randomDate = generateRandomDate(birthDate, currentAge);

  dateOutput.textContent = randomDate.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC"
  });

  result.hidden = false;
});