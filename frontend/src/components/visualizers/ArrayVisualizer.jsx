import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ArrayVisualizer({ arrayData, variables }) {
  const pointers = useMemo(() => {
    const p = {};
    for (const [key, val] of Object.entries(variables)) {
      if (typeof val === 'number' && (key === 'i' || key === 'j' || key.includes('idx') || key === 'left' || key === 'right')) {
        p[key] = val;
      }
    }
    return p;
  }, [variables]);

  const maxValue = Math.max(...arrayData.data, 1);
  const pointerColors = ['bg-red-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500'];

  return (
    <div className="w-full h-full flex items-end justify-center space-x-2 relative pb-8">
      <AnimatePresence>
        {arrayData.data.map((val, index) => {
          const activePointers = Object.keys(pointers).filter(k => pointers[k] === index);
          return (
            <motion.div
              key={`${index}`}
              layout
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: `${(val / maxValue) * 80}%`, opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="w-12 bg-indigo-500 rounded-t-md flex flex-col justify-start items-center relative"
            >
              <span className="text-white text-xs font-bold mt-2">{val}</span>
              <div className="absolute -bottom-8 flex flex-col items-center space-y-1">
                {activePointers.map((p, idx) => (
                  <motion.div
                    key={p}
                    layoutId={`pointer-${p}`}
                    className={`text-xs px-1 rounded font-bold text-white ${pointerColors[idx % pointerColors.length]}`}
                  >
                    {p}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
