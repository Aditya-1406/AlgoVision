import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function StackVisualizer({ stackData }) {
  const data = stackData.data || [];
  
  return (
    <div className="w-full h-full flex flex-col items-center justify-end relative pb-8">
      <div className="w-48 border-x-4 border-b-4 border-slate-600 rounded-b-xl flex flex-col-reverse justify-start p-2 gap-2 h-64 overflow-hidden relative bg-slate-800/30">
        <AnimatePresence>
          {data.map((val, index) => (
            <motion.div
              key={`${index}-${val}`}
              layout
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ x: 50, opacity: 0 }}
              className="w-full bg-emerald-500 rounded py-2 text-center text-white font-bold shadow-md relative"
            >
              {val}
              {index === data.length - 1 && (
                <span className="absolute -right-16 top-1 text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded">
                  Top →
                </span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        {data.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
            Empty Stack
          </div>
        )}
      </div>
    </div>
  );
}
