import sys
import copy
from typing import Any, Dict, List

def safe_serialize(obj: Any, visited=None) -> Any:
    """Recursively convert objects to JSON-serializable structures, focusing on lists and dicts."""
    if visited is None:
        visited = set()
    
    obj_id = id(obj)
    if obj_id in visited:
        return {"__cycle__": True, "id": obj_id}
        
    if isinstance(obj, (int, float, str, bool, type(None))):
        return obj
        
    visited.add(obj_id)
    
    if isinstance(obj, list):
        return [safe_serialize(item, visited) for item in obj]
    elif isinstance(obj, set):
        return [safe_serialize(item, visited) for item in obj]
    elif type(obj).__name__ == 'deque':
        return [safe_serialize(item, visited) for item in list(obj)]
    elif isinstance(obj, dict):
        return {str(k): safe_serialize(v, visited) for k, v in obj.items()}
    elif isinstance(obj, tuple):
        return [safe_serialize(item, visited) for item in obj]
    elif hasattr(obj, '__dict__'):
        # For custom objects like Node
        res = {"__class__": obj.__class__.__name__, "id": obj_id}
        for k, v in obj.__dict__.items():
            if not k.startswith("__"):
                res[k] = safe_serialize(v, visited)
        return res
        
    return str(obj)

class Tracer:
    def __init__(self):
        self.steps = []
        self.max_steps = 2000  # Prevent infinite loops
        self.current_step = 0

    def trace_lines(self, frame, event, arg):
        if event != 'line':
            return self.trace_lines
            
        if self.current_step >= self.max_steps:
            raise Exception("Maximum execution steps reached")

        self.current_step += 1
        
        # Capture locals
        local_vars = {}
        for k, v in frame.f_locals.items():
            if not k.startswith("__") and k != 'safe_serialize' and k != 'Tracer':
                try:
                    # Serialize to avoid mutation issues and ensure JSON compatibility
                    local_vars[k] = safe_serialize(copy.deepcopy(v))
                except Exception:
                    local_vars[k] = str(v)

        self.steps.append({
            "line": frame.f_lineno,
            "event": event,
            "locals": local_vars,
            "func_name": frame.f_code.co_name
        })

        return self.trace_lines

def run_code_global_trace(code_str: str) -> List[Dict[str, Any]]:
    tracer = Tracer()
    
    # We want to trace inside user functions. 
    def global_trace(frame, event, arg):
        if event == 'call':
            # Ignore built-ins or internal library calls if they somehow get here
            if frame.f_code.co_filename == '<string>':
                return tracer.trace_lines
        elif event == 'line':
            if frame.f_code.co_filename == '<string>':
                return tracer.trace_lines(frame, event, arg)
        return global_trace

    exec_globals = {}
    
    # Actually, we need to compile the code so the filename is <string>
    try:
        compiled_code = compile(code_str, '<string>', 'exec')
    except Exception as e:
        return [{"error": f"Compilation Error: {str(e)}", "line": -1}]

    sys.settrace(global_trace)
    try:
        exec(compiled_code, exec_globals)
    except Exception as e:
        tracer.steps.append({"error": f"Runtime Error: {str(e)}", "line": -1})
    finally:
        sys.settrace(None)
        
    return tracer.steps
