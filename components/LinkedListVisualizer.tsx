import React, { useState, useEffect, useRef } from 'react';
import { RotateCcw, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { LinkedListNode } from '../types';

interface LinkedListVisualizerProps {
  onExplain: (algo: string) => void;
}

interface Step {
    nodes: LinkedListNode[];
    highlightIndices: number[];
    description: string;
    auxText?: string;
}

const LinkedListVisualizer: React.FC<LinkedListVisualizerProps> = ({ onExplain }) => {
  const [nodes, setNodes] = useState<LinkedListNode[]>([]);
  const [inputValue, setInputValue] = useState('');
  
  // Animation State
  const [steps, setSteps] = useState<Step[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initial Setup
  useEffect(() => {
    onExplain("Singly Linked List");
    const initialNodes = [12, 5, 8, 3].map(val => ({
        value: val,
        id: Math.random().toString(36).substr(2, 9),
        next: null
    }));
    setNodes(initialNodes);
    setSteps([{ nodes: initialNodes, highlightIndices: [], description: "Initial List" }]);
  }, [onExplain]);

  // --- Operations ---

  const generateAppendSteps = (val: number) => {
      const newSteps: Step[] = [];
      const currentNodes = JSON.parse(JSON.stringify(nodes)); // Deep copy
      const newNode: LinkedListNode = { value: val, id: Math.random().toString(36).substr(2, 9), next: null };

      newSteps.push({
          nodes: [...currentNodes],
          highlightIndices: [],
          description: `Goal: Append ${val}. Creating new node.`
      });

      if (currentNodes.length === 0) {
          newSteps.push({
              nodes: [newNode],
              highlightIndices: [0],
              description: "List was empty. New node becomes Head."
          });
      } else {
          for(let i=0; i<currentNodes.length; i++) {
              newSteps.push({
                  nodes: [...currentNodes],
                  highlightIndices: [i],
                  description: `Traversing to find end... currently at index ${i}`
              });
          }
          const finalNodes = [...currentNodes, newNode];
          newSteps.push({
              nodes: finalNodes,
              highlightIndices: [finalNodes.length - 1],
              description: `Reached end (Null). Pointing last node next to ${val}.`
          });
      }
      return newSteps;
  };

  const generatePrependSteps = (val: number) => {
      const newSteps: Step[] = [];
      const currentNodes = JSON.parse(JSON.stringify(nodes));
      const newNode = { value: val, id: Math.random().toString(36).substr(2, 9), next: null };

      newSteps.push({
          nodes: [...currentNodes],
          highlightIndices: [],
          description: `Goal: Prepend ${val}. Creating new node.`
      });

      const finalNodes = [newNode, ...currentNodes];
      
      newSteps.push({
          nodes: finalNodes,
          highlightIndices: [0],
          description: `Pointing New Node (${val}) -> Old Head. Updating Head.`
      });

      return newSteps;
  };

  const generateDeleteSteps = (val: number) => {
      const newSteps: Step[] = [];
      const currentNodes: LinkedListNode[] = JSON.parse(JSON.stringify(nodes));
      
      newSteps.push({
        nodes: [...currentNodes],
        highlightIndices: [],
        description: `Goal: Delete value ${val}. Starting search from Head.`
      });

      if (currentNodes.length === 0) {
           newSteps.push({
            nodes: [],
            highlightIndices: [],
            description: "List is empty. Nothing to delete."
          });
          return newSteps;
      }

      if (currentNodes[0].value === val) {
          newSteps.push({
              nodes: [...currentNodes],
              highlightIndices: [0],
              description: `Found ${val} at Head. Move Head to Next.`
          });
          newSteps.push({
              nodes: currentNodes.slice(1),
              highlightIndices: [],
              description: `Deleted ${val}.`
          });
          return newSteps;
      }

      let found = false;
      for(let i=0; i<currentNodes.length; i++) {
          newSteps.push({
              nodes: [...currentNodes],
              highlightIndices: [i],
              description: `Checking index ${i} (Value: ${currentNodes[i].value})...`
          });
          
          if (i < currentNodes.length - 1 && currentNodes[i+1].value === val) {
               newSteps.push({
                  nodes: [...currentNodes],
                  highlightIndices: [i, i+1],
                  description: `Found ${val} at index ${i+1}. Next node contains target.`
              });
              const filtered = [...currentNodes];
              filtered.splice(i+1, 1);
              newSteps.push({
                  nodes: filtered,
                  highlightIndices: [i],
                  description: `Changed pointer of node ${currentNodes[i].value} to skip ${val}.`
              });
              found = true;
              break;
          }
      }

      if (!found) {
           newSteps.push({
              nodes: [...currentNodes],
              highlightIndices: [],
              description: `Reached end of list. Value ${val} not found.`
          });
      }

      return newSteps;
  };


  const handleOperation = (op: 'APPEND' | 'PREPEND' | 'DELETE') => {
      const val = parseInt(inputValue);
      if (isNaN(val)) return;

      let newSteps: Step[] = [];
      if (op === 'APPEND') newSteps = generateAppendSteps(val);
      if (op === 'PREPEND') newSteps = generatePrependSteps(val);
      if (op === 'DELETE') newSteps = generateDeleteSteps(val);

      setSteps(newSteps);
      setCurrentStep(0);
      setIsPlaying(true);
      setInputValue('');
  };

  // Animation Loop
  useEffect(() => {
      if (isPlaying) {
          // SPEED IMPROVEMENT: Changed from 800ms to 400ms
          timerRef.current = setInterval(() => {
              setCurrentStep(prev => {
                  if (prev < steps.length - 1) return prev + 1;
                  setIsPlaying(false);
                  // Sync final state
                  setNodes(steps[steps.length-1].nodes);
                  return prev;
              });
          }, 400); 
      } else {
          if (timerRef.current) clearInterval(timerRef.current);
      }
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, steps]);


  const currentData = steps[currentStep] || { nodes, highlightIndices: [], description: "Ready" };

  return (
      <div className="flex flex-col h-full space-y-6">
          {/* Controls */}
          <div className="bg-white/80 backdrop-blur-sm p-5 rounded-3xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 justify-between items-center">
              <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto items-center">
                  <input 
                      type="number"
                      className="bg-surfaceVariant px-4 py-3 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500 w-full sm:w-32 placeholder-gray-400 transition-all"
                      placeholder="Value"
                      value={inputValue}
                      onChange={e => setInputValue(e.target.value)}
                  />
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button onClick={() => handleOperation('PREPEND')} className="flex-1 sm:flex-none px-4 py-2.5 bg-primary-100 text-primary-700 rounded-xl text-sm font-bold hover:bg-primary-200 transition-colors flex items-center justify-center gap-1">
                        <Plus size={14}/> Head
                    </button>
                    <button onClick={() => handleOperation('APPEND')} className="flex-1 sm:flex-none px-4 py-2.5 bg-secondary-100 text-secondary-700 rounded-xl text-sm font-bold hover:bg-secondary-200 transition-colors flex items-center justify-center gap-1">
                        <Plus size={14}/> Tail
                    </button>
                    <button onClick={() => handleOperation('DELETE')} className="flex-1 sm:flex-none px-4 py-2.5 bg-accent-100 text-accent-700 rounded-xl text-sm font-bold hover:bg-accent-200 transition-colors flex items-center justify-center gap-1">
                        <Trash2 size={14}/> Del
                    </button>
                  </div>
              </div>

              <button 
                  onClick={() => { setNodes([]); setSteps([]); }}
                  className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 hover:text-gray-900 transition-colors"
                  title="Clear List"
              >
                  <RotateCcw size={20} />
              </button>
          </div>

          {/* Visual Stage */}
          <div className="flex-grow bg-white border border-gray-200 rounded-3xl p-8 relative overflow-x-auto flex items-center shadow-[inset_0_2px_8px_rgba(0,0,0,0.02)] min-h-[300px] custom-scrollbar">
              <div className="flex items-center mx-auto min-w-max">
                  <div className="mr-6 text-gray-400 font-mono text-xs font-bold tracking-widest uppercase">HEAD</div>
                  {currentData.nodes.length === 0 ? (
                      <div className="text-gray-300 font-bold text-2xl italic tracking-wide">NULL</div>
                  ) : (
                      currentData.nodes.map((node, idx) => (
                          <div key={node.id} className="flex items-center group">
                              {/* Node Circle */}
                              <div className={`
                                  w-16 h-16 rounded-full flex items-center justify-center border-[3px] text-lg font-bold shadow-sm transition-all duration-300 relative z-10
                                  ${currentData.highlightIndices.includes(idx) 
                                      ? 'border-accent-400 bg-accent-50 text-accent-700 scale-110 shadow-accent-500/20' 
                                      : 'border-primary-100 bg-white text-gray-700 group-hover:border-primary-300'}
                              `}>
                                  {node.value}
                              </div>
                              
                              {/* Arrow Pointer */}
                              <div className="w-16 flex flex-col items-center justify-center text-primary-200 px-1 relative">
                                  <div className="h-0.5 w-full bg-current transition-colors group-hover:text-primary-300"></div>
                                  {idx === currentData.nodes.length - 1 ? (
                                      <span className="text-xs font-mono text-gray-400 mt-1 font-bold">NULL</span>
                                  ) : (
                                      <ArrowRight size={20} className="-mt-2.5 ml-auto transition-colors group-hover:text-primary-300" />
                                  )}
                              </div>
                          </div>
                      ))
                  )}
              </div>
          </div>

           {/* Status Bar */}
          <div className="bg-gradient-to-r from-primary-50 to-white text-primary-900 p-5 rounded-2xl text-center font-medium border border-primary-100 shadow-sm min-h-[70px] flex items-center justify-center">
            <span className="animate-in fade-in duration-300 text-lg">{currentData.description}</span>
          </div>
      </div>
  );
};

export default LinkedListVisualizer;