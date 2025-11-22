
export enum AlgorithmType {
  SORTING = 'SORTING',
  BST = 'BST',
  LINKED_LIST = 'LINKED_LIST',
  PATHFINDING = 'PATHFINDING',
  HOME = 'HOME'
}

export type SupportedLanguage = 'typescript' | 'javascript' | 'python' | 'java' | 'cpp' | 'c';

export interface CodeSnippet {
  language: SupportedLanguage;
  code: string;
}

export interface AlgorithmContent {
  title: string;
  summary: string;
  timeComplexity: string;
  spaceComplexity: string;
  implementations: Record<SupportedLanguage, string>;
}

export interface SortStep {
  array: number[];
  comparing: number[]; 
  swapping: number[];
  sorted: number[];
  description: string;
  pivot?: number;
  range?: [number, number];
  comparisons: number;
  swaps: number;
}

export interface TreeNode {
  value: number;
  left: TreeNode | null;
  right: TreeNode | null;
  id: string;
  x?: number;
  y?: number;
}

export interface LinkedListNode {
  value: number;
  id: string;
  next: LinkedListNode | null;
  highlight?: boolean;
}
