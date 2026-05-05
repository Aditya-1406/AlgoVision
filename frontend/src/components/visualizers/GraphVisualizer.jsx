import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

export default function GraphVisualizer({ graphData, variables }) {
  const adjList = graphData.data || {};
  
  // Calculate node positions in a circle
  const nodes = Object.keys(adjList);
  
  const radius = 120;
  const centerX = 200;
  const centerY = 150;
  
  const nodePositions = useMemo(() => {
    const pos = {};
    nodes.forEach((node, i) => {
      const angle = (i / (nodes.length || 1)) * 2 * Math.PI - Math.PI / 2;
      pos[node] = {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      };
    });
    return pos;
  }, [nodes]);

  // Find active nodes by checking if any local variable maps to a node
  const activeNodes = useMemo(() => {
    const active = [];
    for (const [k, v] of Object.entries(variables || {})) {
      if (k !== graphData.name && nodes.includes(String(v))) {
        active.push(String(v));
      }
    }
    return active;
  }, [variables, nodes, graphData.name]);

  // Extract edges
  const edges = useMemo(() => {
    const e = [];
    const seen = new Set();
    
    for (const [u, neighbors] of Object.entries(adjList)) {
      if (!Array.isArray(neighbors)) continue;
      neighbors.forEach(v => {
        const edgeId1 = `${u}-${v}`;
        const edgeId2 = `${v}-${u}`; // for undirected
        if (!seen.has(edgeId1) && !seen.has(edgeId2)) {
          e.push({ u: String(u), v: String(v) });
          seen.add(edgeId1);
        }
      });
    }
    return e;
  }, [adjList]);

  return (
    <div className="w-full h-full flex items-center justify-center relative overflow-hidden">
      <svg className="absolute inset-0 w-full h-full" style={{ minHeight: '300px' }}>
        {edges.map((edge, i) => {
          const posU = nodePositions[edge.u];
          const posV = nodePositions[edge.v];
          if (!posU || !posV) return null;
          
          return (
            <line
              key={i}
              x1={posU.x}
              y1={posU.y}
              x2={posV.x}
              y2={posV.y}
              stroke="#475569"
              strokeWidth="2"
            />
          );
        })}
      </svg>
      
      <div className="absolute inset-0" style={{ minHeight: '300px', pointerEvents: 'none' }}>
        {nodes.map(node => {
          const pos = nodePositions[node];
          const isActive = activeNodes.includes(node);
          return (
            <motion.div
              key={node}
              layout
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`absolute w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg border-2 z-10 -ml-6 -mt-6 ${
                isActive ? 'bg-amber-500 border-amber-300' : 'bg-indigo-600 border-indigo-400'
              }`}
              style={{ left: pos.x, top: pos.y }}
            >
              {node}
            </motion.div>
          );
        })}
      </div>
      
      {nodes.length === 0 && (
        <div className="text-slate-500">Empty Graph (Adjacency List)</div>
      )}
    </div>
  );
}
