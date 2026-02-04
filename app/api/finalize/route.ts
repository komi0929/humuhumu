import { model } from "@/lib/gemini";
import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { history, contactInfo, visibility } = await req.json();

    // 1. Identify the User Summary from the history
    // The model's last message should be the confirmation question "Your idea is [Summary]. Is this correct?"
    // We can extract the summary from there, or re-generate it to be safe.
    // Let's re-generate detailed PRD from the full history.

    // Format history for context
    const conversationText = history.map((msg: { role: string; content: string }) => `${msg.role}: ${msg.content}`).join("\n");

    const analysisPrompt = `
    Based on the following conversation, generate two things:
    1. A concise summary of the app idea in JAPANESE (for the user's record).
    2. A detailed Requirement Document (PRD) in ENGLISH (for the developer/Antigravity).

    Conversation:
    ${conversationText}

    Output valid JSON format only:
    {
      "summary_jp": "ここに日本語の要約を入れる",
      "prompt_en": "# App Name: ... (English content)"
    }
    `;

    // Generate content
    const result = await model.generateContent(analysisPrompt);
    const resultText = result.response.text();
    
    // Parse JSON safely
    let parsedResult;
    try {
        const jsonMatch = resultText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            parsedResult = JSON.parse(jsonMatch[0]);
        } else {
            throw new Error("No JSON found");
        }
    } catch (e) {
        console.error("JSON Parse Error", e);
        // Fallback
        parsedResult = {
            summary_jp: "要約の生成に失敗しました",
            prompt_en: resultText
        };
    }

    const { summary_jp, prompt_en } = parsedResult;

    // Append Metadata to Japanese Summary for easy viewing in Admin List
    const metaString = `\n\n【設定】\n公開: ${visibility === 'public' ? 'OK' : '開発者のみ'}\n連絡先: ${contactInfo || 'なし'}`;
    const finalUserSummary = summary_jp + metaString;

    // 2. Save to Supabase
    const { error } = await supabase.from('projects').insert([
        { 
            user_summary: finalUserSummary,
            generated_prompt: prompt_en,
        }
    ]);

    if (error) {
        console.error("Supabase Insert Error:", error);
        return NextResponse.json({ error: "DB Error" }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error: unknown) {
    console.error("Finalize Error:", error);
    return NextResponse.json({ error: "Failed to finalize" }, { status: 500 });
  }
}
