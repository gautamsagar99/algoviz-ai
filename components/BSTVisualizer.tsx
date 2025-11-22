
import React, { useState, useEffect, useRef } from 'react';
import { select, hierarchy, tree, linkVertical } from 'd3';
import { TreeNode } from '../types';
import { RotateCcw, Plus } from 'lucide-react';

interface BSTVisualizerProps {
  onExplain: (algo: string) => void;
}

const BSTVisualizer: React.FC<BSTVisualizerProps> = ({ onExplain }) => {
  const [root, setRoot] = useState<TreeNode | null>(null);
  const [inputValue, setInputValue] = useState<string>('');
  const svgRef = useRef<SVGSVGElement>(null);
  const [message, setMessage] = useState("Enter a number to insert into the Binary Search Tree");

  useEffect(() => {
      onExplain("Binary Search Tree");
      // Initial Tree
      [15, 10, 20, 8, 12, 18, 25].forEach(v => insertNode(v, false));
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const insertNode = (val: number, animate: boolean = true) => {
    setRoot((prevRoot) => {
      const newNode: TreeNode = { value: val, left: null, right: null, id: Math.random().toString(36).substr(2, 9) };
      if (!prevRoot) return newNode;

      const insert = (node: TreeNode): TreeNode => {
        if (val < node.value) {
          if (!node.left) return { ...node, left: newNode };
          return { ...node, left: insert(node.left) };
        } else if (val > node.value) {
          if (!node.right) return { ...node, right: newNode };
          return { ...node, right: insert(node.right) };
        }
        return node; // Duplicate, ignore
      };
      return insert(prevRoot);
    });
    if(animate) setMessage(`Inserted ${val}`);
  };

  const handleInsert = () => {
    const val = parseInt(inputValue);
    if (!isNaN(val)) {
      insertNode(val);
      setInputValue('');
    }
  };

  const handleReset = () => {
      setRoot(null);
      setMessage("Tree cleared");
  }

  // D3 Rendering Logic
  useEffect(() => {
    if (!svgRef.current) return;

    // Default dimensions
    let width = svgRef.current.parentElement?.clientWidth || 800;
    let height = 600;
    const margin = { top: 50, right: 20, bottom: 20, left: 20 };

    // Clear previous
    const svg = select(svgRef.current);
    svg.selectAll("*").remove();

    if (!root) {
        svg.attr("width", "100%").attr("height", "100%");
        svg.append("text")
           .attr("x", width / 2)
           .attr("y", 200)
           .attr("text-anchor", "middle")
           .attr("fill", "#cbd5e1")
           .attr("font-size", "1.5rem")
           .attr("font-weight", "bold")
           .text("Empty Tree");
        return;
    }

    // Convert to D3 hierarchy
    const rootHierarchy = hierarchy<TreeNode>(root, (d) => {
        const children = [];
        if (d.left) children.push(d.left);
        if (d.right) children.push(d.right);
        return children.length ? children : null;
    });

    // Calculate dynamic width/height based on tree size to allow scrolling
    const treeHeight = rootHierarchy.height;
    // Rough estimate: Each level adds 80px height, each leaf needs ~60px width
    const leaves = rootHierarchy.leaves().length;
    const minWidth = leaves * 60;
    const minHeight = (treeHeight + 2) * 80;

    width = Math.max(width, minWidth);
    height = Math.max(height, minHeight);

    // Set SVG attributes explicitly for scrolling
    svg.attr("width", width).attr("height", height);

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const treeLayout = tree<TreeNode>().size([width - margin.left - margin.right, height - margin.top - margin.bottom]);
    treeLayout(rootHierarchy);

    // Links
    g.selectAll(".link")
      .data(rootHierarchy.links())
      .enter()
      .append("path")
      .attr("class", "link")
      .attr("fill", "none")
      .attr("stroke", "#cbd5e1")
      .attr("stroke-width", 2)
      .attr("d", linkVertical<any, any>()
        .x(d => d.x)
        .y(d => d.y)
      )
      .attr("opacity", 0)
      .transition()
      .duration(500)
      .attr("opacity", 1);

    // Nodes
    const nodes = g.selectAll(".node")
      .data(rootHierarchy.descendants())
      .enter()
      .append("g")
      .attr("class", "node")
      .attr("transform", d => `translate(${d.x},${d.y})`);

    // Node Circle
    nodes.append("circle")
      .attr("r", 0) // Animate from 0
      .attr("fill", "#ffffff")
      .attr("stroke", "#6366f1")
      .attr("stroke-width", 3)
      .attr("class", "shadow-md cursor-pointer")
      .transition()
      .duration(500)
      .attr("r", 24);

    // Node Text
    nodes.append("text")
      .attr("dy", 5)
      .attr("text-anchor", "middle")
      .text(d => d.data.value)
      .attr("fill", "#1e293b")
      .style("font-weight", "bold")
      .style("font-family", "Inter, sans-serif")
      .attr("opacity", 0)
      .transition()
      .delay(200)
      .duration(300)
      .attr("opacity", 1);

  }, [root]);

  return (
    <div className="flex flex-col h-full space-y-6">
       {/* Controls */}
       <div className="bg-white/80 backdrop-blur-sm p-5 rounded-3xl shadow-sm border border-gray-200 flex flex-col sm:flex-row gap-4 items-center">
         <div className="relative flex-grow w-full sm:w-auto max-w-xs">
             <input 
                type="number" 
                className="w-full bg-surfaceVariant rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary-500 transition-all placeholder-gray-400"
                placeholder="Value to insert..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleInsert()}
             />
         </div>
         <button 
            onClick={handleInsert}
            className="w-full sm:w-auto bg-secondary-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-secondary-500/20 hover:bg-secondary-600 transition-all flex items-center justify-center gap-2 active:scale-95"
         >
            <Plus size={18} /> <span className="sm:inline">Insert</span>
         </button>
         <div className="flex-grow"></div>
         <button onClick={handleReset} className="p-3 hover:bg-gray-100 rounded-full transition-colors text-gray-600" title="Reset Tree">
             <RotateCcw size={20} />
         </button>
       </div>

       {/* SVG Container with Scroll */}
       <div className="flex-grow bg-white border border-gray-200 rounded-3xl relative shadow-[inset_0_2px_8px_rgba(0,0,0,0.02)] overflow-auto custom-scrollbar">
         <svg ref={svgRef} className="min-w-full min-h-[500px]"></svg>
       </div>

       {/* Status Bar */}
       <div className="bg-gradient-to-r from-primary-50 to-white text-primary-900 p-5 rounded-2xl text-center font-medium border border-primary-100 min-h-[70px] flex items-center justify-center shadow-sm">
        <span className="animate-in fade-in text-lg">{message}</span>
      </div>
    </div>
  );
};

export default BSTVisualizer;
