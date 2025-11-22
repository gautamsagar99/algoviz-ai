
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, ChevronDown, Settings2, BarChart2, ArrowRightLeft } from 'lucide-react';
import { SortStep } from '../types';

interface SortingVisualizerProps {
  onExplain: (algo: string) => void;
}

const SortingVisualizer: React.FC<SortingVisualizerProps> = ({ onExplain }) => {
  const [array, setArray] = useState<number[]>([]);
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [algorithm, setAlgorithm] = useState('Bubble Sort');
  const [speed, setSpeed] = useState(60);
  const [customInput, setCustomInput] = useState("");
  const [inputError, setInputError] = useState("");
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying(prev => !prev);
      }
      if (e.code === 'KeyR') {
        resetArray();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // --- Generators --- 
  const generateBubbleSort = (arr: number[]): SortStep[] => {
    const steps: SortStep[] = [];
    const n = arr.length;
    const a = [...arr];
    let comp = 0, swaps = 0;
    
    steps.push({
        array: [...a], comparing: [], swapping: [], sorted: [], description: "Starting Bubble Sort", comparisons: 0, swaps: 0
    });

    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        comp++;
        steps.push({
          array: [...a], comparing: [j, j + 1], swapping: [], sorted: Array.from({ length: i }, (_, k) => n - 1 - k),
          description: `Comparing ${a[j]} and ${a[j + 1]}`, comparisons: comp, swaps: swaps
        });
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swaps++;
          steps.push({
            array: [...a], comparing: [], swapping: [j, j + 1], sorted: Array.from({ length: i }, (_, k) => n - 1 - k),
            description: `Swapping ${a[j]} and ${a[j + 1]}`, comparisons: comp, swaps: swaps
          });
        }
      }
    }
    steps.push({
      array: [...a], comparing: [], swapping: [], sorted: Array.from({ length: n }, (_, k) => k),
      description: "Array is sorted!", comparisons: comp, swaps: swaps
    });
    return steps;
  };

  const generateSelectionSort = (arr: number[]): SortStep[] => {
    const steps: SortStep[] = [];
    const n = arr.length;
    const a = [...arr];
    let comp = 0, swaps = 0;

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        comp++;
        steps.push({
            array: [...a], comparing: [minIdx, j], swapping: [], sorted: Array.from({length: i}, (_, k) => k),
            description: `Current min: ${a[minIdx]}. Comparing with: ${a[j]}`, comparisons: comp, swaps: swaps
        });
        if (a[j] < a[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        [a[i], a[minIdx]] = [a[minIdx], a[i]];
        swaps++;
        steps.push({
            array: [...a], comparing: [], swapping: [i, minIdx], sorted: Array.from({length: i}, (_, k) => k),
            description: `Swapping new minimum ${a[i]} to index ${i}`, comparisons: comp, swaps: swaps
        });
      }
    }
    steps.push({
        array: [...a], comparing: [], swapping: [], sorted: Array.from({ length: n }, (_, k) => k),
        description: "Array is sorted!", comparisons: comp, swaps: swaps
    });
    return steps;
  };

  const generateInsertionSort = (arr: number[]): SortStep[] => {
    const steps: SortStep[] = [];
    const n = arr.length;
    const a = [...arr];
    let comp = 0, swaps = 0;

    for (let i = 1; i < n; i++) {
      let key = a[i];
      let j = i - 1;
      steps.push({
        array: [...a], comparing: [i], swapping: [], sorted: Array.from({length: i}, (_, k) => k),
        description: `Selected key ${key} at index ${i}`, comparisons: comp, swaps: swaps
      });
      
      // Visual check before loop
      if (j>=0) {
          comp++;
           steps.push({
            array: [...a], comparing: [j, i], swapping: [], sorted: [],
            description: `Comparing ${a[j]} with key ${key}`, comparisons: comp, swaps: swaps
        });
      }

      while (j >= 0 && a[j] > key) {
        a[j + 1] = a[j];
        swaps++; // Counting shift as swap/write
        steps.push({
            array: [...a], comparing: [], swapping: [j, j+1], sorted: [],
            description: `${a[j]} > ${key}, moving ${a[j]} right`, comparisons: comp, swaps: swaps
        });
        j = j - 1;
        if (j>=0) {
             comp++;
             steps.push({
                array: [...a], comparing: [j], swapping: [], sorted: [],
                description: `Comparing ${a[j]} with key ${key}`, comparisons: comp, swaps: swaps
            });
        }
      }
      a[j + 1] = key;
      swaps++; // Insertion
      steps.push({
        array: [...a], comparing: [], swapping: [j+1], sorted: Array.from({length: i + 1}, (_, k) => k),
        description: `Inserted key ${key} at position ${j + 1}`, comparisons: comp, swaps: swaps
      });
    }
    steps.push({
        array: [...a], comparing: [], swapping: [], sorted: Array.from({ length: n }, (_, k) => k),
        description: "Array is sorted!", comparisons: comp, swaps: swaps
    });
    return steps;
  };

  const generateQuickSort = (arr: number[]): SortStep[] => {
      const steps: SortStep[] = [];
      const a = [...arr];
      let comp = 0, swaps = 0;

      const partition = (low: number, high: number) => {
          const pivot = a[high];
          let i = low - 1;
          steps.push({
              array: [...a], comparing: [], swapping: [], sorted: [], pivot: high, range: [low, high],
              description: `Partitioning [${low}, ${high}] with pivot ${pivot}`, comparisons: comp, swaps: swaps
          });
          for (let j = low; j < high; j++) {
              comp++;
              steps.push({
                array: [...a], comparing: [j, high], swapping: [], sorted: [], pivot: high, range: [low, high],
                description: `Is ${a[j]} < pivot ${pivot}?`, comparisons: comp, swaps: swaps
              });
              if (a[j] < pivot) {
                  i++;
                  [a[i], a[j]] = [a[j], a[i]];
                  swaps++;
                  steps.push({
                    array: [...a], comparing: [], swapping: [i, j], sorted: [], pivot: high, range: [low, high],
                    description: `Swapping ${a[i]} (smaller) with ${a[j]}`, comparisons: comp, swaps: swaps
                  });
              }
          }
          [a[i + 1], a[high]] = [a[high], a[i + 1]];
          swaps++;
          steps.push({
            array: [...a], comparing: [], swapping: [i + 1, high], sorted: [i+1], pivot: i + 1, range: [low, high],
            description: `Placing pivot ${pivot} at index ${i + 1}`, comparisons: comp, swaps: swaps
          });
          return i + 1;
      };
      const quickSort = (low: number, high: number) => {
          if (low < high) {
              const pi = partition(low, high);
              quickSort(low, pi - 1);
              quickSort(pi + 1, high);
          }
      };
      quickSort(0, a.length - 1);
      steps.push({
        array: [...a], comparing: [], swapping: [], sorted: Array.from({ length: a.length }, (_, k) => k),
        description: "Array is sorted!", comparisons: comp, swaps: swaps
      });
      return steps;
  };

  const generateMergeSort = (arr: number[]): SortStep[] => {
    const steps: SortStep[] = [];
    let a = [...arr];
    let comp = 0, swaps = 0;

    const merge = (start: number, mid: number, end: number) => {
        const leftArr = a.slice(start, mid + 1);
        const rightArr = a.slice(mid + 1, end + 1);
        let i = 0, j = 0, k = start;
        while (i < leftArr.length && j < rightArr.length) {
             comp++;
             steps.push({
                array: [...a], comparing: [start + i, mid + 1 + j], swapping: [], sorted: [], range: [start, end],
                description: `Comparing ${leftArr[i]} and ${rightArr[j]}`, comparisons: comp, swaps: swaps
            });
            if (leftArr[i] <= rightArr[j]) {
                a[k] = leftArr[i]; i++;
            } else {
                a[k] = rightArr[j]; j++;
            }
            swaps++; // Write operation
            steps.push({
                array: [...a], comparing: [], swapping: [k], sorted: [], range: [start, end],
                description: `Writing ${a[k]} to index ${k}`, comparisons: comp, swaps: swaps
            });
            k++;
        }
        while (i < leftArr.length) {
            a[k] = leftArr[i];
            swaps++;
            steps.push({
                array: [...a], comparing: [], swapping: [k], sorted: [], range: [start, end],
                description: `Copying remaining ${leftArr[i]} to ${k}`, comparisons: comp, swaps: swaps
            });
            i++; k++;
        }
        while (j < rightArr.length) {
            a[k] = rightArr[j];
            swaps++;
             steps.push({
                array: [...a], comparing: [], swapping: [k], sorted: [], range: [start, end],
                description: `Copying remaining ${rightArr[j]} to ${k}`, comparisons: comp, swaps: swaps
            });
            j++; k++;
        }
    };
    const mergeSort = (start: number, end: number) => {
        if (start < end) {
            const mid = Math.floor((start + end) / 2);
            mergeSort(start, mid);
            mergeSort(mid + 1, end);
            merge(start, mid, end);
        }
    };
    mergeSort(0, a.length - 1);
    steps.push({
        array: [...a], comparing: [], swapping: [], sorted: Array.from({ length: a.length }, (_, k) => k),
        description: "Array is sorted!", comparisons: comp, swaps: swaps
      });
    return steps;
  };

  // --- Logic ---
  const resetArray = useCallback((customData?: number[]) => {
    let newArray: number[];
    if (customData) {
        newArray = customData;
    } else {
        // Generate random array between 10 and 100
        newArray = Array.from({ length: 12 }, () => Math.floor(Math.random() * 90) + 10);
    }
    setArray(newArray);
    setSteps([]);
    setCurrentStep(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    resetArray();
    onExplain(algorithm);
  }, [algorithm, onExplain, resetArray]);

  const generateSteps = useCallback(() => {
    if (array.length === 0) return;
    let newSteps: SortStep[] = [];
    switch (algorithm) {
      case 'Bubble Sort': newSteps = generateBubbleSort(array); break;
      case 'Selection Sort': newSteps = generateSelectionSort(array); break;
      case 'Insertion Sort': newSteps = generateInsertionSort(array); break;
      case 'Quick Sort': newSteps = generateQuickSort(array); break;
      case 'Merge Sort': newSteps = generateMergeSort(array); break;
      default: break;
    }
    setSteps(newSteps);
  }, [array, algorithm]);

  useEffect(() => {
    if (steps.length === 0 && array.length > 0) {
      generateSteps();
    }
  }, [steps, array, generateSteps]);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev < steps.length - 1) return prev + 1;
          setIsPlaying(false);
          return prev;
        });
      }, 200 - speed); 
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, steps.length, speed]);

  const handleCustomInput = () => {
      try {
          if (!customInput.trim()) {
              setInputError("Input cannot be empty.");
              return;
          }
          const nums = customInput.split(',')
            .map(s => parseInt(s.trim()))
            .filter(n => !isNaN(n));
          
          if (nums.length < 2) {
              setInputError("Enter at least 2 numbers.");
              return;
          }
          if (nums.length > 30) {
              setInputError("Max 30 numbers allowed.");
              return;
          }
          setInputError("");
          resetArray(nums);
      } catch (e) {
          setInputError("Invalid format. Use: 10, 20, 30");
      }
  };

  const currentData = steps[currentStep] || { 
      array, comparing: [], swapping: [], sorted: [], description: "Ready to sort", pivot: -1, range: [], comparisons: 0, swaps: 0 
  };

  const maxVal = Math.max(...(steps.length > 0 ? steps.flatMap(s => s.array) : array), 100);

  return (
    <div className="flex flex-col h-full space-y-6">
      
      {/* Controls */}
      <div className="bg-white/80 backdrop-blur-sm p-5 rounded-3xl shadow-sm border border-gray-200 flex flex-col gap-5">
        
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
            <div className="relative w-full lg:w-64 group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Settings2 size={16} className="text-gray-400"/>
                </div>
                <select 
                    className="w-full appearance-none bg-surfaceVariant px-4 py-3 pl-10 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer text-onSurface transition-shadow"
                    value={algorithm}
                    onChange={(e) => { setAlgorithm(e.target.value); resetArray(); }}
                >
                    <option>Bubble Sort</option>
                    <option>Selection Sort</option>
                    <option>Insertion Sort</option>
                    <option>Quick Sort</option>
                    <option>Merge Sort</option>
                </select>
                <ChevronDown className="absolute right-4 top-3.5 text-gray-500 pointer-events-none group-hover:text-primary-600 transition-colors" size={16}/>
            </div>

            <div className="flex-grow w-full lg:w-auto flex gap-2">
                 <div className="flex-grow relative">
                    <input 
                        className="w-full bg-surfaceVariant px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500 transition-all placeholder:text-gray-400"
                        placeholder="Custom Data: e.g. 10, 50, 25, 5"
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                    />
                 </div>
                 <button onClick={handleCustomInput} className="bg-secondary-500 hover:bg-secondary-600 text-white px-6 py-2 rounded-xl font-bold text-sm transition-all shadow-lg shadow-secondary-500/20 whitespace-nowrap">
                    Set Data
                 </button>
            </div>
            
            <button 
                onClick={() => resetArray()}
                className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors text-gray-700 hover:rotate-180 duration-500"
                title="Reset (R)"
            >
                <RotateCcw size={20} />
            </button>
        </div>
        {inputError && <p className="text-accent-500 text-xs ml-1 font-bold animate-pulse">{inputError}</p>}

        <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-1">
             <div className="flex items-center gap-3 w-full max-w-[150px] sm:max-w-xs">
                 <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Speed</span>
                 <input 
                    type="range" min="1" max="190" value={speed} 
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                 />
             </div>

             <div className="flex items-center gap-4">
                 <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm text-white shadow-lg transition-all hover:shadow-xl active:scale-95 ${
                        isPlaying ? 'bg-accent-500 hover:bg-accent-600 shadow-accent-500/30' : 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/30'
                    }`}
                 >
                    {isPlaying ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Play</>}
                 </button>
             </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                      <BarChart2 size={20}/>
                  </div>
                  <div>
                      <p className="text-xs text-gray-500 font-bold uppercase">Comparisons</p>
                      <p className="text-xl font-bold text-gray-800">{currentData.comparisons}</p>
                  </div>
              </div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                   <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                      <ArrowRightLeft size={20}/>
                  </div>
                   <div>
                      <p className="text-xs text-gray-500 font-bold uppercase">Swaps / Writes</p>
                      <p className="text-xl font-bold text-gray-800">{currentData.swaps}</p>
                  </div>
              </div>
          </div>
      </div>

      {/* Visualization Stage */}
      <div className="flex-grow bg-white border border-gray-200 rounded-3xl p-4 sm:p-8 relative overflow-hidden flex items-end justify-center gap-1 sm:gap-3 shadow-[inset_0_2px_8px_rgba(0,0,0,0.02)] min-h-[400px]">
        {currentData.array.map((val, idx) => {
          let colorClass = "bg-primary-200"; 
          let heightPercent = (val / maxVal) * 100;
          
          // Visual Logic
          if (currentData.sorted.includes(idx)) colorClass = "bg-secondary-500 shadow-[0_0_15px_rgba(20,184,166,0.4)]"; 
          else if (currentData.swapping.includes(idx)) colorClass = "bg-accent-500 translate-y-[-10px] shadow-lg z-10";
          else if (currentData.comparing.includes(idx)) colorClass = "bg-yellow-400";
          else if (idx === currentData.pivot) colorClass = "bg-purple-500 ring-4 ring-purple-200";
          else if (currentData.range && idx >= currentData.range[0] && idx <= currentData.range[1]) colorClass = "bg-primary-100";

          return (
            <div
              key={idx}
              className={`relative flex flex-col justify-end group w-full max-w-[50px] min-w-[6px] transition-all duration-200 ease-out`}
              style={{ height: `${Math.max(heightPercent, 5)}%` }}
            >
              <div className={`w-full h-full rounded-t-lg sm:rounded-t-xl ${colorClass} transition-all duration-150`} />
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] sm:text-xs font-bold text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-white px-2 py-1 rounded shadow-sm z-20 pointer-events-none">
                {val}
              </span>
              {/* Value inside bar for larger screens/fewer items */}
              {currentData.array.length < 20 && (
                  <span className="hidden sm:block absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-bold text-black/30 pointer-events-none">
                      {val}
                  </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Status Bar */}
      <div className="bg-gradient-to-r from-primary-50 to-white text-primary-900 p-5 rounded-2xl text-center font-medium border border-primary-100 shadow-sm min-h-[70px] flex items-center justify-center">
        <span className="animate-in fade-in duration-300 text-lg">{currentData.description}</span>
      </div>
    </div>
  );
};

export default SortingVisualizer;
