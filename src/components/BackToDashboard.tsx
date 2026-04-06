"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function BackToDashboard() {
  const router = useRouter();

  return (
    <motion.button
      whileHover={{ x: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => router.push("/dashboard")}
      className="
        inline-flex items-center gap-2
        text-sm
        text-[#1F7A63]
        hover:text-[#145C4B]
        transition
      "
    >
      <span className="text-lg">←</span>
      Back to Dashboard
    </motion.button>
  );
}
