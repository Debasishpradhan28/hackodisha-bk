// backend/routes/floorplan.js
const express = require("express");
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai"); // or OpenAI if you want

require("dotenv").config();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post("/", async (req, res) => {
  try {
    const { projectName, rooms, floors, style, budget, location, requirements } = req.body;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
    Create a simple *2D floor plan* (text-based using ASCII art or layout blocks) for a house project.
    Details:
    - Project: ${projectName}
    - Rooms: ${rooms}
    - Floors: ${floors}
    - Style: ${style}
    - Budget: ₹${budget}
    - Location: ${location}
    - Special Requirements: ${requirements}

    Please respond with only the layout + a short explanation.
    `;

    const result = await model.generateContent(prompt);

    res.json({ design: result.response.text() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error generating floorplan" });
  }
});

module.exports = router;