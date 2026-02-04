import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ChatBubbleProps {
  role: "user" | "model";
  content: string;
}

export function ChatBubble({ role, content }: ChatBubbleProps) {
  const isUser = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn(
        "flex w-full mb-4",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "max-w-[85%] p-4 text-sm leading-relaxed whitespace-pre-wrap",
          isUser
            ? "bg-[#E0F7FA] text-slate-700 rounded-2xl rounded-tr-sm shadow-[4px_4px_10px_#d1d9e6]"
            : "bg-white text-slate-600 rounded-2xl rounded-tl-sm shadow-[4px_4px_10px_#d1d9e6]"
        )}
      >
        {content}
      </div>
    </motion.div>
  );
}
