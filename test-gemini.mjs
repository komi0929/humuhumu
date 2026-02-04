import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import path from "path";

// Simple .env.local parser
const envPath = path.resolve(".env.local");
let apiKey = process.env.GEMINI_API_KEY;

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  const match = envContent.match(/GEMINI_API_KEY=(.*)/);
  if (match) {
    apiKey = match[1].trim();
  }
}

if (!apiKey) {
  console.error("No API Key found in .env.local or environment");
  process.exit(1);
}

console.log(`Using API Key: ${apiKey.substring(0, 4)}...`);

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

async function run() {
  try {
    console.log("Testing model: gemini-2.0-flash");
    const chat = model.startChat({
      history: [],
      systemInstruction: "You are a helpful assistant.",
    });
    console.log("Sending message...");
    const result = await chat.sendMessage("Hello");
    console.log("Response:", result.response.text());
  } catch (error) {
    console.error("Error testing model:", error);
    
    // Try fallback to gemini-1.5-flash
    try {
        console.log("\nRetrying with gemini-1.5-flash...");
        const fallbackModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const chat = fallbackModel.startChat({
            history: [],
        });
        const result = await chat.sendMessage("Hello");
        console.log("Fallback Response:", result.response.text());
        console.log("SUCCESS: gemini-1.5-flash works. The issue is likely the model name 'gemini-3-flash-preview'.");
    } catch (fallbackError) {
        console.error("Fallback failed too:", fallbackError);
    }
  }
}

run();
