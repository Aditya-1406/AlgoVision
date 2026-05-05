import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function LinkedListVisualizer({ listData, variables }) {
  // Extract pointers (slow, fast, curr, etc) mapping node ID -> array of var names
  const pointers = useMemo(() => {
    const p = {};
    for (const [key, val] of Object.entries(variables || {})) {
      if (key !== listData.name && val && typeof val === 'object' && val.id) {
        if (!p[val.id]) p[val.id] = [];
        p[val.id].push(key);
      }
    }
    return p;
  }, [variables, listData.name]);

  const pointerColors = ['bg-amber-500', 'bg-blue-500', 'bg-emerald-500', 'bg-pink-500'];

  const nodes = [];
  let current = listData.data;
  const visited = new Set();
  
  while (current && typeof current === 'object') {
    // cycle detection for display
    if (current.id && visited.has(current.id)) {
      nodes.push({ cycle: true, id: current.id, val: "Cycle to ID " + current.id });
      break;
    }
    if (current.id) visited.add(current.id);
    
    // Find the value field
    const val = current.val !== undefined ? current.val : (current.data !== undefined ? current.data : '?');
    nodes.push({ id: current.id || Math.random(), val });
    
    current = current.next;
  }

  return (
    <div className="w-full h-full flex items-center justify-center overflow-x-auto p-8 pt-16 pb-20">
      <div className="flex items-center space-x-4">
        <AnimatePresence>
          {nodes.map((node, index) => {
            const activePointers = pointers[node.id] || [];
            
            return (
              <motion.div
                key={node.id}
                layout
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="flex items-center space-x-4 relative"
              >
                <div className="flex flex-col items-center">
                  <div className={`w-16 h-12 rounded-lg shadow-lg flex items-center justify-center font-bold text-lg border-2 ${
                    activePointers.length > 0 ? 'bg-indigo-600 border-indigo-300 ring-4 ring-indigo-400/50 text-white z-10' : 'bg-purple-600 border-purple-400 text-white'
                  }`}>
                    {node.cycle ? '↺' : node.val}
                  </div>
                  
                  {/* Default Head label */}
                  {index === 0 && activePointers.length === 0 && <span className="text-[10px] text-purple-400 mt-2 font-mono uppercase tracking-wider absolute -top-6">Head</span>}
                  
                  {/* Cycle label */}
                  {node.cycle && <span className="text-[10px] text-red-400 mt-2 font-mono uppercase bg-red-400/10 px-2 py-1 rounded absolute -top-8 border border-red-400/20 whitespace-nowrap">Cycle Found</span>}
                  
                  {/* Pointer labels */}
                  <div className="absolute -bottom-8 flex flex-col items-center space-y-1">
                    {activePointers.map((p, idx) => (
                      <motion.div
                        key={p}
                        layoutId={`ll-pointer-${p}`}
                        className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded font-black text-white shadow-md ${pointerColors[idx % pointerColors.length]}`}
                      >
                        {p}
                      </motion.div>
                    ))}
                  </div>
                </div>
              
              {index < nodes.length - 1 && !node.cycle && (
                <div className="text-slate-500">
                  <ArrowRight size={24} />
                </div>
              )}
            </motion.div>
          );
        })}
          {nodes.length > 0 && !nodes[nodes.length - 1].cycle && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center space-x-2 text-slate-500"
            >
              <ArrowRight size={24} />
              <div className="text-sm font-mono text-slate-400 bg-slate-800 px-2 py-1 rounded">null</div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {nodes.length === 0 && (
          <div className="text-slate-500">Empty Linked List</div>
        )}
      </div>
    </div>
  );
}
