const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();   // ✅ THIS WAS MISSING
const PORT = 5000;

app.use(cors());
app.use(express.json());

const DB_FILE = "./db.json";

// Ensure db exists
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ applications: [] }, null, 2));
}

// Read DB
function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

// Write DB
function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Start Auto Apply (Dummy Apply for Testing)
app.post("/start", (req, res) => {
  const db = readDB();

  db.applications.push({
    title: req.body.keyword || "Unknown",
    location: req.body.location || "Unknown",
    date: new Date().toISOString()
  });

  writeDB(db);

  res.json({ message: "Auto Apply Started Successfully" });
});

// Stats API
app.get("/stats", (req, res) => {
  const db = readDB();
  const today = new Date().toISOString().slice(0, 10);

  const appliedToday = db.applications.filter(app =>
    app.date.startsWith(today)
  ).length;

  res.json({
    appliedToday,
    totalApplied: db.applications.length
  });
});

// Server Start
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
