
import React, { useState, useEffect } from 'react';
import { Sparkles, Code2, Clock, ArrowRight, MessageSquare, X, Copy, Check, Box } from 'lucide-react';
import { askFollowUp } from '../services/geminiService';
import { algorithmData } from '../data/algorithmData';
import { SupportedLanguage } from '../types';

interface AiSidebarProps {
  algorithmName: string;
}

const AiSidebar: React.FC<AiSidebarProps> = ({ algorithmName }) => {
  const [language, setLanguage] = useState<SupportedLanguage>('javascript');
  const [chatOpen, setChatOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [answering, setAnswering] = useState(false);
  const [copied, setCopied] = useState(false);

  // Reset chat when algorithm changes
  useEffect(() => {
    setAnswer('');
    setQuestion('');
    setChatOpen(false);
  }, [algorithmName]);

  const data = algorithmData[algorithmName];

  const handleAsk = async () => {
      if(!question.trim() || !data) return;
      setAnswering(true);
      // Pass static data as context so Gemini knows what we are talking about
      const context = `Algorithm: ${data.title}. Summary: ${data.summary}. Code: ${data.implementations[language]}`;
      const res = await askFollowUp(context, question);
      setAnswer(res);
      setAnswering(false);
  }

  const handleCopy = () => {
      if (data) {
          navigator.clipboard.writeText(data.implementations[language]);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
      }
  }

  if (!data) return (
    <div className="p-8 text-gray-400 text-center flex flex-col items-center justify-center h-full bg-surface">
        <Box size={48} className="mb-4 opacity-20" />
        <p>Select an algorithm to view details.</p>
    </div>
  );

  return (
    <div className="h-full flex flex-col overflow-y-auto bg-white md:bg-surface md:rounded-l-3xl relative">
      
      {/* Header */}
      <div className="p-6 pb-6 bg-gradient-to-br from-primary-50 to-white border-b border-gray-100">
        <h1 className="text-2xl md:text-3xl font-bold text-onSurface mb-2 tracking-tight">{data.title}</h1>
        <p className="text-sm text-gray-600 leading-relaxed font-light">{data.summary}</p>
      </div>

      {/* Complexity Stats */}
      <div className="grid grid-cols-2 gap-3 p-4">
        <div className="bg-surfaceVariant/30 p-3 rounded-2xl border border-gray-100 flex flex-col items-center text-center transition-transform hover:scale-105">
            <Clock size={18} className="text-orange-500 mb-1" />
            <span className="text-[10px] font-bold text-gray-500 uppercase">Time</span>
            <p className="font-mono text-sm font-bold text-gray-800">{data.timeComplexity}</p>
        </div>
        <div className="bg-surfaceVariant/30 p-3 rounded-2xl border border-gray-100 flex flex-col items-center text-center transition-transform hover:scale-105">
            <div className="w-4 h-4 rounded border-2 border-blue-500 mb-1" />
            <span className="text-[10px] font-bold text-gray-500 uppercase">Space</span>
            <p className="font-mono text-sm font-bold text-gray-800">{data.spaceComplexity}</p>
        </div>
      </div>

      {/* Code Implementation */}
      <div className="px-4 py-2 flex-grow flex flex-col min-h-0">
         <div className="flex items-center justify-between mb-2 px-1">
             <div className="flex items-center gap-2 text-gray-800">
                <Code2 size={18} />
                <h3 className="font-bold text-sm">Implementation</h3>
             </div>
             
             <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="bg-surfaceVariant text-xs font-medium px-2 py-1 rounded-lg border-none outline-none cursor-pointer hover:bg-gray-200"
             >
                 <option value="c">C</option>
                 <option value="cpp">C++</option>
                 <option value="java">Java</option>
                 <option value="python">Python</option>
                 <option value="javascript">JavaScript</option>
                 <option value="typescript">TypeScript</option>
             </select>
         </div>
         
         <div className="bg-[#1E1E1E] rounded-xl overflow-hidden shadow-lg border border-gray-800 flex flex-col flex-grow relative group">
             {/* Code Header */}
             <div className="flex justify-between items-center px-3 py-2 bg-[#252526] border-b border-gray-700">
                 <div className="flex gap-1.5">
                     <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                     <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                     <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                 </div>
                 <button onClick={handleCopy} className="text-gray-400 hover:text-white transition-colors">
                    {copied ? <Check size={14} className="text-green-400"/> : <Copy size={14} />}
                 </button>
             </div>
             
             {/* Scrollable Code Area */}
             <div className="flex-grow overflow-auto p-4 custom-scrollbar">
                <pre className="text-xs font-mono leading-relaxed text-[#D4D4D4]">
                    <code>{data.implementations[language]}</code>
                </pre>
             </div>
         </div>
      </div>

      {/* Chat Section */}
      <div className="p-4 border-t border-gray-100 bg-white/90 backdrop-blur-sm sticky bottom-0">
        {!chatOpen ? (
            <button 
                onClick={() => setChatOpen(true)}
                className="w-full py-3.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-bold shadow-lg hover:shadow-primary-500/30 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
            >
                <Sparkles size={18} /> 
                <span>Ask Gemini a Question</span>
            </button>
        ) : (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
                <div className="flex justify-between items-center p-3 border-b border-gray-100 bg-gray-50">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1">
                        <MessageSquare size={14}/> Gemini Chat
                    </span>
                    <button onClick={() => setChatOpen(false)} className="p-1 hover:bg-gray-200 rounded-full text-gray-400 transition-colors">
                        <X size={16} />
                    </button>
                </div>
                
                <div className="p-4">
                    {answer && (
                        <div className="mb-3 text-sm text-gray-700 bg-primary-50 p-3 rounded-xl border border-primary-100 animate-in fade-in">
                            {answer}
                        </div>
                    )}
                    
                    <div className="relative flex items-center">
                        <input 
                            className="w-full bg-surfaceVariant border-none rounded-xl pl-4 pr-10 py-3 text-sm outline-none focus:ring-2 focus:ring-primary-500 transition-all placeholder-gray-400"
                            placeholder="Type your question..."
                            value={question}
                            onChange={e => setQuestion(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleAsk()}
                            disabled={answering}
                            autoFocus
                        />
                        <button 
                            onClick={handleAsk}
                            disabled={answering || !question.trim()}
                            className="absolute right-2 p-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                        >
                            {answering ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <ArrowRight size={16}/>}
                        </button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default AiSidebar;
