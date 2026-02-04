"use client";

import { useState, useRef, useEffect } from "react";
import { ChatBubble } from "@/components/Chat/ChatBubble";
import { ChatInput } from "@/components/Chat/ChatInput";
import Mascot, { Mood } from "@/components/Mascot/Mascot";
import { INITIAL_MESSAGE } from "@/lib/prompts";
import { useRouter } from "next/navigation";

interface Message {
  role: "user" | "model";
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "model", content: INITIAL_MESSAGE }
  ]);
  const [mood, setMood] = useState<Mood>("listening");
  const [inputDisabled, setInputDisabled] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  // -- 3-Step Legal Flow States --
  const [legalStep, setLegalStep] = useState(0); // 0: Hidden, 1: Rights, 2: Publish, 3: Contact, 4: End(No Rights)
  const [visibility, setVisibility] = useState<"public" | "dev_only">("public");
  const [contactInfo, setContactInfo] = useState("");
  const [showContactInput, setShowContactInput] = useState(false);
  const [showLegalCheck, setShowLegalCheck] = useState(false); // Helper for transition

  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
     if (showLegalCheck) {
         setLegalStep(1);
         setShowLegalCheck(false);
     }
  }, [showLegalCheck]);

  const handleFinalize = async (finalContact: string) => {
        try {
            setInputDisabled(true);
            setMood("thinking"); 
            setLegalStep(0); // Close modal

            await fetch("/api/finalize", {
                 method: "POST",
                 headers: { "Content-Type": "application/json" },
                 body: JSON.stringify({ 
                    history: messages,
                    contactInfo: finalContact,
                    visibility: visibility
                 }),
            });
            
            router.push("/thanks"); 
        } catch (e) {
            console.error("Failed to save", e);
            router.push("/thanks"); 
        }
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string) => {
    // If confirmation is active, treat as manual override or just process
    if (isConfirming) {
        setIsConfirming(false);
    }
    
    // Optimistic Update
    const newMessages = [...messages, { role: "user" as const, content: text }];
    setMessages(newMessages);
    setInputDisabled(true);
    setMood("thinking");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: newMessages,
          message: text,
        }),
      });

      if (!response.ok) throw new Error("Network response was not ok");

      const data = await response.json();
      const rawReply = data.reply as string;

      let nextMood: Mood = "listening";
      let isFinalConfirm = false;

      if (rawReply.includes("[THINKING]")) nextMood = "thinking";
      if (rawReply.includes("[IDEA]")) nextMood = "idea";
      if (rawReply.includes("[CONFIRMATION]")) {
          nextMood = "confirming"; 
          isFinalConfirm = true;
      }
      
      const cleanReply = rawReply
        .replace(/\[LISTENING\]/g, "")
        .replace(/\[THINKING\]/g, "")
        .replace(/\[IDEA\]/g, "")
        .replace(/\[CONFIRMATION\]/g, "")
        .trim();

      setMessages((prev) => [...prev, { role: "model", content: cleanReply }]);
      setMood(nextMood);
      setIsConfirming(isFinalConfirm);

    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { role: "model", content: "申し訳ありません、少し接続が不安定なようです..." }]);
      setMood("listening");
    } finally {
      setInputDisabled(false);
    }
  };

  // Handlers for Confirmation Options
  const handleConfirmYes = () => {
      setMood("star_eyes");
      setTimeout(() => {
          setShowLegalCheck(true);
      }, 800);
  };

  const handleConfirmPolish = () => {
      handleSend("もっとアイデアを磨きこみたいです！何か、このアイデアを深めるための「視点」や「問い」を投げかけてくれませんか？");
      setIsConfirming(false); 
  };

  const handleConfirmNo = () => {
      handleSend("うーん、ちょっと違います。違う部分を指摘するので、修正してもらえますか？");
      setIsConfirming(false);
  };

  return (
    <div className="flex flex-col h-dvh relative bg-[#F8FAFC]">
      {/* Hero Header Area (Nani-style) */}
      <div className="flex-none pt-12 pb-8 flex flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-[#F8FAFC]">
        
        {/* Mascot - Floating Emoji */}
        <div className="mb-4 scale-100">
            <Mascot key={mood} mood={mood} />
        </div>
        
        {/* Tagline Only (2 lines, No Frame) */}
        {!isConfirming && (
             <div className="text-center animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-1">
                <p className="text-base font-bold text-slate-700">
                    あなたのアイデア
                </p>
                <p className="text-base font-bold text-slate-700">
                    AIがびしっと整理！
                </p>
            </div>
        )}
      </div>

      {/* Chat Area - floating card style if desired, or simple list */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 pb-4 scroll-smooth space-y-4"
      >
        {messages.map((msg, idx) => {
            // Check if this is the generic greeting (first message)
            const isGreeting = idx === 0 && msg.role === 'model';
            // Check if this is the LATEST message AND we are in confirmation mode AND it's from model
             const isSummaryCard = isConfirming && idx === messages.length - 1 && msg.role === 'model';
            
            if (isSummaryCard) {
                return (
                    <div key={idx} className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 animate-in zoom-in-95 duration-500 my-4">
                        <div className="text-center mb-4">
                            <span className="text-2xl">📝</span>
                            <h3 className="text-lg font-bold text-slate-800 inline-block ml-2">アイデアのまとめ</h3>
                        </div>
                        <div className="prose prose-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                            {msg.content}
                        </div>
                    </div>
                );
            }

            return <ChatBubble key={idx} role={msg.role} content={msg.content} />;
        })}
        {mood === "thinking" && (
           <div className="text-center text-xs text-gray-400 mb-4 animate-pulse">ふむふむ...</div>
        )}
      </div>

      {/* Input Area OR Confirmation Options */}
      <div className="flex-none p-4 bg-white/80 backdrop-blur-md border-t border-slate-100 pb-safe">
        {isConfirming ? (
            <div className="grid grid-cols-3 gap-3">
                <button 
                    onClick={handleConfirmNo}
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors active:scale-95"
                >
                    <span className="text-3xl mb-1">🙅</span>
                    <span className="text-xs font-bold text-slate-600">違う</span>
                </button>
                <button 
                    onClick={handleConfirmPolish}
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors active:scale-95 border border-blue-100"
                >
                    <span className="text-3xl mb-1">🤔</span>
                    <span className="text-xs font-bold text-blue-600">もっと磨く</span>
                </button>
                <button 
                    onClick={handleConfirmYes}
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-green-50 hover:bg-green-100 transition-colors active:scale-95 border border-green-100"
                >
                    <span className="text-3xl mb-1">🙆</span>
                    <span className="text-xs font-bold text-green-600">その通り！</span>
                </button>
            </div>
        ) : (
            <ChatInput 
                onSend={handleSend} 
                disabled={inputDisabled} 
                placeholder={legalStep > 0 ? "確認中だよ..." : "アイデアを教えてね..."}
            />
        )}
      </div>

      {/* 3-Step Legal Modal */}
      {legalStep > 0 && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-sm rounded-[32px] p-8 shadow-2xl animate-in zoom-in-95 duration-300 relative overflow-hidden">
                
                {/* Decoration */}
                <div className="absolute top-0 left-0 w-full h-2 bg-blue-400" />

                {/* STEP 1: Rights */}
                {legalStep === 1 && (
                    <div className="space-y-6">
                        <div className="text-center">
                            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold mb-3">STEP 1/3</span>
                            <h3 className="text-xl font-bold text-slate-800 leading-snug">
                                このアイデアを元に<br/>アプリ開発を進めても<br/>よろしいですか？
                            </h3>
                            <p className="text-xs text-slate-400 mt-2">※権利は主張しないお約束となります</p>
                        </div>
                        <div className="grid gap-3">
                            <button 
                                onClick={() => setLegalStep(2)}
                                className="w-full py-4 text-center bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl shadow-md transition-all active:scale-95"
                            >
                                はい、お願いします
                            </button>
                            <button 
                                onClick={() => setLegalStep(4)} // Go to Exit
                                className="w-full py-4 text-center bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all"
                            >
                                いいえ、結構です
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 2: Publish */}
                {legalStep === 2 && (
                    <div className="space-y-6 animate-in slide-in-from-right-10 duration-300">
                        <div className="text-center">
                             <span className="inline-block px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold mb-3">STEP 2/3</span>
                            <h3 className="text-xl font-bold text-slate-800 leading-snug">
                                あなたのアイデアを<br/>サイト上で公開しても<br/>よろしいですか？
                            </h3>
                        </div>
                        <div className="grid gap-3">
                            <button 
                                onClick={() => { setVisibility("public"); setLegalStep(3); }}
                                className="w-full py-4 text-center bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl shadow-md transition-all active:scale-95"
                            >
                                はい、公開してOKです
                            </button>
                            <button 
                                onClick={() => { setVisibility("dev_only"); setLegalStep(3); }}
                                className="w-full py-4 text-center bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all"
                            >
                                いいえ、開発者のみで
                            </button>
                        </div>
                        <p className="text-center text-xs text-slate-400">
                            ※「いいえ」の場合、開発者(komi)のみが閲覧します
                        </p>
                    </div>
                )}

                {/* STEP 3: Contact */}
                {legalStep === 3 && !showContactInput && (
                    <div className="space-y-6 animate-in slide-in-from-right-10 duration-300">
                        <div className="text-center">
                             <span className="inline-block px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold mb-3">STEP 3/3</span>
                            <h3 className="text-xl font-bold text-slate-800 leading-snug">
                                アプリが完成した際に<br/>ご連絡しても<br/>よろしいですか？
                            </h3>
                        </div>
                        <div className="grid gap-3">
                            <button 
                                onClick={() => setShowContactInput(true)}
                                className="w-full py-4 text-center bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl shadow-md transition-all active:scale-95"
                            >
                                はい、連絡先を入力します
                            </button>
                            <button 
                                onClick={() => handleFinalize("none")}
                                className="w-full py-4 text-center bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all"
                            >
                                いいえ、結構です
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 3.5: Contact Input */}
                {legalStep === 3 && showContactInput && (
                    <div className="space-y-6 animate-in slide-in-from-right-10 duration-300">
                         <div className="text-center">
                            <h3 className="text-lg font-bold text-slate-800 mb-4">
                                ご連絡先を入力してください
                            </h3>
                            <p className="text-xs text-slate-500 mb-4">SNSアカウント (X, Instagram等) または<br/>メールアドレスをご記入ください</p>
                        </div>
                        <input 
                            type="text" 
                            className="w-full p-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none bg-slate-50"
                            placeholder="@username または example@mail.com"
                            value={contactInfo}
                            onChange={(e) => setContactInfo(e.target.value)}
                            autoFocus
                        />
                        <button 
                            onClick={() => handleFinalize(contactInfo || "submitted_empty")}
                            disabled={!contactInfo.trim()}
                            className="w-full py-4 text-center bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:shadow-none"
                        >
                            完了する
                        </button>
                        <button 
                            onClick={() => setShowContactInput(false)}
                            className="w-full text-center text-xs text-slate-400 hover:text-slate-600 mt-2"
                        >
                            戻る
                        </button>
                    </div>
                )}

                {/* EXIT: No Rights */}
                {legalStep === 4 && (
                     <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="text-center py-4">
                            <div className="text-4xl mb-4">😌</div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">
                                承知いたしました！
                            </h3>
                            <p className="text-slate-600 leading-relaxed text-sm">
                                あなたのアイデア整理のお役に立てていたら嬉しいです。<br/>
                                <br/>
                                またいつでもお話しに来てくださいね！
                            </p>
                        </div>
                        <button 
                            onClick={() => {
                                setLegalStep(0);
                                setIsConfirming(false); 
                                // Reset? Or just close modal and let them chat more?
                                // User said "End". Let's just close modal.
                            }}
                            className="w-full py-3 text-center bg-slate-800 text-white font-bold rounded-xl shadow-lg transition-all"
                        >
                            会話に戻る
                        </button>
                    </div>
                )}

            </div>
        </div>
      )}
    </div>
  );
}
