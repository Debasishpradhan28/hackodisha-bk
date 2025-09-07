// backend/server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { exec } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Setup __dirname (since ES modules don’t have it by default)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Init Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ✅ FAQ route
app.post("/api/faq", async (req, res) => {
  try {
    const { question } = req.body;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent(question);
    const answer = result.response.text();

    res.json({ answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong with Gemini API." });
  }
});

// ✅ Floorplan route
app.post("/api/floorplan", async (req, res) => {
  try {
    const { projectName, rooms, floors, style, budget, location, requirements } = req.body;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are an AI architect. Generate a *2D floor plan in JSON* for an Indian house.

Project: ${projectName}
Rooms: ${rooms}
Floors: ${floors}
Style: ${style}
Budget: ₹${budget}
Location: ${location}
Special requirements: ${requirements}

Return *only JSON*, no extra text. Example format:
{
  "rooms": [
    {"name": "Living Room", "width": 20, "length": 15},
    {"name": "Bedroom 1", "width": 12, "length": 14}
  ],
  "floors": 1,
  "estimated_cost": "₹2,50,000"
}
`;

    const result = await model.generateContent(prompt);

    let designText = result.response.text().trim();

    let designJson;
    try {
      designJson = JSON.parse(designText);
    } catch (err) {
      return res.status(500).json({ error: "AI returned invalid JSON", raw: designText });
    }

    res.json({ design: designJson });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate floor plan." });
  }
});

// ✅ Generate PDF
app.get("/generate-pdf", (req, res) => {
  exec("python backend/api/generate_pdf.py", (error, stdout, stderr) => {
    if (error) {
      console.error(`Error: ${error.message}`);
      return res.status(500).send("Error generating PDF");
    }
    if (stderr) console.error(`Stderr: ${stderr}`);

    const pdfPath = path.join(__dirname, "output/output.pdf");
    res.download(pdfPath);
  });
});

// ✅ Generate PPT
app.get("/generate-ppt", (req, res) => {
  exec("python3 backend/api/generate_ppt.py", (error, stdout, stderr) => {
    if (error) {
      console.error(`Error: ${error.message}`);
      return res.status(500).send("Error generating PPT");
    }
    if (stderr) console.error(`Stderr: ${stderr}`);

    const pptPath = path.join(__dirname, "output/output.pptx");
    res.download(pptPath);
  });
});

const PORT = 5000;
app.listen(PORT, () =>
  console.log(`✅ Backend running with Gemini + PDF/PPT on http://localhost:${PORT}`)
);
