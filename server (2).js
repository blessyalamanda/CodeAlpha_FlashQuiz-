const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

/* =========================
   DATABASE CONNECTION
========================= */

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "flashcard_db"
});

// Connect to DB
db.connect((err) => {
  if (err) {
    console.error("❌ Database connection failed:");
    console.error(err.message);
    process.exit(1); // stop server if DB fails
  }
  console.log("✅ Connected to MySQL database");
});

/* =========================
   ROUTES
========================= */

// Import middleware
const authenticateToken = require("./middleware/auth");

// Import routes
const authRoutes = require("./routes/auth")(db);
const flashcardRoutes = require("./routes/flashcards")(db, authenticateToken);
const quizRoutes = require("./routes/quiz")(db, authenticateToken);

// Use routes
app.use("/api/auth", authRoutes);
app.use("/api/flashcards", flashcardRoutes);
app.use("/api/quiz", quizRoutes);

/* =========================
   TEST ROUTE
========================= */

app.get("/", (req, res) => {
  res.send("🚀 Flashcard API is running...");
});

/* =========================
   SERVER START
========================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});