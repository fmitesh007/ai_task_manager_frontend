import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";

export function ColdStartLoader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const show = () => setVisible(true);
    const hide = () => setVisible(false);
    window.addEventListener("api:cold-start", show);
    window.addEventListener("api:cold-start-done", hide);
    return () => {
      window.removeEventListener("api:cold-start", show);
      window.removeEventListener("api:cold-start-done", hide);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] glass-strong rounded-full px-5 py-2.5 flex items-center gap-3 shadow-xl"
        >
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span className="text-sm font-medium">Waking up server...</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
