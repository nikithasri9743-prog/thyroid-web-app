async function signup() {
  const email = document.getElementById("signupEmail").value.trim();
  const username = document.getElementById("signupUser").value.trim();
  const password = document.getElementById("signupPass").value.trim();

  if (!email || !username || !password) {
    alert("Please fill all fields");
    return;
  }

  try {
    const response = await fetch("http://localhost:5000/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to register.");
    }

    alert("Account created successfully!");

    // Go to login page
    window.location.href = "index.html";
  } catch (error) {
    console.error("Signup error:", error);
    alert("Could not connect to backend. Make sure node server.js is running in backend folder.");
  }
}
async function login() {
  const email = document.getElementById("email").value.trim();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !username || !password) {
    alert("Please fill all fields");
    return;
  }

  try {
    const response = await fetch("http://localhost:5000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to login.");
    }

    localStorage.setItem("userEmail", email);
    localStorage.setItem("userName", username);

    window.location.href = "dashboard.html";
  } catch (error) {
    console.error("Login error:", error);
    alert("Could not connect to backend. Make sure node server.js is running in backend folder.");
  }
}
function goDashboard() {
  window.location.href = "dashboard.html";
}

function goAnalyze() {
  window.location.href = "analyze.html";
}

function goInsights() {
  window.location.href = "insights.html";
}

function goAlerts() {
  window.location.href = "alerts.html";
}

function logout() {
  localStorage.clear();
  alert("Logout successful.");
  window.location.href = "index.html";
}

function loadWelcome() {
  const welcomeUser = document.getElementById("welcomeUser");
  const userName = localStorage.getItem("userName");

  if (welcomeUser) {
    welcomeUser.textContent = userName ? `Welcome, ${userName}` : "Welcome";
  }
}

async function analyze() {
  const tsh = document.getElementById("tsh")?.value.trim();
  const t3 = document.getElementById("t3")?.value.trim();
  const t4 = document.getElementById("t4")?.value.trim();
  const email = localStorage.getItem("userEmail");

  if (!email) {
    alert("Please login first.");
    window.location.href = "index.html";
    return;
  }

  if (!tsh || !t3 || !t4) {
    alert("Please enter TSH, T3 and T4 values.");
    return;
  }

  try {
    const response = await fetch("http://localhost:5000/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, tsh, t3, t4 })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to analyze.");
    }

    const detailsText =
      `Advice: ${data.advice}\n\nPrecautions: ${data.precautions}\n\nTreatment: ${data.treatment}`;

    const resultElement = document.getElementById("result");
    const detailsElement = document.getElementById("details");

    if (resultElement) {
      resultElement.innerText = data.result || "-";
    }

    if (detailsElement) {
      detailsElement.innerText = detailsText;
    }

    alert("Analysis completed and email sent successfully.");
  } catch (error) {
    console.error("Analyze error:", error);
    alert("Could not connect to backend. Make sure node server.js is running in backend folder.");
  }
}

async function loadInsights() {
  const resultBox = document.getElementById("insightResult");
  const symptomBox = document.getElementById("possibleSymptoms");
  const precautionBox = document.getElementById("precautionsText");
  const foodBox = document.getElementById("foodTips");
  const healthBox = document.getElementById("healthTips");

  if (!resultBox || !symptomBox || !precautionBox || !foodBox || !healthBox) {
    return;
  }

  const email = localStorage.getItem("userEmail");

  if (!email) {
    resultBox.innerText = "Please login to view insights.";
    return;
  }

  try {
    const response = await fetch(`http://localhost:5000/analysis/${email}`);
    const analyses = await response.json();

    if (!response.ok) {
      throw new Error("Failed to load analysis history.");
    }

    if (analyses.length === 0) {
      resultBox.innerText = "No analysis available yet.";
      symptomBox.innerText = "-";
      precautionBox.innerText = "-";
      foodBox.innerText = "-";
      healthBox.innerText = "-";
      return;
    }

    // Get the latest analysis
    const latestAnalysis = analyses[0];

    resultBox.innerText = latestAnalysis.result || "No analysis available yet.";
    symptomBox.innerText = latestAnalysis.symptoms && latestAnalysis.symptoms.length
      ? "• " + latestAnalysis.symptoms.join("\n• ")
      : "-";
    precautionBox.innerText = latestAnalysis.precautions || "-";
    foodBox.innerText = latestAnalysis.foodTips && latestAnalysis.foodTips.length
      ? "• " + latestAnalysis.foodTips.join("\n• ")
      : "-";
    healthBox.innerText = latestAnalysis.healthTips && latestAnalysis.healthTips.length
      ? "• " + latestAnalysis.healthTips.join("\n• ")
      : "-";
  } catch (error) {
    console.error("Load insights error:", error);
    resultBox.innerText = "Could not load insights. Make sure backend is running.";
  }
}

function loadAlerts() {
  const alertEmail = document.getElementById("alertEmail");
  const alertStatus = document.getElementById("alertStatus");

  if (!alertEmail || !alertStatus) {
    return;
  }

  const email = localStorage.getItem("userEmail");
  const result = localStorage.getItem("analysisResult");

  alertEmail.innerText = email ? `Sent to: ${email}` : "No email found.";
  alertStatus.innerText = result
    ? "✔ Alert email has been sent successfully."
    : "No analysis email has been sent yet.";
}

function submitFeedback() {
  const rating = document.getElementById("rating")?.value;
  const feedback = document.getElementById("feedbackText")?.value.trim();
  const feedbackMsg = document.getElementById("feedbackMsg");

  if (!rating || !feedback) {
    alert("Please select rating and enter feedback.");
    return;
  }

  localStorage.setItem("userRating", rating);
  localStorage.setItem("userFeedback", feedback);

  if (feedbackMsg) {
    feedbackMsg.innerText = "✅ Thank you! Your feedback has been submitted successfully.";
  }

  document.getElementById("rating").value = "";
  document.getElementById("feedbackText").value = "";
}
function logout() {
  alert("Logout successful!");
  localStorage.clear();
  window.location.href = "index.html";
}

window.onload = function () {
  loadWelcome();
  loadInsights();
  loadAlerts();
};
