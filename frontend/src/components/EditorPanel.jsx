import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';

export default function EditorPanel({ code, onChange, onRun, currentLine }) {
  const editorRef = useRef(null);
  const decorationsRef = useRef([]);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
  };

  useEffect(() => {
    if (editorRef.current) {
      if (currentLine && currentLine > 0) {
        decorationsRef.current = editorRef.current.deltaDecorations(
          decorationsRef.current,
          [
            {
              range: new window.monaco.Range(currentLine, 1, currentLine, 1),
              options: {
                isWholeLine: true,
                className: 'bg-indigo-500/30 border-l-4 border-indigo-400',
              },
            },
          ]
        );
        // Automatically scroll to the executing line
        editorRef.current.revealLineInCenterIfOutsideViewport(currentLine);
      } else {
        decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, []);
      }
    }
  }, [currentLine]);

  return (
    <div className="h-full w-full flex flex-col bg-slate-900 rounded-xl overflow-hidden border border-slate-700 shadow-2xl">
      <div className="bg-slate-800 px-4 py-2 flex justify-between items-center border-b border-slate-700">
        <h2 className="text-slate-200 font-semibold text-sm">Code Editor</h2>
        <div className="flex items-center space-x-3">
          <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded">Python</span>
          <button 
            onClick={onRun}
            className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1 rounded transition-colors shadow-lg shadow-emerald-600/20"
          >
            Run Code
          </button>
        </div>
      </div>
      <div className="flex-1">
        <Editor
          height="100%"
          defaultLanguage="python"
          theme="vs-dark"
          value={code}
          onChange={(val) => onChange(val || '')}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: 'on',
            lineNumbersMinChars: 3,
            padding: { top: 16 },
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            readOnly: false,
          }}
        />
      </div>
    </div>
  );
}
