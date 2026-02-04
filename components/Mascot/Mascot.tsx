import { motion } from "framer-motion";

export type Mood = "listening" | "thinking" | "idea" | "confusion" | "confirming" | "star_eyes";

interface MascotProps {
  mood: Mood;
}

export default function Mascot({ mood }: MascotProps) {
  // Animation Variants for the Emoji Container
  const containerVariants = {
    listening: {
      y: [0, -5, 0],
      rotate: [0, 2, -2, 0],
      transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const }
    },
    thinking: {
      rotate: [0, -5, 5, 0],
      scale: [1, 1.05, 1],
      transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const }
    },
    idea: {
      scale: [1, 1.2, 1],
      y: [0, -10, 0],
      transition: { duration: 0.5, ease: "easeInOut" as const }
    },
    confirming: {
      y: [0, 5, 0, 5, 0], // Nodding
      transition: { duration: 0.6, repeat: Infinity, repeatDelay: 1 }
    },
    star_eyes: {
      scale: [1, 1.5, 1.2],
      rotate: [0, -10, 10, -5, 5, 0],
      transition: { duration: 0.8, ease: "easeInOut" as const, repeat: Infinity, repeatDelay: 2 }
    }
  };

  // Content Mapping
  const getEmoji = (m: Mood) => {
    switch (m) {
      case "listening": return "🤔";
      case "thinking": return "🤔";
      case "idea": return "💡";
      case "confusion": return "😵‍💫"; // or 🤯
      case "confirming": return "🤔"; // Nodding thinking face
      case "star_eyes": return "🤩";
      default: return "🤔";
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <motion.div
        animate={mood}
        variants={containerVariants}
        className="text-[64px] leading-none drop-shadow-md cursor-default select-none filter"
        style={{ 
             // Optional: Add 3D-ish drop shadow or filter if needed, but text shadow is safer
             textShadow: "0px 4px 6px rgba(0,0,0,0.1)"
        }}
      >
        {getEmoji(mood)}
      </motion.div>
      
      {/* Flash Effect for Star Eyes */}
      {mood === 'star_eyes' && (
        <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-yellow-400 rounded-full blur-2xl z-[-1]"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.6, scale: 1.5 }}
            transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
        />
       )}
    </div>
  );
}
