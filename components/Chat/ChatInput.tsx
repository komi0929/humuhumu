import { SendHorizontal } from "lucide-react";
import { useState, useRef } from "react";
import { motion } from "framer-motion";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({ onSend, disabled, placeholder }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || disabled) return;
    onSend(input);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 bg-[#f0f4f8] border-t border-white/50 relative z-20"
    >
      <div className="relative flex items-end gap-2">
        <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder || "ここにアイデアを書いてね..."}
              disabled={disabled}
              className="w-full min-h-[50px] max-h-[120px] p-4 pr-12 rounded-[20px] bg-[#f0f4f8] text-slate-700 placeholder-slate-400 focus:outline-none resize-none shadow-[inset_4px_4px_10px_#d1d9e6,inset_-4px_-4px_10px_#ffffff] border-none text-base"
              rows={1}
            />
        </div>
        
        <motion.button
          whileTap={{ scale: 0.9 }}
          type="submit"
          disabled={!input.trim() || disabled}
          className="w-[50px] h-[50px] flex-none flex items-center justify-center rounded-full bg-[#E0F7FA] text-[#26C6DA] shadow-[6px_6px_12px_#d1d9e6,-6px,-6px_12px_#ffffff] disabled:opacity-50 disabled:shadow-none"
        >
          <SendHorizontal size={24} />
        </motion.button>
      </div>
    </form>
  );
}
