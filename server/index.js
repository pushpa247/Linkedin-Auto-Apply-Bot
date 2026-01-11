const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/start", (req, res) => {
  const { keyword, location, experience } = req.body;

  console.log("Received:", keyword, location, experience);

  res.json({
    success: true,
    message: "Auto Apply Started Successfully"
  });
});

app.listen(3000, () =>
  console.log("✅ Server running on http://localhost:3000")
);
const startApplying = async () => {
  const res = await fetch("http://localhost:3000/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keyword, location, experience })
  });

  const data = await res.json();
  alert(data.message);
};
