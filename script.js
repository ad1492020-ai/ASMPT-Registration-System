const API_URL = "https://script.google.com/macros/s/AKfycby828xRQbff6jocfIW_nvs_QT7orYhDGaQZAnoKjDg1yM3N8ha0DgPNKpj2qmP-AeLt/exec";

let totalCollected = 0;
let duplicateCount = 0;
let recentList = [];

const badgeInput = document.getElementById("badgeInput");
const registerForm = document.getElementById("registerForm");

const totalCollectedEl = document.getElementById("totalCollected");
const duplicateCountEl = document.getElementById("duplicateCount");

const statusTitle = document.getElementById("statusTitle");
const statusMessage = document.getElementById("statusMessage");
const statusCard = document.getElementById("statusCard");

const recentTable = document.getElementById("recentTable");

const successSound = document.getElementById("successSound");
const errorSound = document.getElementById("errorSound");

/* AUTO FOCUS (scanner friendly) */
setInterval(() => {
  badgeInput.focus();
}, 1000);

/* SUBMIT */
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const badge = badgeInput.value.trim();

  if (!badge) return;

  badgeInput.value = "";
  badgeInput.focus();

  showStatus("Checking...", "Processing badge", "success");

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify({ badge: badge }),
    });

    const data = await res.json();

    if (data.status === "duplicate") {
      duplicateCount++;
      duplicateCountEl.innerText = duplicateCount;

      errorSound.play();

      showStatus(
        "DUPLICATE",
        `Badge ${badge} already collected`,
        "error"
      );

      return;
    }

    if (data.status === "success") {
      totalCollected++;
      totalCollectedEl.innerText = totalCollected;

      successSound.play();

      showStatus(
        "SUCCESS",
        `Badge ${badge} registered`,
        "success"
      );

      addRecent(badge);
    }

  } catch (err) {
    showStatus("ERROR", "Server not reachable", "error");
    errorSound.play();
  }
});

/* STATUS UI */
function showStatus(title, message, type) {
  statusTitle.innerText = title;
  statusMessage.innerText = message;

  statusCard.className = "status " + type;

  setTimeout(() => {
    statusTitle.innerText = "Ready";
    statusMessage.innerText = "Waiting for badge...";
    statusCard.className = "status success";
  }, 2000);
}

/* RECENT LIST */
function addRecent(badge) {
  const time = new Date().toLocaleTimeString();

  recentList.unshift({ badge, time });

  if (recentList.length > 10) {
    recentList.pop();
  }

  renderRecent();
}

function renderRecent() {
  recentTable.innerHTML = "";

  if (recentList.length === 0) {
    recentTable.innerHTML = `
      <tr>
        <td colspan="2">No records</td>
      </tr>
    `;
    return;
  }

  recentList.forEach(item => {
    const row = `
      <tr>
        <td>${item.time}</td>
        <td>${item.badge}</td>
      </tr>
    `;
    recentTable.innerHTML += row;
  });
}