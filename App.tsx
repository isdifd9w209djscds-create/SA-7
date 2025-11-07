



import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { EditorsSection } from './components/EditorsSection';
import { PreviewSection } from './components/PreviewSection';
import { Footer } from './components/Footer';
import { LanguageModal } from './components/LanguageModal';
import { SettingsModal } from './components/SettingsModal';
import { ConfirmationModal } from './components/ConfirmationModal';
import { GitCommitModal } from './components/GitCommitModal';
import { ActivityBar } from './components/ActivityBar';
import { Sidebar } from './components/Sidebar';
import { BuildModal } from './components/DeployModal';
import { useAppHandlers } from './hooks';
import type { Editor, ConsoleLog, AppSettings, ConfirmationState, AiMessage, GitState, FileTreeNode, SearchResult, ServerState } from './types';
import { GoogleGenAI } from "@google/genai";

declare const loadPyodide: (config: { indexURL: string }) => Promise<any>;

const SETTINGS_KEY = 'sa7-settings';

const App: React.FC = () => {
    const [editors, setEditors] = useState<Editor[]>([]);
    const [activeEditorId, setActiveEditorId] = useState<string | null>(null);
    
    const [isLangModalOpen, setIsLangModalOpen] = useState(false);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [previewContent, setPreviewContent] = useState('');
    const [consoleLogs, setConsoleLogs] = useState<ConsoleLog[]>([]);
    const [layout, setLayout] = useState<'vertical' | 'horizontal'>('vertical');
    const [viewMode, setViewMode] = useState<'split' | 'preview'>('split');
    
    const [pyodide, setPyodide] = useState<any | null>(null);
    const [isPyodideLoading, setIsPyodideLoading] = useState(true);

    const [settings, setSettings] = useState<AppSettings>(() => {
        try {
            const savedSettings = localStorage.getItem(SETTINGS_KEY);
            const parsed = savedSettings ? JSON.parse(savedSettings) : {};
            return { theme: parsed.theme || 'light', fontSize: parsed.fontSize || 12 };
        } catch {
            return { theme: 'light', fontSize: 12 };
        }
    });

    const [confirmation, setConfirmation] = useState<ConfirmationState>({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => {},
    });

    const [aiClient, setAiClient] = useState<GoogleGenAI | null>(null);
    const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const runTimeoutRef = useRef<number | null>(null);
    const importProjectInputRef = useRef<HTMLInputElement>(null);
    
    const [isSidebarVisible, setIsSidebarVisible] = useState(true);
    const [activeSidebarView, setActiveSidebarView] = useState<'explorer' | 'search'>('explorer');
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [scrollToLine, setScrollToLine] = useState<{ editorId: string; line: number; trigger: number } | null>(null);

    const [activePreviewTab, setActivePreviewTab] = useState<'web' | 'console' | 'terminal' | 'ai'>('web');

    const [buildModalState, setBuildModalState] = useState<{
        isOpen: boolean;
        log: string[];
        status: 'idle' | 'building' | 'success' | 'error';
    }>({ isOpen: false, log: [], status: 'idle' });

     const askForConfirmation = (title: string, message: string, onConfirm: () => void) => {
        setConfirmation({ isOpen: true, title, message, onConfirm });
    };

    const {
        gitState,
        isCommitModalOpen,
        setIsCommitModalOpen,
        handleGitInit,
        handleGitCommit,
        projectName,
        setProjectName,
        projectPath,
        fileTree,
        projectHistory,
        serverState,
        handleStartServer,
        handleStopServer,
        handleRunPythonServer,
        terminalCommand,
        handleNewProject,
        handleOpenFile,
        handleOpenFolder,
        handleOpenRecentProject,
        handleFileSelect,
        handleSaveFile,
        handleExportZip,
        handleProjectImport,
        handleBuildApk,
        handleSaveApk,
        handleSearchInProject,
        handleReplaceAllInProject,
        handleCodeChange,
        handleRun,
        handleAiQuery,
        handleClearConsole,
        handleAddLanguage,
        handleRemoveEditor
    } = useAppHandlers({
        editors, activeEditorId, pyodide, aiClient, searchResults,
        setEditors, setActiveEditorId, setConsoleLogs, setPreviewContent,
        setAiMessages, setIsAiLoading, setActiveSidebarView, setSearchResults,
        setIsSearching, setScrollToLine, setBuildModalState, askForConfirmation,
        setActivePreviewTab
    });

    useEffect(() => {
        const initializeAi = () => {
            try {
                const apiKey = process.env.API_KEY;
                if (apiKey) {
                    const ai = new GoogleGenAI({ apiKey });
                    setAiClient(ai);
                    setAiMessages([{ role: 'model', content: 'أهلاً بك! أنا مساعدك الذكي. كيف يمكنني مساعدتك في البرمجة اليوم؟' }]);
                } else {
                    setAiClient(null);
                    setAiMessages([{ role: 'system', content: 'المساعد الذكي معطل. لم يتم العثور على مفتاح API.' }]);
                }
            } catch (error: any) {
                console.error("Failed to initialize GoogleGenAI client:", error);
                setAiClient(null);
                setAiMessages([{ role: 'system', content: `حدث خطأ أثناء تهيئة المساعد الذكي: ${error.message}` }]);
            }
        };
        initializeAi();
    }, []);


    useEffect(() => {
        const initPyodide = async () => {
            try {
                const pyodideInstance = await loadPyodide({
                    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.1/full/",
                });
                setPyodide(pyodideInstance);
            } catch (error) {
                console.error("Failed to load Pyodide:", error);
                const errorLog: ConsoleLog = {
                    level: 'error',
                    message: `Failed to load Python interpreter: ${error}`,
                    timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                };
                setConsoleLogs(prev => [...prev, errorLog]);
            } finally {
                setIsPyodideLoading(false);
            }
        };
        initPyodide();
    }, []);

    const handleConfirm = () => {
        confirmation.onConfirm();
        setConfirmation({ isOpen: false, title: '', message: '', onConfirm: () => {} });
    };

    const handleCancel = () => {
        setConfirmation({ isOpen: false, title: '', message: '', onConfirm: () => {} });
    };

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            const { type, level, message } = event.data;
            if (type === 'console') {
                if (level === 'clear') {
                    setConsoleLogs([]); return;
                }
                const formattedMessage = message.map((arg: any) => typeof arg === 'object' && arg !== null ? JSON.stringify(arg, null, 2) : String(arg)).join(' ');
                const newLog: ConsoleLog = { level, message: formattedMessage, timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) };
                setConsoleLogs(prevLogs => [...prevLogs, newLog]);
            }
        };
        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);
    
    useEffect(() => {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    }, [settings]);

    useEffect(() => {
        if (runTimeoutRef.current) clearTimeout(runTimeoutRef.current);
        runTimeoutRef.current = window.setTimeout(() => handleRun(), 500);
        return () => { if (runTimeoutRef.current) clearTimeout(runTimeoutRef.current); };
    }, [editors, handleRun]);
    
    const handleLayoutToggle = useCallback(() => setLayout(prev => (prev === 'vertical' ? 'horizontal' : 'vertical')), []);
    const handleToggleViewMode = useCallback(() => setViewMode(prev => (prev === 'split' ? 'preview' : 'split')), []);
    const handleSettings = useCallback(() => setIsSettingsModalOpen(true), []);
    
    const handleSidebarViewChange = (view: 'explorer' | 'search') => {
        if (activeSidebarView === view) {
            setIsSidebarVisible(!isSidebarVisible);
        } else {
            setIsSidebarVisible(true);
            setActiveSidebarView(view);
        }
    };

    const handleTriggerImport = () => {
        importProjectInputRef.current?.click();
    };

    const onFileImportChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            handleProjectImport(file);
        }
        event.target.value = '';
    };

    const isSplitView = viewMode === 'split';

    return (
        <div className="flex flex-col h-screen bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200" onFocus={(e) => {
            const editorCard = (e.target as HTMLElement).closest('[data-editor-id]');
            if(editorCard) setActiveEditorId(editorCard.getAttribute('data-editor-id'));
        }}>
            {isSplitView && (
                <Header
                    projectName={projectName}
                    onProjectNameChange={setProjectName}
                    onRun={handleRun}
                    isPyodideLoading={isPyodideLoading}
                    gitState={gitState}
                    onGitInit={handleGitInit}
                    onGitCommit={() => setIsCommitModalOpen(true)}
                    onNewProject={handleNewProject}
                    onOpenFile={handleOpenFile}
                    onOpenFolder={handleOpenFolder}
                    onOpenRecentProject={handleOpenRecentProject}
                    projectHistory={projectHistory}
                    onSaveFile={handleSaveFile}
                    onExportZip={handleExportZip}
                    onImportProject={handleTriggerImport}
                    onBuildApk={handleBuildApk}
                    projectPath={projectPath}
                    serverState={serverState}
                    onStartServer={handleStartServer}
                    onStopServer={handleStopServer}
                    onRunPythonServer={handleRunPythonServer}
                />
            )}
            <main className="flex-1 flex flex-row overflow-hidden">
                <ActivityBar activeView={activeSidebarView} onViewChange={handleSidebarViewChange} />
                 {isSidebarVisible && isSplitView && (
                    <Sidebar
                        activeView={activeSidebarView}
                        fileTree={fileTree}
                        projectPath={projectPath}
                        onFileSelect={handleFileSelect}
                        onOpenFolder={handleOpenFolder}
                        searchResults={searchResults}
                        onSearch={handleSearchInProject}
                        onReplaceAll={handleReplaceAllInProject}
                        isSearching={isSearching}
                    />
                 )}
                <div className={`flex-1 flex overflow-hidden ${!isSplitView ? 'p-0' : 'p-2 gap-2'} ${layout === 'vertical' ? 'flex-col' : 'flex-row'}`}>
                    {isSplitView && (
                        <EditorsSection
                            editors={editors}
                            activeEditorId={activeEditorId}
                            onCodeChange={handleCodeChange}
                            onAddLanguageClick={() => setIsLangModalOpen(true)}
                            onRemoveEditor={handleRemoveEditor}
                            layout={layout}
                            onLayoutToggle={handleLayoutToggle}
                            onSettingsClick={handleSettings}
                            fontSize={settings.fontSize}
                            onToggleSidebar={() => setIsSidebarVisible(prev => !prev)}
                            isSidebarVisible={isSidebarVisible}
                            scrollToLine={scrollToLine}
                        />
                    )}
                    <PreviewSection
                        srcDoc={previewContent}
                        consoleLogs={consoleLogs}
                        onClearConsole={handleClearConsole}
                        onRefresh={handleRun}
                        onToggleViewMode={handleToggleViewMode}
                        viewMode={viewMode}
                        aiMessages={aiMessages}
                        isAiLoading={isAiLoading}
                        onAiQuery={handleAiQuery}
                        editors={editors}
                        isAiEnabled={!!aiClient}
                        projectPath={projectPath}
                        settings={settings}
                        activeTab={activePreviewTab}
                        onTabChange={setActivePreviewTab}
                        terminalCommand={terminalCommand}
                        serverState={serverState}
                    />
                </div>
            </main>
            {isSplitView && <Footer projectPath={projectPath} gitState={gitState} serverState={serverState} />}

            {isSplitView && (
                <>
                    <LanguageModal isOpen={isLangModalOpen} onClose={() => setIsLangModalOpen(false)} onAddLanguage={handleAddLanguage} />
                    <SettingsModal isOpen={isSettingsModalOpen} onClose={() => setIsSettingsModalOpen(false)} settings={settings} onSettingsChange={setSettings} editors={editors} onRemoveEditor={handleRemoveEditor} />
                    <ConfirmationModal isOpen={confirmation.isOpen} onClose={handleCancel} onConfirm={handleConfirm} title={confirmation.title} message={confirmation.message} />
                    <GitCommitModal isOpen={isCommitModalOpen} onClose={() => setIsCommitModalOpen(false)} onConfirm={handleGitCommit} />
                    <BuildModal
                        state={buildModalState}
                        onClose={() => setBuildModalState({ isOpen: false, log: [], status: 'idle' })}
                        onSave={handleSaveApk}
                    />
                </>
            )}
            <input
                type="file"
                ref={importProjectInputRef}
                onChange={onFileImportChange}
                accept=".zip,application/zip,application/x-zip-compressed"
                className="hidden"
            />
        </div>
    );
};

export default App;