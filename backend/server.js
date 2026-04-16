const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("MongoDB connection error:", err));

// User Schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model("User", userSchema);

// Analysis Schema
const analysisSchema = new mongoose.Schema({
  email: { type: String, required: true },
  tsh: { type: Number, required: true },
  t3: { type: Number, required: true },
  t4: { type: Number, required: true },
  result: { type: String, required: true },
  advice: { type: String, required: true },
  precautions: { type: String, required: true },
  treatment: { type: String, required: true },
  symptoms: [{ type: String }],
  foodTips: [{ type: String }],
  healthTips: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

const Analysis = mongoose.model("Analysis", analysisSchema);

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend is running");
});

function analyzeData(tsh, t3, t4) {
  const tshValue = Number(tsh);
  const t3Value = Number(t3);
  const t4Value = Number(t4);

  if (
    Number.isNaN(tshValue) ||
    Number.isNaN(t3Value) ||
    Number.isNaN(t4Value)
  ) {
    return {
      result: "Invalid Input",
      advice: "Please enter valid numeric values.",
      precautions: "Check the entered hormone values and try again.",
      treatment: "No treatment suggestion available for invalid input.",
      symptoms: ["Invalid input provided."],
      foodTips: ["Enter proper values to get food suggestions."],
      healthTips: ["Retest with correct thyroid values."]
    };
  }

  if (tshValue > 4.5 && (t3Value < 2.3 || t4Value < 5.0)) {
    return {
      result: "Hypothyroid Positive",
      advice: "Your values suggest a possible hypothyroid condition.",
      precautions:
        "Consult a doctor, do regular thyroid testing, avoid self-medication, and maintain a healthy lifestyle.",
      treatment:
        "Common treatment may include levothyroxine, but only a doctor should decide the correct dose.",
      symptoms: [
        "Fatigue",
        "Weight gain",
        "Dry skin",
        "Hair fall",
        "Feeling cold",
        "Constipation"
      ],
      foodTips: [
        "Use iodine-rich foods in balanced amounts",
        "Eat eggs, dairy, fish, and whole grains",
        "Include fruits and vegetables",
        "Avoid excessive junk food"
      ],
      healthTips: [
        "Sleep well every day",
        "Exercise regularly",
        "Take medicine only with doctor advice",
        "Do follow-up thyroid tests on time"
      ]
    };
  }

  if (tshValue < 0.4 && (t3Value > 4.1 || t4Value > 12.0)) {
    return {
      result: "Hyperthyroid Positive",
      advice: "Your values suggest a possible hyperthyroid condition.",
      precautions:
        "Consult a doctor soon, reduce stress, avoid too much caffeine, and do follow-up thyroid tests.",
      treatment:
        "Treatment may include antithyroid medicines, radioiodine, or surgery depending on the condition.",
      symptoms: [
        "Weight loss",
        "Fast heartbeat",
        "Sweating",
        "Anxiety",
        "Tremors",
        "Sleep problems"
      ],
      foodTips: [
        "Eat balanced meals",
        "Stay hydrated",
        "Reduce excess caffeine",
        "Avoid self-placted supplements"
      ],
      healthTips: [
        "Reduce stress",
        "Monitor heartbeat symptoms",
        "Get enough rest",
        "Consult an endocrinologist if symptoms increase"
      ]
    };
  }

  return {
    result: "Negative / Normal",
    advice: "Your entered values do not show a strong thyroid abnormality pattern.",
    precautions:
      "Continue a healthy lifestyle, regular checkups, and consult a doctor if symptoms continue.",
    treatment:
      "No specific treatment is suggested from these values alone.",
    symptoms: [
      "No strong thyroid-related symptom pattern detected from these values."
    ],
    foodTips: [
      "Maintain a balanced diet",
      "Eat fruits, vegetables, and protein-rich food",
      "Drink enough water"
    ],
    healthTips: [
      "Continue routine health checkups",
      "Exercise regularly",
      "Sleep properly",
      "Consult a doctor if symptoms continue"
    ]
  };
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
// User registration endpoint
app.post("/register", async (req, res) => {
  try {
    const { email, username, password } = req.body;

    if (!email || !username || !password) {
      return res.status(400).json({
        message: "Email, username, and password are required."
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({
        message: "User with this email or username already exists."
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = new User({
      email,
      username,
      password: hashedPassword
    });

    await newUser.save();

    res.status(201).json({
      message: "User registered successfully."
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      message: "Failed to register user."
    });
  }
});

// User login endpoint
app.post("/login", async (req, res) => {
  try {
    const { email, username, password } = req.body;

    if (!email || !username || !password) {
      return res.status(400).json({
        message: "Email, username, and password are required."
      });
    }

    // Find user by email and username
    const user = await User.findOne({ email, username });
    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials."
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        message: "Invalid credentials."
      });
    }

    res.json({
      message: "Login successful.",
      user: {
        email: user.email,
        username: user.username
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      message: "Failed to login."
    });
  }
});
app.post("/analyze", async (req, res) => {
  try {
    const { email, tsh, t3, t4 } = req.body;

    if (!email || !tsh || !t3 || !t4) {
      return res.status(400).json({
        message: "Email, TSH, T3 and T4 are required."
      });
    }

    const analysis = analyzeData(tsh, t3, t4);

    // Save analysis to database
    const newAnalysis = new Analysis({
      email,
      tsh: Number(tsh),
      t3: Number(t3),
      t4: Number(t4),
      result: analysis.result,
      advice: analysis.advice,
      precautions: analysis.precautions,
      treatment: analysis.treatment,
      symptoms: analysis.symptoms,
      foodTips: analysis.foodTips,
      healthTips: analysis.healthTips
    });

    await newAnalysis.save();

    const mailText = `
Thyroid Analysis Report

Result:
${analysis.result}

Advice:
${analysis.advice}

Precautions:
${analysis.precautions}

Treatment:
${analysis.treatment}

Symptoms:
${analysis.symptoms.join(", ")}

Food and Diet Tips:
${analysis.foodTips.join(", ")}

General Health Tips:
${analysis.healthTips.join(", ")}

Important:
This is only an educational alert. Please consult a doctor.
`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Thyroid Health Alert",
      text: mailText
    });

    res.json(analysis);
  } catch (error) {
    console.error("Backend error:", error);
    res.status(500).json({
      message: "Failed to analyze or send email."
    });
  }
});

// Get analysis history for a user
app.get("/analysis/:email", async (req, res) => {
  try {
    const { email } = req.params;

    if (!email) {
      return res.status(400).json({
        message: "Email is required."
      });
    }

    const analyses = await Analysis.find({ email }).sort({ createdAt: -1 });

    res.json(analyses);
  } catch (error) {
    console.error("Analysis history error:", error);
    res.status(500).json({
      message: "Failed to retrieve analysis history."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});