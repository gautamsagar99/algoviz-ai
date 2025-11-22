
import React, { useState } from 'react';
import { AlgorithmType } from './types';
import SortingVisualizer from './components/SortingVisualizer';
import BSTVisualizer from './components/BSTVisualizer';
import LinkedListVisualizer from './components/LinkedListVisualizer';
import PathfindingVisualizer from './components/PathfindingVisualizer';
import AiSidebar from './components/AiSidebar';
import { BarChart3, GitGraph, Menu, Home as HomeIcon, ArrowLeftRight, X, Sparkles, Network } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AlgorithmType>(AlgorithmType.HOME);
  const [currentAlgoName, setCurrentAlgoName] = useState<string>("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleExplain = (name: string) => {
    setCurrentAlgoName(name);
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const renderView = () => {
    switch (currentView) {
      case AlgorithmType.SORTING:
        return <SortingVisualizer onExplain={handleExplain} />;
      case AlgorithmType.BST:
        return <BSTVisualizer onExplain={handleExplain} />;
      case AlgorithmType.LINKED_LIST:
        return <LinkedListVisualizer onExplain={handleExplain} />;
      case AlgorithmType.PATHFINDING:
        return <PathfindingVisualizer onExplain={handleExplain} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-4 animate-slide-up">
            <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary-600 to-secondary-400 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative bg-white p-6 rounded-full mb-8 ring-1 ring-gray-100 shadow-xl">
                    <BarChart3 size={64} className="text-primary-600" />
                </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6 tracking-tight">
              AlgoViz <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-500">AI</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-500 max-w-2xl mb-12 font-light leading-relaxed">
              Experience algorithms like never before. Interactive visualizations powered by instant AI explanations and real-time code mapping.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl px-4">
                <NavCard 
                    title="Sorting Algorithms" 
                    subtitle="Bubble, Merge, Quick" 
                    icon={<BarChart3 size={24} />}
                    color="text-primary-600"
                    bg="bg-primary-50"
                    hoverRing="group-hover:ring-primary-200"
                    onClick={() => setCurrentView(AlgorithmType.SORTING)}
                />
                <NavCard 
                    title="Binary Search Trees" 
                    subtitle="Insert, Traverse, Balance" 
                    icon={<GitGraph size={24} />}
                    color="text-secondary-600"
                    bg="bg-secondary-50"
                    hoverRing="group-hover:ring-secondary-200"
                    onClick={() => setCurrentView(AlgorithmType.BST)}
                />
                <NavCard 
                    title="Linked Lists" 
                    subtitle="Pointers, Nodes, Memory" 
                    icon={<ArrowLeftRight size={24} />}
                    color="text-accent-600"
                    bg="bg-rose-50"
                    hoverRing="group-hover:ring-accent-200"
                    onClick={() => setCurrentView(AlgorithmType.LINKED_LIST)}
                />
                <NavCard 
                    title="Pathfinding" 
                    subtitle="BFS, DFS, Grid Search" 
                    icon={<Network size={24} />}
                    color="text-purple-600"
                    bg="bg-purple-50"
                    hoverRing="group-hover:ring-purple-200"
                    onClick={() => setCurrentView(AlgorithmType.PATHFINDING)}
                />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-surface text-onSurface font-sans overflow-hidden selection:bg-primary-200 selection:text-primary-900">
      
      {/* Navigation Bar */}
      <header className="h-16 md:h-20 flex items-center justify-between px-4 md:px-8 border-b border-gray-200/60 bg-white/80 backdrop-blur-xl z-30 sticky top-0">
        <div className="flex items-center gap-4">
            {currentView !== AlgorithmType.HOME && (
                 <button onClick={() => setCurrentView(AlgorithmType.HOME)} className="p-2.5 hover:bg-gray-100 rounded-full transition-colors group">
                    <HomeIcon size={22} className="text-gray-500 group-hover:text-primary-600 transition-colors"/>
                </button>
            )}
            <div className="flex flex-col">
                 <h1 className="text-xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
                    {currentView === AlgorithmType.HOME ? 'AlgoViz AI' : currentAlgoName || 'Visualizer'}
                    {currentView === AlgorithmType.HOME && <Sparkles size={16} className="text-primary-500" />}
                </h1>
                {currentView !== AlgorithmType.HOME && <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Visualizer Mode</span>}
            </div>
        </div>

        <div className="flex items-center gap-2">
             {currentView !== AlgorithmType.HOME && (
                 <button 
                    onClick={toggleSidebar}
                    className={`p-2.5 rounded-full transition-all md:hidden ${sidebarOpen ? 'bg-primary-100 text-primary-700' : 'hover:bg-gray-100 text-gray-600'}`}
                 >
                    <Menu size={24} />
                 </button>
             )}
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-grow overflow-hidden relative">
        
        {/* Left/Main Visualization Stage */}
        <main className={`flex-grow p-4 md:p-6 lg:p-8 overflow-y-auto scroll-smooth ${currentView === AlgorithmType.HOME ? 'bg-transparent' : 'bg-gray-50/50'}`}>
           <div className={`w-full h-full mx-auto flex flex-col ${currentView === AlgorithmType.HOME ? '' : 'max-w-7xl'}`}>
               {renderView()}
           </div>
        </main>

        {/* Right Sidebar (Hidden on Home) */}
        {currentView !== AlgorithmType.HOME && (
            <aside 
                className={`
                    fixed inset-y-0 right-0 z-40 w-full sm:w-[400px] bg-white shadow-2xl transform transition-transform duration-300 ease-spring
                    md:relative md:translate-x-0 md:shadow-none md:border-l md:border-gray-200/60
                    ${sidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
                `}
            >
                <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full md:hidden z-50 text-gray-600">
                    <X size={20} />
                </button>

                <AiSidebar algorithmName={currentAlgoName} />
            </aside>
        )}

        {/* Mobile Overlay */}
        {sidebarOpen && currentView !== AlgorithmType.HOME && (
            <div 
                className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 md:hidden animate-in fade-in"
                onClick={() => setSidebarOpen(false)}
            />
        )}
      </div>
    </div>
  );
};

// Helper Component for Home Screen
const NavCard = ({ title, subtitle, icon, color, bg, hoverRing, onClick }: any) => (
    <button 
        onClick={onClick}
        className={`group relative p-8 bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 text-left overflow-hidden ring-1 ring-transparent ${hoverRing}`}
    >
        <div className={`mb-6 w-14 h-14 rounded-2xl flex items-center justify-center ${bg} ${color} group-hover:scale-110 transition-transform duration-300`}>
            {icon}
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-500 leading-relaxed">{subtitle}</p>
        
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-gray-50 to-transparent rounded-bl-full -mr-16 -mt-16 opacity-50 transition-opacity group-hover:opacity-100 pointer-events-none" />
        
        <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
            <ArrowLeftRight size={20} className={`${color}`} />
        </div>
    </button>
)

export default App;
