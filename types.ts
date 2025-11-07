import type React from 'react';

export interface Editor {
  id: string;
  langId: string;
  language: string;
  icon: string;
  code: string;
  filePath: string | null;
}

export interface LanguageOption {
  id: string;
  language: string;
  icon: string;
  description: string;
}

export interface ConsoleLog {
  level: 'log' | 'error' | 'warn' | 'info';
  message: string;
  timestamp: string;
}

export interface AiMessage {
    role: 'user' | 'model' | 'system';
    content: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  fontSize: number;
}

export interface ConfirmationState {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
}

export interface GitCommit {
    hash: string;
    message: string;
    timestamp: string;
    codeSnapshot: Editor[];
}

export interface GitState {
    isInitialized: boolean;
    currentBranch: string;
    commits: GitCommit[];
    remoteUrl: string | null;
}

export interface ProjectHistoryEntry {
  name: string;
  path: string;
}

export interface ServerState {
  isRunning: boolean;
  url: string | null;
  error: string | null;
}

// --- Electron specific types ---

export interface FileTreeNode {
    path: string;
    name: string;
    type: 'file' | 'directory';
    children?: FileTreeNode[];
}

export interface SearchResultMatch {
    filePath: string;
    lineNumber: number;
    lineContent: string;
}

export interface SearchResult {
    filePath: string;
    fileName: string;
    matches: SearchResultMatch[];
}

export interface ElectronAPI {
  openFile: () => Promise<{ filePath: string; content: string } | null>;
  saveFile: (args: { filePath: string | null; content: string }) => Promise<string | null>;
  saveFileAs: (args: { content: string, defaultPath: string }) => Promise<string | null>;
  openFolder: () => Promise<{ path: string, tree: FileTreeNode[] } | null>;
  readDirectory: (dirPath: string) => Promise<{ path: string, tree: FileTreeNode[] } | null>;
  readFile: (filePath: string) => Promise<string | null>;
  searchInProject: (args: { projectPath: string, query: string }) => Promise<SearchResult[]>;
  replaceAllInProject: (args: { projectPath: string, query: string, replacement: string }) => Promise<{ success: boolean, error?: string }>;
  
  // Server methods
  server: {
    start: (projectPath: string) => Promise<{ url: string } | { error: string }>;
    stop: () => Promise<{ success: boolean, error?: string }>;
  };

  // Terminal methods
  terminal: {
    spawn: (options: { cwd: string | null }) => Promise<number>; // Returns PID
    write: (pid: number, data: string) => void;
    resize: (pid: number, size: { cols: number, rows: number }) => void;
    onData: (pid: number, callback: (data: string) => void) => () => void; // Returns a cleanup function
    kill: (pid: number) => void;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}