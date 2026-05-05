import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import EditorPanel from './components/EditorPanel';
import VisualizerPanel from './components/VisualizerPanel';
import Controls from './components/Controls';

const TEMPLATES = {
  array: `# Array Visualization
def my_custom_algorithm(arr):
    n = len(arr)
    left = 0
    right = n - 1
    while left < right:
        arr[left], arr[right] = arr[right], arr[left]
        left += 1
        right -= 1
    return arr

my_array = [10, 20, 30, 40, 50, 60, 70]
my_custom_algorithm(my_array)`,
  stack: `# Stack Visualization
def evaluate_stack():
    stack = []
    for i in range(5):
        stack.append(i * 10)
    
    while stack:
        stack.pop()

evaluate_stack()`,
  linkedlist: `# Linked List Visualization
class Node:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def traverse():
    head = Node(1, Node(2, Node(3, Node(4))))
    curr = head
    while curr:
        curr = curr.next

traverse()`,
  tree: `# Tree Visualization
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def build_tree():
    root = TreeNode(1)
    root.left = TreeNode(2, TreeNode(4), TreeNode(5))
    root.right = TreeNode(3)
    return root

root_node = build_tree()`,
  graph: `# Graph Visualization
def traverse_graph():
    graph = {
        0: [1, 2],
        1: [0, 3],
        2: [0, 3],
        3: [1, 2]
    }
    
    curr = 0
    # Simulate moving to node 1
    curr = 1

traverse_graph()`,
  grid: `# 2D Grid / Matrix Visualization (e.g. BFS/DFS)
from collections import deque

def orangesRotting(grid):
    rows, cols = len(grid), len(grid[0])
    queue = deque()
    
    # Init queue
    for i in range(rows):
        for j in range(cols):
            if grid[i][j] == 2:
                queue.append((i, j))
    
    # BFS
    directions = [(1,0), (-1,0), (0,1), (0,-1)]
    while queue:
        x, y = queue.popleft()
        for dx, dy in directions:
            nx, ny = x + dx, y + dy
            if 0 <= nx < rows and 0 <= ny < cols and grid[nx][ny] == 1:
                grid[nx][ny] = 2
                queue.append((nx, ny))
    return grid

grid = [
 [2,1,1],
 [1,1,0],
 [0,1,1]
]
orangesRotting(grid)`
};

export default function App() {
  const [code, setCode] = useState(TEMPLATES.array);
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);
  
  // Throttle code sending
  const timerRef = useRef(null);

  useEffect(() => {
    // We use a native WebSocket rather than Socket.io because the backend is raw FastAPI WebSocket
    const ws = new WebSocket('ws://localhost:8000/ws');
    
    ws.onopen = () => {
      console.log('Connected to backend');
      ws.send(JSON.stringify({ code: TEMPLATES.array }));
    };
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'EXECUTION_STEPS') {
        const validSteps = data.steps.filter(s => !s.error);
        const errStep = data.steps.find(s => s.error);
        
        setSteps(validSteps);
        setCurrentStepIndex(0);
        setIsPlaying(true);
        
        if (errStep) {
          setError(errStep.error);
        } else {
          setError(null);
        }
      } else if (data.type === 'ERROR') {
        setError(data.message);
      }
    };
    
    socketRef.current = ws;
    
    return () => ws.close();
  }, []);

  const handleCodeChange = (newCode) => {
    setCode(newCode);
  };

  const handleRunCode = () => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ code: code }));
    }
  };

  useEffect(() => {
    let interval;
    if (isPlaying && steps.length > 0) {
      interval = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 500 / playbackSpeed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, steps, playbackSpeed]);

  const currentData = steps[currentStepIndex] || {};

  return (
    <div className="min-h-screen bg-[#0f111a] text-slate-200 flex flex-col p-6 font-sans">
      <header className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
            AlgoVision
          </h1>
          <p className="text-slate-400 text-sm mt-1">Real-time Code Visualization</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <label className="text-sm text-slate-400">Load Template:</label>
          <select 
            onChange={(e) => setCode(TEMPLATES[e.target.value])}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="array">Array / Sorting</option>
            <option value="grid">2D Grid / Matrix</option>
            <option value="stack">Stack</option>
            <option value="linkedlist">Linked List</option>
            <option value="tree">Binary Tree</option>
            <option value="graph">Graph (Adjacency List)</option>
          </select>
        </div>
      </header>

      {error && (
        <div className="mb-4 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-mono">
          {error}
        </div>
      )}

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 h-[calc(100vh-250px)] min-h-[500px]">
        <EditorPanel 
          code={code} 
          onChange={handleCodeChange} 
          onRun={handleRunCode} 
          currentLine={currentData.line} 
        />
        <VisualizerPanel currentStepData={currentData} />
      </main>

      <footer className="fixed bottom-6 left-0 w-full px-6 z-50">
        <Controls
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          currentStep={currentStepIndex}
          totalSteps={steps.length}
          setStep={setCurrentStepIndex}
          onReset={() => {
            setCurrentStepIndex(0);
            setIsPlaying(false);
          }}
          playbackSpeed={playbackSpeed}
          setPlaybackSpeed={setPlaybackSpeed}
        />
      </footer>
    </div>
  );
}
