# AlgoVision: Real-Time Data Structures & Algorithms Visualizer

AlgoVision is a modern, interactive web application that allows users to write custom Python algorithms and instantly visualize their execution flow, data structure mutations, and pointer movements in real-time. 

## 🚀 Features

- **Split-Screen Interactive UI**: A full Monaco Code Editor on the left and a dynamic visualization canvas on the right.
- **Smart Data Structure Detection**: The system automatically understands your code. It detects 1D Arrays, 2D Grids (Matrices), Stacks, Linked Lists, Binary Trees, and Graphs (Adjacency Lists) using advanced heuristics.
- **Real-Time Pointer Tracking**: As your code executes, pointers like `slow`, `fast`, `curr`, or `root` are visually attached to the exact data structure nodes they reference.
- **Cycle Detection**: Handles infinite loops in Cyclic Graphs and Linked Lists seamlessly without crashing.
- **Timeline Scrubbing**: A video-player style control bar allows you to Play, Pause, Fast-Forward, Step Backwards, and change the animation playback speed.
- **Active Line Highlighting**: The code editor highlights the exact line of Python code currently being executed.

---

## 🏗️ Architecture & Deep Dive

AlgoVision operates on a two-tier architecture: a **Python FastAPI Backend** that acts as an execution engine, and a **React (Vite) Frontend** that handles the rendering.

### 1. The Execution Engine (`backend/tracer.py`)
This is the heart of the backend. It intercepts Python code execution step-by-step.
- **`sys.settrace(trace_calls)`**: We use Python's built-in `sys.settrace()` function. When you run your code, this function hooks into the Python interpreter. Before Python executes a line of code, it pauses and calls our trace function.
- **Capturing State (`frame.f_locals`)**: At every step, we look at the `frame.f_locals` dictionary, which contains every single local variable currently in memory (like `head`, `grid`, `i`, `queue`).
- **`safe_serialize(obj)`**: We cannot send raw Python objects to a frontend over JSON. We must "serialize" them. 
  - If it's a primitive (int, string), we return it.
  - If it's a complex object (like a `TreeNode` with `left` and `right`), we inspect its `__dict__` to extract its properties.
  - **Cycle Detection**: To prevent an infinite loop when serializing a graph or cyclic linked list, we pass a `visited` Set. If we see the same memory `id(obj)` twice, we stop and return `{"__cycle__": True, "id": obj_id}`.

### 2. The WebSocket Server (`backend/main.py`)
- We use **FastAPI** to open a bidirectional WebSocket (`ws://localhost:8000/ws`).
- When the frontend sends the Python code string, the server calls the `tracer.py` engine.
- The engine runs the code and returns an array of "Steps". Each step contains the `line` number executed and the `locals` state at that exact moment.
- The server sends this array of steps back to the React frontend as a JSON payload.

### 3. The State Manager (`frontend/src/App.jsx`)
- The main React component establishes the WebSocket connection.
- It houses the **Monaco Editor** (`EditorPanel.jsx`). As the execution timeline plays, it passes the `currentLine` to the editor, which uses `editor.deltaDecorations` to highlight that specific line in indigo.
- It manages the `currentStepIndex` using a `setInterval` loop. The playback speed simply alters the delay of this interval (e.g., `500ms / playbackSpeed`).

### 4. The Heuristic Router (`frontend/src/components/VisualizerPanel.jsx`)
When `App.jsx` grabs the variables for the current step, it passes them to `VisualizerPanel`. This component is a "smart router" that scans all your variables and decides what to draw.
It assigns a **Priority Score** to ensure complex structures aren't overshadowed by simple ones:
- **Priority 5 (Graph)**: Looks for a dictionary where values are arrays (Adjacency List).
- **Priority 4 (Tree/Linked List)**: Looks for an object containing `left/right` properties (Tree) or a `next` property (Linked List).
- **Priority 3 (Grid)**: Looks for an Array of Arrays containing numbers.
- **Priority 2 (Stack)**: Looks for a 1D Array with the word "stack" in its variable name.
- **Priority 1 (Array)**: Looks for a standard 1D Array of numbers.

### 5. The Visualizers (`frontend/src/components/visualizers/`)
Once routed, the specific visualizer takes over. All visualizers use **Framer Motion** for smooth, buttery CSS transitions.
- **`ArrayVisualizer`**: Renders bars based on numeric values. It looks for pointer variables named `i`, `j`, `left`, or `right` to highlight specific bars.
- **`GridVisualizer`**: Renders a 2D matrix. It looks for coordinate pairs like `(x, y)` or `(nx, ny)` to highlight active BFS/DFS cells.
- **`LinkedListVisualizer` & `TreeVisualizer`**: They extract pointers intelligently. They scan all local variables, and if a variable (like `slow`) shares the exact same memory `id` as a node in the tree/list, it explicitly labels that node! If it encounters a `__cycle__: True` object, it halts rendering and draws a `↺` icon.

---

## 🛠️ Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS v4, Framer Motion, Monaco Editor, Lucide Icons.
- **Backend**: Python 3, FastAPI, Uvicorn, WebSockets.

## 📦 How to Run Locally

1. **Start the Backend:**
   \`\`\`bash
   cd backend
   pip install fastapi uvicorn
   uvicorn main:app --reload
   \`\`\`

2. **Start the Frontend:**
   \`\`\`bash
   cd frontend
   npm install
   npm run dev
   \`\`\`

3. **Open Application:** Navigate to \`http://localhost:5173\` in your browser.
