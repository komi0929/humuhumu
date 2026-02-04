import { model } from "@/lib/gemini";
import { FUMI_SYSTEM_PROMPT } from "@/lib/prompts";
import { NextResponse } from "next/server";
import fs from "fs";

export async function POST(req: Request) {
  try {
    const { history, message } = await req.json();

    // Construct the full history for Gemini
    const chatHistory = history.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    // Inject system prompt logic
    const finalHistory = [...chatHistory];
    
    // Constraint: History must start with 'user'. 
    // If the conversation starts with a model greeting, we must prepend a user turn.
    if (finalHistory.length > 0 && finalHistory[0].role === 'model') {
        finalHistory.unshift({
            role: 'user',
            parts: [{ text: '' }] // Empty or generic start message
        });
    }

    let finalMessage = message;

    // Logic: If history exists, prepend system prompt to first user message.
    // If no history, prepend to current message (which is effectively the first message).
    if (finalHistory.length > 0) {
        // Assert: finalHistory[0] is now definitely 'user' due to check above
        if (finalHistory[0].role === 'user') {
             // Append system prompt to the existing text (or empty text)
             // We put system prompt FIRST so it sets the context.
             const currentText = finalHistory[0].parts[0].text;
             finalHistory[0].parts[0].text = `[SYSTEM INSTRUCTION: ${FUMI_SYSTEM_PROMPT}]\n\n${currentText}`;
        }
    } else {
        finalMessage = `[SYSTEM INSTRUCTION: ${FUMI_SYSTEM_PROMPT}]\n\n${message}`;
    }
    
    const chat = model.startChat({
        history: finalHistory,
    });

    const result = await chat.sendMessage(finalMessage);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ reply: text });

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // Write to debug.log calls - kept for file-logging backup
    try {
        if (typeof fs !== 'undefined') {
            const logEntry = `[${new Date().toISOString()}] ERROR: ${error.message}\nSTACK: ${error.stack}\nDetails: ${JSON.stringify(error, null, 2)}\n\n`;
            // fs.appendFileSync('debug.log', logEntry); 
        }
    } catch (fsError) {}

    return NextResponse.json({ error: "Failed to fetch response" }, { status: 500 });
  }
}
