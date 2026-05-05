import React, { useMemo } from 'react';
import ArrayVisualizer from './visualizers/ArrayVisualizer';
import StackVisualizer from './visualizers/StackVisualizer';
import LinkedListVisualizer from './visualizers/LinkedListVisualizer';
import TreeVisualizer from './visualizers/TreeVisualizer';
import GraphVisualizer from './visualizers/GraphVisualizer';
import GridVisualizer from './visualizers/GridVisualizer';

export default function VisualizerPanel({ currentStepData }) {
  const variables = currentStepData?.locals || {};
  
  // Heuristics for data structure detection
  const detectedDS = useMemo(() => {
    let bestMatch = null;
    let highestPriority = -1; // Higher number = higher priority

    const evaluate = (type, name, data, priority) => {
      if (priority > highestPriority) {
        highestPriority = priority;
        bestMatch = { type, name, data };
      }
    };

    for (const [key, val] of Object.entries(variables)) {
      if (!val) continue;

      // GRAPH: Priority 5
      if (typeof val === 'object' && !Array.isArray(val) && val.__class__ === 'dict') {
        const keys = Object.keys(val);
        if (keys.length > 0 && Array.isArray(val[keys[0]])) {
           evaluate('graph', key, val, 5);
           continue;
        }
      }
      
      // TREE or LINKED LIST: Priority 4
      if (typeof val === 'object' && val.__class__) {
        if ('left' in val || 'right' in val) {
          evaluate('tree', key, val, 4);
          continue;
        }
        if ('next' in val) {
          evaluate('linkedlist', key, val, 4);
          continue;
        }
      }

      // GRID (2D Array): Priority 3
      if (Array.isArray(val) && val.length > 0 && Array.isArray(val[0]) && typeof val[0][0] === 'number') {
        evaluate('grid', key, val, 3);
        continue;
      }

      // STACK: Priority 2
      if (Array.isArray(val) && key.toLowerCase().includes('stack')) {
        evaluate('stack', key, val, 2);
        continue;
      }
      
      // DEFAULT ARRAY: Priority 1
      if (Array.isArray(val) && val.length > 0 && typeof val[0] === 'number') {
        evaluate('array', key, val, 1);
        continue;
      }
    }
    return bestMatch;
  }, [variables]);

  return (
    <div className="h-full w-full flex flex-col bg-slate-900 rounded-xl overflow-hidden border border-slate-700 shadow-2xl relative">
      <div className="bg-slate-800 px-4 py-2 flex justify-between items-center border-b border-slate-700">
        <h2 className="text-slate-200 font-semibold text-sm">Visualization Dashboard</h2>
        {detectedDS && (
          <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded capitalize">
            {detectedDS.type}: {detectedDS.name}
          </span>
        )}
      </div>
      
      <div className="flex-1 p-6 relative overflow-hidden flex flex-col">
        {!detectedDS && (
           <div className="text-slate-500 flex flex-col items-center justify-center h-full">
            <p>Write an algorithm to see visualization.</p>
          </div>
        )}
        {detectedDS?.type === 'array' && <ArrayVisualizer arrayData={detectedDS} variables={variables} />}
        {detectedDS?.type === 'stack' && <StackVisualizer stackData={detectedDS} variables={variables} />}
        {detectedDS?.type === 'grid' && <GridVisualizer gridData={detectedDS} variables={variables} />}
        {detectedDS?.type === 'linkedlist' && <LinkedListVisualizer listData={detectedDS} variables={variables} />}
        {detectedDS?.type === 'tree' && <TreeVisualizer treeData={detectedDS} variables={variables} />}
        {detectedDS?.type === 'graph' && <GraphVisualizer graphData={detectedDS} variables={variables} />}
      </div>

      {/* Local variables generic display */}
      <div className="h-48 border-t border-slate-700 bg-slate-800/50 p-4 overflow-auto">
        <h3 className="text-xs text-slate-400 font-bold mb-2 uppercase tracking-wider">Local Variables</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          {Object.entries(variables).map(([k, v]) => {
            if (Array.isArray(v) && v.length > 10) return null; // Don't show huge arrays
            return (
              <div key={k} className="flex flex-col">
                <span className="text-indigo-400 font-mono">{k}</span>
                <span className="text-slate-300 truncate">{JSON.stringify(v)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
