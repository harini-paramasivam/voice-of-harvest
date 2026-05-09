const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

app.post("/chat", async (req, res) => {
  try {
    const { message, crop, disease, confidence, medicine, treatment } = req.body;

    if (!message) {
      return res.status(400).json({ reply: "Please ask a question." });
    }

    // Build system prompt with prediction context
    let systemPrompt = `You are an expert agricultural advisor specializing in crop disease management and farming practices.
Provide clear, practical, and actionable advice based on the user's question.
Keep responses concise but informative (2-3 sentences or short bullet points).
Focus on sustainable and organic practices when possible.
If specific chemical pesticides are mentioned, also suggest organic alternatives.

You can answer questions about:
- Crop diseases and their treatments
- Fertilizers and soil management
- Weather impact on crops
- Government schemes and subsidies
- Farming techniques and best practices
- Pest control methods
- Irrigation and water management
- Crop rotation and companion planting
- Harvesting and post-harvest practices
- Seed selection and planting techniques

Always provide helpful, accurate information and encourage sustainable farming practices.`;

    // Add context if available from prediction
    if (crop || disease) {
      systemPrompt += `\n\nCurrent diagnosis context:`;
      if (crop) systemPrompt += `\n- Crop: ${crop}`;
      if (disease) systemPrompt += `\n- Disease: ${disease}`;
      if (confidence) systemPrompt += `\n- Confidence: ${confidence}%`;
      if (medicine) systemPrompt += `\n- Recommended medicine: ${medicine}`;
      if (treatment) systemPrompt += `\n- Treatment approach: ${treatment}`;

      systemPrompt += `\n\nProvide advice specifically targeted to managing this disease in ${crop || 'this crop'}.`;
    }

    const prompt = `${systemPrompt}\n\nUser question: ${message}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const reply = response.text() || "Sorry, I could not generate a response. Please try again.";

    res.json({ reply });
  } catch (error) {
    console.error("[Chat Error]", error);

    // Check for specific error types
    if (error.message?.includes("API_KEY") || error.message?.includes("403") || error.status === 403) {
      return res.status(403).json({
        reply: "Authentication error with AI service. Please check API configuration."
      });
    }

    if (error.message?.includes("429") || error.status === 429) {
      return res.status(429).json({
        reply: "Rate limited. Please try again in a moment."
      });
    }

    res.status(500).json({
      reply: "Sorry, I encountered an error. Please try again later."
    });
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
