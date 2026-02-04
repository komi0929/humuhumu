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

const modelsToTest = [
  "gemini-2.0-flash",
  "gemini-2.0-flash-exp",
  "gemini-1.5-flash",
  "gemini-1.5-pro",
  "gemini-pro"
];

async function testModel(modelName) {
  console.log(`\nTesting model: ${modelName}...`);
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    // Simplified startChat without systemInstruction to rule out parameters
    const chat = model.startChat({
      history: [],
    });
    const result = await chat.sendMessage("Hello");
    const response = result.response.text();
    console.log(`✅ SUCCESS: ${modelName} responded: "${response.trim()}"`);
    return true;
  } catch (error) {
    console.log(`❌ FAILED: ${modelName}`);
    if (error.message.includes("404")) {
        console.log("   Reason: 404 Not Found (Model likely does not exist or access denied)");
    } else {
        console.log(`   Reason: ${error.message.split("\n")[0]}`);
    }
    return false;
  }
}

async function run() {
  for (const model of modelsToTest) {
    const success = await testModel(model);
    if (success) {
      console.log(`\n🎉 Found working model: ${model}`);
      // Un-comment to stop at first success, or let it run all to see options
      // process.exit(0); 
    }
  }
  console.log("\nTest run complete.");
}

run();
