import express from "express";
import Chat from "../models/Chat.js";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();
const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// GET chats by channel
router.get("/:channelId", async (req, res) => {
  try {
    const chats = await Chat.find({ channelId: req.params.channelId });
    res.json(chats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch chats" });
  }
});

// POST new chat message
router.post("/:channelId", async (req, res) => {
  try {
    const { text, imageUrl } = req.body;
    const channelId = req.params.channelId;

    // Save user message
    const userChat = new Chat({ channelId, role: "user", text, imageUrl });
    await userChat.save();

    // Only send text to Gemini API
    const restrictedPrompt = `
You are a mental health and spiritual counseling assistant. 
Only answer questions related to mental health or spiritual guidance.
If the question is unrelated, reply politely:
"I am sorry, I can only provide guidance on mental health or spiritual counseling topics."
User asked: "${text}"
`;

    let assistantText = "";
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: restrictedPrompt,
        config: { thinkingConfig: { thinkingBudget: 0 } }
      });
      assistantText = response?.text || "No response from Gemini.";
    } catch (err) {
      console.error("Gemini API error:", err);
      assistantText = "Error calling Gemini API.";
    }

    const assistantChat = new Chat({ channelId, role: "assistant", text: assistantText });
    await assistantChat.save();

    res.json({ userChat, assistantChat });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to post chat" });
  }
});

export default router;
