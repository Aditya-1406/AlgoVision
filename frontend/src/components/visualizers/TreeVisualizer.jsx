import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

const TreeNode = ({ node, pointers }) => {
  if (!node || typeof node !== 'object') return null;

  const val = node.val !== undefined ? node.val : (node.data !== undefined ? node.data : '?');
  const hasChildren = node.left || node.right;
  
  const activePointers = pointers[node.id] || [];
  const pointerColors = ['bg-amber-500', 'bg-blue-500', 'bg-emerald-500', 'bg-pink-500'];

  return (
    <div className="flex flex-col items-center relative">
      <motion.div
        layout
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className={`w-12 h-12 rounded-full shadow-lg flex items-center justify-center font-bold text-lg border-2 z-10 ${
          activePointers.length > 0 ? 'bg-indigo-600 border-indigo-300 ring-4 ring-indigo-400/50 text-white' : 'bg-emerald-600 border-emerald-400 text-white'
        }`}
      >
        {val}
      </motion.div>
      
      {/* Pointer labels */}
      {activePointers.length > 0 && (
        <div className="absolute top-14 flex flex-col items-center space-y-1 z-20">
          {activePointers.map((p, idx) => (
            <motion.div
              key={p}
              layoutId={`tree-pointer-${p}`}
              className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded font-black text-white shadow-md ${pointerColors[idx % pointerColors.length]}`}
            >
              {p}
            </motion.div>
          ))}
        </div>
      )}
      
      {hasChildren && (
        <div className="flex mt-12 relative">
          <div className="absolute top-[-48px] left-1/2 w-[calc(50%+1rem)] h-12 border-t-2 border-l-2 border-slate-500 rounded-tl-lg -translate-x-full" style={{ display: node.left ? 'block' : 'none' }}></div>
          <div className="absolute top-[-48px] right-1/2 w-[calc(50%+1rem)] h-12 border-t-2 border-r-2 border-slate-500 rounded-tr-lg translate-x-full" style={{ display: node.right ? 'block' : 'none' }}></div>
          
          <div className="flex-1 flex justify-center px-4">
            {node.left && <TreeNode node={node.left} pointers={pointers} />}
          </div>
          <div className="flex-1 flex justify-center px-4">
            {node.right && <TreeNode node={node.right} pointers={pointers} />}
          </div>
        </div>
      )}
    </div>
  );
};

export default function TreeVisualizer({ treeData, variables }) {
  const root = treeData.data;
  
  // Extract pointers
  const pointers = useMemo(() => {
    const p = {};
    for (const [key, val] of Object.entries(variables || {})) {
      if (key !== treeData.name && val && typeof val === 'object' && val.id) {
        if (!p[val.id]) p[val.id] = [];
        p[val.id].push(key);
      }
    }
    return p;
  }, [variables, treeData.name]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-start overflow-auto p-8 pt-12">
      {root ? (
        <TreeNode node={root} pointers={pointers} />
      ) : (
        <div className="text-slate-500 mt-20">Empty Tree</div>
      )}
    </div>
  );
}
