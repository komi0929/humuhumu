import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import path from "path";

// 1. Setup Env
const envPath = path.resolve(".env.local");
let apiKey = process.env.GEMINI_API_KEY;
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  const match = envContent.match(/GEMINI_API_KEY=(.*)/);
  if (match) apiKey = match[1].trim();
}

console.log(`Using API Key: ${apiKey?.substring(0, 4)}...`);
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// 2. Mock Prompt (since we can't import TS directly easily in MJS without compile, I'll paste a dummy)
const FUMI_SYSTEM_PROMPT = "You are FumuFumu. Help the user.";

async function run() {
  try {
    // 3. Mock Request Data
    const history = []; // Empty history initially
    const message = "レシピメモアプリ"; // User input from screenshot

    // 4. Replicate Logic
    // const { history, message } = await req.json();

    const chatHistory = history.map((msg) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    // Inject system prompt logic
    const finalHistory = [...chatHistory];
    if (finalHistory.length > 0 && finalHistory[0].role === 'user') {
        finalHistory[0].parts[0].text = `[SYSTEM INSTRUCTION: ${FUMI_SYSTEM_PROMPT}]\n\n${finalHistory[0].parts[0].text}`;
    } else {
       // logic fallthrough
    }

    console.log("Final History passed to startChat:", JSON.stringify(finalHistory, null, 2));

    const chat = model.startChat({
        history: finalHistory,
    });

    console.log("Sending message:", message);
    const result = await chat.sendMessage(message);
    console.log("Response:", result.response.text());

  } catch (error) {
    console.error("API Logic FAILED:", error);
    if (error.response) {
        console.error("Error details:", JSON.stringify(error.response, null, 2));
    }
  }
}

run();
