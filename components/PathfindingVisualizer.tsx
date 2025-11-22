
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, RotateCcw, Settings2, MousePointer2, Flag, Ban, ChevronDown } from 'lucide-react';

interface Node {
  row: number;
  col: number;
  isStart: boolean;
  isFinish: boolean;
  isWall: boolean;
  isVisited: boolean;
  previousNode: Node | null;
  distance: number;
}

interface PathfindingVisualizerProps {
  onExplain: (algo: string) => void;
}

const ROWS = 15;
const COLS = 30;

const PathfindingVisualizer: React.FC<PathfindingVisualizerProps> = ({ onExplain }) => {
  const [grid, setGrid] = useState<Node[][]>([]);
  const [mouseIsPressed, setMouseIsPressed] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [algorithm, setAlgorithm] = useState('Breadth-First Search');
  
  // Refs for dragging Start/End nodes
  const dragNodeRef = useRef<{type: 'START'|'FINISH'|'WALL', row: number, col: number} | null>(null);
  const [startNodePos, setStartNodePos] = useState({ row: 7, col: 5 });
  const [finishNodePos, setFinishNodePos] = useState({ row: 7, col: 25 });

  useEffect(() => {
      onExplain(algorithm);
  }, [algorithm, onExplain]);

  const createNode = (col: number, row: number): Node => {
    return {
      col,
      row,
      isStart: row === startNodePos.row && col === startNodePos.col,
      isFinish: row === finishNodePos.row && col === finishNodePos.col,
      distance: Infinity,
      isVisited: false,
      isWall: false,
      previousNode: null,
    };
  };

  const getInitialGrid = useCallback(() => {
    const grid: Node[][] = [];
    for (let row = 0; row < ROWS; row++) {
      const currentRow: Node[] = [];
      for (let col = 0; col < COLS; col++) {
        currentRow.push(createNode(col, row));
      }
      grid.push(currentRow);
    }
    return grid;
  }, [startNodePos, finishNodePos]);

  useEffect(() => {
    setGrid(getInitialGrid());
  }, [getInitialGrid]);

  // --- Mouse Handlers ---

  const handleMouseDown = (row: number, col: number) => {
      if(isRunning) return;
      
      const node = grid[row][col];
      if (node.isStart) {
          dragNodeRef.current = { type: 'START', row, col };
      } else if (node.isFinish) {
          dragNodeRef.current = { type: 'FINISH', row, col };
      } else {
          dragNodeRef.current = { type: 'WALL', row, col };
          toggleWall(row, col);
      }
      setMouseIsPressed(true);
  };

  const handleMouseEnter = (row: number, col: number) => {
    if (!mouseIsPressed || isRunning) return;
    
    if (dragNodeRef.current?.type === 'START') {
        const newGrid = [...grid];
        // Clear old start
        newGrid[startNodePos.row][startNodePos.col].isStart = false;
        // Set new start
        newGrid[row][col].isStart = true;
        newGrid[row][col].isWall = false; // Overwrite wall
        setGrid(newGrid);
        setStartNodePos({ row, col });
    } else if (dragNodeRef.current?.type === 'FINISH') {
        const newGrid = [...grid];
        // Clear old finish
        newGrid[finishNodePos.row][finishNodePos.col].isFinish = false;
        // Set new finish
        newGrid[row][col].isFinish = true;
        newGrid[row][col].isWall = false;
        setGrid(newGrid);
        setFinishNodePos({ row, col });
    } else if (dragNodeRef.current?.type === 'WALL') {
        toggleWall(row, col);
    }
  };

  const handleMouseUp = () => {
    setMouseIsPressed(false);
    dragNodeRef.current = null;
  };

  const toggleWall = (row: number, col: number) => {
    const newGrid = [...grid];
    const node = newGrid[row][col];
    if (!node.isStart && !node.isFinish) {
        node.isWall = !node.isWall;
        setGrid(newGrid);
    }
  };

  // --- Algorithms ---

  const animateAlgorithm = (visitedNodesInOrder: Node[], nodesInShortestPathOrder: Node[]) => {
    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
      if (i === visitedNodesInOrder.length) {
        setTimeout(() => {
          animateShortestPath(nodesInShortestPathOrder);
        }, 10 * i);
        return;
      }
      setTimeout(() => {
        const node = visitedNodesInOrder[i];
        if(!node.isStart && !node.isFinish) {
            const element = document.getElementById(`node-${node.row}-${node.col}`);
            if (element) element.className = `w-full h-full border border-white/10 transition-all node-visited`;
        }
      }, 10 * i);
    }
  };

  const animateShortestPath = (nodesInShortestPathOrder: Node[]) => {
    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
      setTimeout(() => {
        const node = nodesInShortestPathOrder[i];
        if(!node.isStart && !node.isFinish) {
            const element = document.getElementById(`node-${node.row}-${node.col}`);
            if (element) element.className = `w-full h-full border border-white/10 transition-all node-path`;
        }
      }, 50 * i);
    }
    setTimeout(() => setIsRunning(false), 50 * nodesInShortestPathOrder.length);
  };

  const visualize = () => {
    if(isRunning) return;
    setIsRunning(true);
    
    // Reset visuals (keep walls)
    const newGrid = [...grid];
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            const node = newGrid[row][col];
            node.isVisited = false;
            node.previousNode = null;
            node.distance = Infinity;
            
            // Reset DOM class
            const element = document.getElementById(`node-${row}-${col}`);
            if (element && !node.isStart && !node.isFinish && !node.isWall) {
                 element.className = `w-full h-full border border-white/10 bg-white transition-all duration-200 hover:bg-gray-100`;
            }
        }
    }
    setGrid(newGrid);

    const startNode = newGrid[startNodePos.row][startNodePos.col];
    const finishNode = newGrid[finishNodePos.row][finishNodePos.col];
    
    let visitedNodesInOrder: Node[] = [];
    
    if (algorithm === 'Breadth-First Search') {
        visitedNodesInOrder = bfs(newGrid, startNode, finishNode);
    } else {
        visitedNodesInOrder = dfs(newGrid, startNode, finishNode);
    }

    const nodesInShortestPathOrder = getNodesInShortestPathOrder(finishNode);
    animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder);
  };

  // Simple BFS
  const bfs = (grid: Node[][], startNode: Node, finishNode: Node) => {
      const visitedNodesInOrder = [];
      const queue = [startNode];
      startNode.isVisited = true;
      while(queue.length) {
          const currentNode = queue.shift()!;
          if (currentNode === finishNode) return visitedNodesInOrder;
          
          visitedNodesInOrder.push(currentNode);
          
          const neighbors = getNeighbors(currentNode, grid);
          for (const neighbor of neighbors) {
              if (!neighbor.isVisited && !neighbor.isWall) {
                  neighbor.isVisited = true;
                  neighbor.previousNode = currentNode;
                  queue.push(neighbor);
              }
          }
      }
      return visitedNodesInOrder;
  };

  // Simple DFS
  const dfs = (grid: Node[][], startNode: Node, finishNode: Node) => {
      const visitedNodesInOrder: Node[] = [];
      const stack = [startNode];
      while(stack.length) {
          const currentNode = stack.pop()!;
          if (currentNode.isVisited) continue;
          
          currentNode.isVisited = true;
          visitedNodesInOrder.push(currentNode);
          
          if (currentNode === finishNode) return visitedNodesInOrder;
          
          const neighbors = getNeighbors(currentNode, grid);
          for (const neighbor of neighbors) {
              if (!neighbor.isVisited && !neighbor.isWall) {
                  neighbor.previousNode = currentNode;
                  stack.push(neighbor);
              }
          }
      }
      return visitedNodesInOrder;
  }

  const getNeighbors = (node: Node, grid: Node[][]) => {
      const neighbors = [];
      const { col, row } = node;
      if (row > 0) neighbors.push(grid[row - 1][col]);
      if (row < ROWS - 1) neighbors.push(grid[row + 1][col]);
      if (col > 0) neighbors.push(grid[row][col - 1]);
      if (col < COLS - 1) neighbors.push(grid[row][col + 1]);
      return neighbors;
  };

  const getNodesInShortestPathOrder = (finishNode: Node) => {
      const nodesInShortestPathOrder = [];
      let currentNode: Node | null = finishNode;
      while (currentNode !== null) {
          nodesInShortestPathOrder.unshift(currentNode);
          currentNode = currentNode.previousNode;
      }
      return nodesInShortestPathOrder;
  };

  const clearBoard = () => {
      setGrid(getInitialGrid());
      // Manually reset classes because state might not trigger re-render of classes if internal logic handled it
      for (let row = 0; row < ROWS; row++) {
          for (let col = 0; col < COLS; col++) {
               const element = document.getElementById(`node-${row}-${col}`);
               if (element) {
                   const node = grid[row][col]; // Current State
                   // We need to reset purely based on position logic since grid state is reset
                   if (row === 7 && col === 5) element.className = "w-full h-full bg-green-500 rounded-md shadow-sm scale-90 transition-all";
                   else if (row === 7 && col === 25) element.className = "w-full h-full bg-red-500 rounded-md shadow-sm scale-90 transition-all";
                   else element.className = "w-full h-full border border-white/10 bg-white transition-all duration-200 hover:bg-gray-100";
               }
          }
      }
      setStartNodePos({row: 7, col: 5});
      setFinishNodePos({row: 7, col: 25});
  }


  return (
    <div className="flex flex-col h-full space-y-6 select-none">
       {/* Controls */}
       <div className="bg-white/80 backdrop-blur-sm p-5 rounded-3xl shadow-sm border border-gray-200 flex flex-col gap-5">
           <div className="flex flex-col lg:flex-row gap-4 justify-between items-center">
                <div className="relative w-full lg:w-64 group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Settings2 size={16} className="text-gray-400"/>
                    </div>
                    <select 
                        className="w-full appearance-none bg-surfaceVariant px-4 py-3 pl-10 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer text-onSurface transition-shadow"
                        value={algorithm}
                        onChange={(e) => setAlgorithm(e.target.value)}
                        disabled={isRunning}
                    >
                        <option>Breadth-First Search</option>
                        <option>Depth-First Search</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-3.5 text-gray-500 pointer-events-none group-hover:text-primary-600 transition-colors" size={16}/>
                </div>

                <div className="flex gap-6 text-sm font-medium text-gray-600">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-green-500 rounded"></div> <span>Start</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-red-500 rounded"></div> <span>End</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-slate-800 rounded"></div> <span>Wall</span>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button 
                        onClick={clearBoard}
                        disabled={isRunning}
                        className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 transition-colors disabled:opacity-50"
                        title="Reset Board"
                    >
                        <RotateCcw size={20} />
                    </button>
                    <button
                        onClick={visualize}
                        disabled={isRunning}
                        className={`flex items-center gap-2 px-8 py-3 rounded-full font-bold text-sm text-white shadow-lg transition-all active:scale-95 ${
                             isRunning ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/30'
                        }`}
                    >
                        <Play size={16} /> Visualize
                    </button>
                </div>
           </div>
       </div>

       {/* Grid Stage */}
       <div className="flex-grow bg-surfaceVariant/50 border border-gray-200 rounded-3xl p-4 flex items-center justify-center overflow-auto shadow-[inset_0_2px_8px_rgba(0,0,0,0.02)]">
            <div 
                className="grid gap-[1px] bg-gray-200 border border-gray-300 shadow-xl"
                style={{ gridTemplateColumns: `repeat(${COLS}, 25px)`}}
                onMouseLeave={handleMouseUp}
            >
                {grid.map((row, rowIdx) => (
                    row.map((node, nodeIdx) => {
                        const { isStart, isFinish, isWall } = node;
                        let extraClass = "";
                        if (isFinish) extraClass = "bg-red-500 rounded-md shadow-sm scale-90";
                        else if (isStart) extraClass = "bg-green-500 rounded-md shadow-sm scale-90";
                        else if (isWall) extraClass = "node-wall";
                        else extraClass = "bg-white hover:bg-gray-100";

                        return (
                            <div 
                                key={`${rowIdx}-${nodeIdx}`}
                                id={`node-${rowIdx}-${nodeIdx}`}
                                className={`w-[25px] h-[25px] ${extraClass} transition-colors duration-200`}
                                onMouseDown={() => handleMouseDown(rowIdx, nodeIdx)}
                                onMouseEnter={() => handleMouseEnter(rowIdx, nodeIdx)}
                                onMouseUp={handleMouseUp}
                            />
                        );
                    })
                ))}
            </div>
       </div>
       
       {/* Instructional Footer */}
       <div className="text-center text-xs text-gray-400 font-medium">
           Click and drag to move Start/End nodes. Click empty cells to draw walls.
       </div>
    </div>
  );
};

export default PathfindingVisualizer;
