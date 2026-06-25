import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  onDone: () => void;
}

const phases = [
  {
    key: "market",
    src: "/arya-market.jpg",
    border: false,
    label: "ARYA MARKET",
  },
  {
    key: "housh",
    src: "/arya-housh.jpg",
    border: true,
    label: "ARYA HOUSH",
  },
  {
    key: "shoplist",
    src: "/arya-shop-list.jpg",
    border: false,
    label: "ARYA SHOP LIST",
  },
];

export default function Splash({ onDone }: Props) {
  const [phase, setPhase] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timings = [
      { delay: 3000, action: () => setVisible(false) },
      { delay: 4200, action: () => { setPhase(1); setVisible(true); } },
      { delay: 7200, action: () => setVisible(false) },
      { delay: 8400, action: () => { setPhase(2); setVisible(true); } },
      { delay: 11400, action: () => setVisible(false) },
      { delay: 12600, action: onDone },
    ];
    const timers = timings.map(({ delay, action }) => setTimeout(action, delay));
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 flex items-center justify-center">
      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key={phases[phase].key}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
            className="flex flex-col items-center gap-6"
          >
            <div
              className={`w-56 h-56 flex items-center justify-center ${
                phases[phase].border
                  ? "rounded-3xl border-2 border-white/20 bg-white/5 backdrop-blur-xl p-4"
                  : ""
              }`}
            >
              <img
                src={phases[phase].src}
                alt={phases[phase].label}
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "";
                }}
              />
            </div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-white/70 text-lg font-light tracking-widest"
            >
              {phases[phase].label}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Animated background circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[
          { size: 300, x: "10%", y: "20%", color: "bg-blue-600/10", delay: 0 },
          { size: 200, x: "70%", y: "60%", color: "bg-indigo-600/10", delay: 1 },
          { size: 250, x: "40%", y: "80%", color: "bg-cyan-600/5", delay: 2 },
        ].map((c, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full blur-3xl ${c.color}`}
            style={{ width: c.size, height: c.size, left: c.x, top: c.y }}
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 4, repeat: Infinity, delay: c.delay }}
          />
        ))}
      </div>
    </div>
  );
}
