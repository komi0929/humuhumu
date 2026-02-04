import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import path from "path";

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

async function run() {
  try {
    console.log("Testing gemini-2.0-flash WITH systemInstruction...");
    const chat = model.startChat({
      history: [],
      systemInstruction: "You are a cat. End every sentence with meow.",
    });
    const result = await chat.sendMessage("Hello");
    console.log("Response:", result.response.text());
  } catch (error) {
    console.error("FAILED with systemInstruction:", error.message);
  }
}

run();
