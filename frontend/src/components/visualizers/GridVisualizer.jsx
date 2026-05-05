import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

export default function GridVisualizer({ gridData, variables }) {
  const grid = gridData.data;
  const rows = grid.length;
  const cols = grid[0]?.length || 0;

  // Extract pointer variables to highlight specific cells
  // Look for coordinate pairs like (x, y) or (nx, ny) or (i, j)
  const pointers = useMemo(() => {
    const coords = [];
    const v = variables;
    
    // Check common pairs
    if (v.i !== undefined && v.j !== undefined) coords.push({ r: v.i, c: v.j, label: 'i,j' });
    if (v.x !== undefined && v.y !== undefined) coords.push({ r: v.x, c: v.y, label: 'x,y' });
    if (v.nx !== undefined && v.ny !== undefined) coords.push({ r: v.nx, c: v.ny, label: 'nx,ny' });
    if (v.r !== undefined && v.c !== undefined) coords.push({ r: v.r, c: v.c, label: 'r,c' });
    
    return coords;
  }, [variables]);

  // Color mapping for common matrix values (0: empty, 1: fresh, 2: rotten)
  // We'll use a dynamic approach but with fallbacks
  const getColor = (val) => {
    if (val === 0) return 'bg-slate-700 text-slate-300';
    if (val === 1) return 'bg-emerald-500 text-white'; // fresh orange
    if (val === 2) return 'bg-orange-500 text-white'; // rotten orange
    if (val < 0) return 'bg-red-500 text-white';
    return 'bg-indigo-500 text-white'; // default
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-4 overflow-auto">
      <div 
        className="grid gap-1 border-4 border-slate-800 bg-slate-800 rounded-lg p-1 shadow-2xl"
        style={{ 
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` 
        }}
      >
        {grid.map((row, rIdx) => 
          row.map((cellVal, cIdx) => {
            const activePointers = pointers.filter(p => p.r === rIdx && p.c === cIdx);
            const isActive = activePointers.length > 0;
            
            return (
              <motion.div
                key={`${rIdx}-${cIdx}`}
                layout
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`relative w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center font-bold text-lg sm:text-xl rounded shadow ${getColor(cellVal)} ${isActive ? 'ring-4 ring-yellow-400 z-10' : ''}`}
              >
                {cellVal}
                
                {/* Pointer Labels */}
                {isActive && (
                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center z-20">
                    {activePointers.map((p, idx) => (
                      <span key={idx} className="bg-yellow-400 text-slate-900 text-[10px] font-black px-1.5 py-0.5 rounded shadow">
                        {p.label}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
