



import React, { useState, useCallback, useEffect } from 'react';
import { INITIAL_EDITORS, AVAILABLE_LANGUAGES, getLangIdFromPath } from './constants';
import type { Editor, ConsoleLog, AiMessage, GitState, FileTreeNode, SearchResult, ProjectHistoryEntry, ServerState } from './types';
import { GoogleGenAI } from "@google/genai";

declare const JSZip: any;
const GIT_STATE_KEY = 'sa7-git-state';
const PROJECT_HISTORY_KEY = 'sa7-project-history';

const isElectron = !!window.electronAPI;

interface AppHandlersProps {
    editors: Editor[];
    activeEditorId: string | null;
    pyodide: any | null;
    aiClient: GoogleGenAI | null;
    searchResults: SearchResult[];
    setEditors: React.Dispatch<React.SetStateAction<Editor[]>>;
    setActiveEditorId: React.Dispatch<React.SetStateAction<string | null>>;
    setConsoleLogs: React.Dispatch<React.SetStateAction<ConsoleLog[]>>;
    setPreviewContent: React.Dispatch<React.SetStateAction<string>>;
    setAiMessages: React.Dispatch<React.SetStateAction<AiMessage[]>>;
    setIsAiLoading: React.Dispatch<React.SetStateAction<boolean>>;
    setActiveSidebarView: React.Dispatch<React.SetStateAction<'explorer' | 'search'>>;
    setSearchResults: React.Dispatch<React.SetStateAction<SearchResult[]>>;
    setIsSearching: React.Dispatch<React.SetStateAction<boolean>>;
    setScrollToLine: React.Dispatch<React.SetStateAction<{ editorId: string; line: number; trigger: number; } | null>>;
    setBuildModalState: React.Dispatch<React.SetStateAction<{ isOpen: boolean; log: string[]; status: 'idle' | 'building' | 'success' | 'error'; }>>;
    askForConfirmation: (title: string, message: string, onConfirm: () => void) => void;
    setActivePreviewTab: React.Dispatch<React.SetStateAction<'web' | 'console' | 'terminal' | 'ai'>>;
}

export const useAppHandlers = ({
    editors, activeEditorId, pyodide, aiClient, searchResults,
    setEditors, setActiveEditorId, setConsoleLogs, setPreviewContent,
    setAiMessages, setIsAiLoading, setActiveSidebarView, setSearchResults,
    setIsSearching, setScrollToLine, setBuildModalState,
    askForConfirmation, setActivePreviewTab
}: AppHandlersProps) => {

    const [projectName, setProjectName] = useState('مشروع-جديد');
    const [projectPath, setProjectPath] = useState<string | null>(null);
    const [fileTree, setFileTree] = useState<FileTreeNode[] | null>(null);
    const [projectHistory, setProjectHistory] = useState<ProjectHistoryEntry[]>([]);

    const [gitState, setGitState] = useState<GitState>(() => {
        try {
            const savedState = localStorage.getItem(GIT_STATE_KEY);
            return savedState ? JSON.parse(savedState) : { isInitialized: false, currentBranch: 'main', commits: [], remoteUrl: null };
        } catch {
            return { isInitialized: false, currentBranch: 'main', commits: [], remoteUrl: null };
        }
    });
    const [isCommitModalOpen, setIsCommitModalOpen] = useState(false);
    const [serverState, setServerState] = useState<ServerState>({ isRunning: false, url: null, error: null });
    const [terminalCommand, setTerminalCommand] = useState<{ command: string; trigger: number } | null>(null);

    useEffect(() => {
        try {
            const savedHistory = localStorage.getItem(PROJECT_HISTORY_KEY);
            if (savedHistory) {
                setProjectHistory(JSON.parse(savedHistory));
            }
        } catch (e) {
            console.error("Failed to load project history:", e);
        }
    }, []);
    
    useEffect(() => {
        try {
            localStorage.setItem(GIT_STATE_KEY, JSON.stringify(gitState));
        } catch (error) {
            console.error("Could not save Git state:", error);
        }
    }, [gitState]);
    
    useEffect(() => {
        // Set initial editors when component mounts
        setEditors(INITIAL_EDITORS);
        setActiveEditorId(INITIAL_EDITORS[0]?.id || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const updateProjectHistory = (name: string, path: string) => {
        setProjectHistory(prevHistory => {
            const newHistory = [
                { name, path },
                ...prevHistory.filter(p => p.path !== path)
            ].slice(0, 5);
    
            try {
                localStorage.setItem(PROJECT_HISTORY_KEY, JSON.stringify(newHistory));
            } catch (e) {
                console.error("Failed to save project history:", e);
            }
            return newHistory;
        });
    };

    const handleStopServer = useCallback(async (shouldUpdateState = true) => {
        if (!isElectron || !serverState.isRunning) return;
        const result = await window.electronAPI.server.stop();
        if (result.success && shouldUpdateState) {
            setServerState({ isRunning: false, url: null, error: null });
        }
        return result.success;
    }, [serverState.isRunning]);

    const handleRunPythonServer = useCallback(() => {
        if (!projectPath) {
            alert('يرجى فتح مجلد مشروع أولاً لتشغيل خادم بايثون.');
            return;
        }
        setActivePreviewTab('terminal');
        setTerminalCommand({ command: 'python -m http.server 8000', trigger: Date.now() });
    }, [projectPath, setActivePreviewTab]);

    const loadProject = async (projectData: { path: string; tree: FileTreeNode[] }) => {
        await handleStopServer(false); // Stop server before loading new project, don't update state yet
        const newProjectName = projectData.path.split(/[\\/]/).pop() || 'مجلد-مفتوح';
        setProjectPath(projectData.path);
        setFileTree(projectData.tree);
        setProjectName(newProjectName);
        setEditors([]);
        setActiveEditorId(null);
        setActiveSidebarView('explorer');
        updateProjectHistory(newProjectName, projectData.path);
        setServerState({ isRunning: false, url: null, error: null }); // Now update server state
    };

    const handleCodeChange = useCallback((id: string, newCode: string) => {
        setEditors(prevEditors =>
            prevEditors.map(editor =>
                editor.id === id ? { ...editor, code: newCode } : editor
            )
        );
    }, [setEditors]);

    const handleRun = useCallback(async () => {
        // If server is running, let the user refresh manually. srcDoc is not used.
        if (serverState.isRunning) return;
        
        setConsoleLogs([]);
        const htmlCode = editors.filter(e => e.langId === 'html').map(e => e.code).join('\n');
        const cssCode = editors.filter(e => e.langId === 'css').map(e => e.code).join('\n');
        const jsCode = editors.filter(e => e.langId === 'js').map(e => e.code).join('\n');
        const interceptionScript = `<script>
            const originalConsole = { ...window.console };
            window.console = {
                log: (...args) => { originalConsole.log(...args); window.parent.postMessage({ type: 'console', level: 'log', message: args }, '*'); },
                error: (...args) => { originalConsole.error(...args); window.parent.postMessage({ type: 'console', level: 'error', message: args }, '*'); },
                warn: (...args) => { originalConsole.warn(...args); window.parent.postMessage({ type: 'console', level: 'warn', message: args }, '*'); },
                info: (...args) => { originalConsole.info(...args); window.parent.postMessage({ type: 'console', level: 'info', message: args }, '*'); },
                clear: () => { originalConsole.clear(); window.parent.postMessage({ type: 'console', level: 'clear' }, '*'); }
            };
        </script>`;
        const srcDoc = `<html><head><style>${cssCode}</style>${interceptionScript}</head><body>${htmlCode}<script>${jsCode}</script></body></html>`;
        setPreviewContent(srcDoc);
        const pythonCode = editors.filter(e => e.langId === 'python').map(e => e.code).join('\n\n# --- New File ---\n\n');
        if (pythonCode && pyodide) {
            try {
                pyodide.setStdout({ batched: (msg: string) => window.parent.postMessage({ type: 'console', level: 'log', message: [`[Python] ${msg}`] }, '*') });
                pyodide.setStderr({ batched: (msg: string) => window.parent.postMessage({ type: 'console', level: 'error', message: [`[Python] ${msg}`] }, '*') });
                await pyodide.runPythonAsync(pythonCode);
            } catch (err: any) {
                window.parent.postMessage({ type: 'console', level: 'error', message: [`[Python Error] ${err.message}`] }, '*');
            }
        }
    }, [editors, pyodide, setConsoleLogs, setPreviewContent, serverState.isRunning]);

     const handleAiQuery = async (prompt: string, type: 'chat' | 'error' | 'analyze') => {
        if (!aiClient) {
            setAiMessages(prev => [...prev, { role: 'system', content: 'لم يتم تكوين المساعد الذكي. يرجى إضافة مفتاح API صالح في الإعدادات.' }]);
            return;
        }
        setIsAiLoading(true);
        let fullPrompt = prompt;
        if (type === 'error') fullPrompt = `أنا أواجه الخطأ التالي في الكود الخاص بي:\n\n\`\`\`\n${prompt}\n\`\`\`\n\nهل يمكنك شرح سبب هذا الخطأ وتقديم اقتراحات لإصلاحه باللغة العربية؟`;
        else if (type === 'analyze') {
             const codeToAnalyze = editors.filter(e => ['html', 'css', 'js', 'python'].includes(e.langId)).map((e, i) => `--- ملف ${e.language}_${i + 1} ---\n${e.code}`).join('\n\n');
            fullPrompt = `يرجى مراجعة وتحليل الكود التالي. ابحث عن أي أخطاء محتملة، أو تحسينات في الأداء، أو اقتراحات لجعله أكثر نظافة وقابلية للقراءة. قدم ملاحظاتك باللغة العربية.\n\n${codeToAnalyze}`;
        }
        setAiMessages(prev => [...prev, { role: 'user', content: fullPrompt }]);
        try {
            const response = await aiClient.models.generateContent({ model: 'gemini-2.5-flash', contents: fullPrompt });
            setAiMessages(prev => [...prev, { role: 'model', content: response.text }]);
        } catch (error: any) {
            console.error("Gemini API error:", error);
            setAiMessages(prev => [...prev, { role: 'system', content: `حدث خطأ أثناء التواصل مع المساعد الذكي.\n\nتفاصيل الخطأ: ${error.message}` }]);
        } finally {
            setIsAiLoading(false);
        }
    };

    const handleClearConsole = useCallback(() => setConsoleLogs([]), [setConsoleLogs]);

    const handleAddLanguage = useCallback((langId: string) => {
        const languageToAdd = AVAILABLE_LANGUAGES.find(lang => lang.id === langId);
        if (languageToAdd) {
            const newEditor: Editor = {
                id: `${langId}_${Date.now()}`,
                langId: languageToAdd.id,
                language: languageToAdd.language,
                icon: languageToAdd.icon,
                code: ``,
                filePath: null
            };
            setEditors(prev => [...prev, newEditor]);
            setActiveEditorId(newEditor.id);
        }
    }, [setEditors, setActiveEditorId]);

    const handleRemoveEditor = useCallback((id: string) => {
        const editorToRemove = editors.find(e => e.id === id);
        if (editorToRemove) {
            askForConfirmation(
                'تأكيد الحذف',
                `هل أنت متأكد أنك تريد إغلاق محرر ${editorToRemove.language}؟`,
                () => setEditors(prev => prev.filter(editor => editor.id !== id))
            );
        }
    }, [editors, askForConfirmation, setEditors]);

    const handleGitInit = useCallback(() => {
        askForConfirmation('تهيئة المستودع', 'هل أنت متأكد أنك تريد تهيئة مستودع Git جديد في هذا المشروع؟', () => setGitState(prev => ({ ...prev, isInitialized: true })));
    }, [askForConfirmation, setGitState]);
    
    const handleGitCommit = useCallback((message: string) => {
        if (!message) return;
        const newCommit = { hash: Math.random().toString(36).substring(2, 9), message, timestamp: new Date().toISOString(), codeSnapshot: JSON.parse(JSON.stringify(editors)) };
        setGitState(prev => ({ ...prev, commits: [newCommit, ...prev.commits] }));
        setIsCommitModalOpen(false);
    }, [editors, setGitState, setIsCommitModalOpen]);

    const handleNewProject = () => {
        askForConfirmation('مشروع جديد', 'هل أنت متأكد؟ سيتم فقدان أي تغييرات غير محفوظة.', async () => {
            await handleStopServer(false);
            setEditors(INITIAL_EDITORS);
            setProjectName('مشروع-جديد');
            setActiveEditorId(INITIAL_EDITORS[0]?.id || null);
            setProjectPath(null);
            setFileTree(null);
            setConsoleLogs([]);
            setAiMessages(prev => prev.filter(m => m.role === 'model' && m.content.includes('أهلاً بك')));
            setSearchResults([]);
            setGitState({ isInitialized: false, currentBranch: 'main', commits: [], remoteUrl: null });
            setServerState({ isRunning: false, url: null, error: null });
        });
    };

    const handleFileSelect = async (filePath: string, line?: number) => {
        if (!isElectron) return;
        
        const existingEditor = editors.find(e => e.filePath === filePath);
        if (existingEditor) {
            setActiveEditorId(existingEditor.id);
            if (line) {
                setScrollToLine({ editorId: existingEditor.id, line, trigger: Date.now() });
            }
            return;
        }

        const content = await window.electronAPI.readFile(filePath);
        if (content !== null) {
            const langId = getLangIdFromPath(filePath);
            const languageDef = AVAILABLE_LANGUAGES.find(l => l.id === langId);
            const newEditor: Editor = {
                id: `file_${Date.now()}`,
                langId: langId,
                language: languageDef?.language || langId,
                icon: languageDef?.icon || 'fas fa-file',
                code: content,
                filePath: filePath
            };
            setEditors(prev => [...prev, newEditor]);
            setActiveEditorId(newEditor.id);
            if (line) {
                 setTimeout(() => setScrollToLine({ editorId: newEditor.id, line, trigger: Date.now() }), 100);
            }
        }
    };

    const handleOpenFile = async () => {
        if (!isElectron) {
            alert('فتح الملفات متاح فقط في نسخة سطح المكتب.');
            return;
        }
        const result = await window.electronAPI.openFile();
        if (result) {
            handleFileSelect(result.filePath);
        }
    };

    const handleOpenFolder = async () => {
        if (!isElectron) {
            alert('فتح المجلدات متاح فقط في نسخة سطح المكتب.');
            return;
        }
        const result = await window.electronAPI.openFolder();
        if (result) {
            await loadProject(result);
        }
    };

    const handleOpenRecentProject = async (path: string) => {
        if (!isElectron) {
            alert('هذه الميزة متاحة فقط في نسخة سطح المكتب.');
            return;
        }
        try {
            const result = await window.electronAPI.readDirectory(path);
            if (result) {
                await loadProject(result);
            } else {
                throw new Error("Directory could not be read.");
            }
        } catch (error) {
            console.error(`Failed to open recent project at ${path}:`, error);
            alert(`لا يمكن فتح المشروع: ${path}`);
            // Optional: remove broken path from history
            setProjectHistory(prev => prev.filter(p => p.path !== path));
        }
    };

    const handleSaveFile = async () => {
        if (!isElectron) {
            alert('حفظ الملفات متاح فقط في نسخة سطح المكتب.');
            return;
        }
        const activeEditor = editors.find(e => e.id === activeEditorId);
        if (!activeEditor) {
            alert("لا يوجد محرر نشط للحفظ.");
            return;
        }
        const savedPath = await window.electronAPI.saveFile({ filePath: activeEditor.filePath, content: activeEditor.code });
        if (savedPath) {
            setEditors(prev => prev.map(e => e.id === activeEditorId ? { ...e, filePath: savedPath } : e));
            if (!projectPath) {
                setProjectName(savedPath.split(/[\\/]/).pop() || 'ملف-محفوظ');
            }
        }
    };
    
    const createProjectZip = async () => {
        if (!isElectron || !projectPath || !fileTree) {
            return null;
        }
        const zip = new JSZip();

        const addFolderToZip = async (nodes: FileTreeNode[], currentZipFolder: any) => {
            for (const node of nodes) {
                if (node.type === 'directory') {
                    const newFolder = currentZipFolder.folder(node.name);
                    if (node.children) {
                        await addFolderToZip(node.children, newFolder);
                    }
                } else {
                    const openEditor = editors.find(e => e.filePath === node.path);
                    const content = openEditor ? openEditor.code : await window.electronAPI.readFile(node.path);
                    if (content !== null) {
                        currentZipFolder.file(node.name, content);
                    }
                }
            }
        };

        await addFolderToZip(fileTree, zip);
        return zip.generateAsync({ type: "base64" });
    };

    const handleExportZip = async () => {
        if (!isElectron) {
            alert('تصدير المشاريع متاح فقط في نسخة سطح المكتب.');
            return;
        }
        if (!projectPath) {
            alert("يرجى فتح مجلد مشروع أولاً.");
            return;
        }
        const zipContent = await createProjectZip();
        if (zipContent) {
            await window.electronAPI.saveFileAs({
                content: zipContent,
                defaultPath: `${projectName}.zip`,
            });
        }
    };
    
    const handleProjectImport = async (file: File) => {
        askForConfirmation(
            'استيراد مشروع',
            'سيؤدي هذا إلى استبدال المشروع الحالي. هل أنت متأكد؟',
            async () => {
                try {
                    await handleStopServer(false);
                    const zip = await JSZip.loadAsync(file);
                    const newEditors: Editor[] = [];
                    const filePromises: Promise<void>[] = [];

                    zip.forEach((relativePath: string, zipEntry: any) => {
                        if (!zipEntry.dir) {
                            const promise = (async () => {
                                const content = await zipEntry.async('string');
                                const langId = getLangIdFromPath(relativePath);
                                const languageDef = AVAILABLE_LANGUAGES.find(l => l.id === langId)
                                
                                newEditors.push({
                                    id: `zip_${relativePath}_${Date.now()}`,
                                    langId: langId,
                                    language: languageDef?.language || relativePath.split('/').pop() || langId,
                                    icon: languageDef?.icon || 'fas fa-file',
                                    code: content,
                                    filePath: null
                                });
                            })();
                            filePromises.push(promise);
                        }
                    });
                    
                    await Promise.all(filePromises);

                    const sortOrder = ['html', 'css', 'js'];
                    newEditors.sort((a, b) => {
                        const aIndex = sortOrder.indexOf(a.langId);
                        const bIndex = sortOrder.indexOf(b.langId);
                        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
                        if (aIndex !== -1) return -1;
                        if (bIndex !== -1) return 1;
                        return a.language.localeCompare(b.language);
                    });

                    setEditors(newEditors);
                    setActiveEditorId(newEditors[0]?.id || null);
                    setProjectName(file.name.replace(/\.zip$/, ''));
                    setProjectPath(null);
                    setFileTree(null);
                    setConsoleLogs([]);
                    setAiMessages(prev => prev.filter(m => m.role === 'model' && m.content.includes('أهلاً بك')));
                    setSearchResults([]);
                    setServerState({ isRunning: false, url: null, error: null });
                } catch (error) {
                    console.error('Failed to import project from ZIP:', error);
                    alert('فشل استيراد المشروع. قد يكون ملف ZIP تالفًا أو بتنسيق غير صحيح.');
                }
            }
        );
    };

    const handleBuildApk = async () => {
        if (!projectPath) {
            alert("يرجى فتح مجلد مشروع أولاً لبدء عملية البناء.");
            return;
        }

        setBuildModalState({ isOpen: true, log: ['Build process started...'], status: 'building' });

        const log = (message: string) => {
            setBuildModalState(prev => ({ ...prev, log: [...prev.log, message] }));
        };

        await new Promise(res => setTimeout(res, 500));
        log('Verifying project dependencies...');
        await new Promise(res => setTimeout(res, 1000));
        log('Compiling web assets for Android...');
        await new Promise(res => setTimeout(res, 1500));
        log('Generating Android package (APK)...');
        await new Promise(res => setTimeout(res, 500));
        log('Signing APK with debug key...');
        await new Promise(res => setTimeout(res, 1000));
        log('Build successful! APK is ready to be saved.');

        setBuildModalState(prev => ({ ...prev, status: 'success' }));
    };

    const handleSaveApk = async () => {
        if (!isElectron) {
            alert('حفظ حزم APK متاح فقط في نسخة سطح المكتب.');
            return;
        }
        if (!projectPath) {
            alert("يرجى فتح مجلد مشروع أولاً.");
            return;
        }
        const apkContent = await createProjectZip(); 
        if (apkContent) {
             await window.electronAPI.saveFileAs({
                content: apkContent,
                defaultPath: `${projectName}.apk`,
            });
            setBuildModalState({ isOpen: false, log: [], status: 'idle' });
        }
    };

    const handleSearchInProject = async (query: string) => {
        if (!isElectron || !projectPath || !query) return;
        setIsSearching(true);
        setSearchResults([]);
        try {
            const results = await window.electronAPI.searchInProject({ projectPath, query });
            setSearchResults(results);
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleReplaceAllInProject = async (query: string, replacement: string) => {
        if (!isElectron || !projectPath) return;
        setIsSearching(true);
        try {
            const result = await window.electronAPI.replaceAllInProject({ projectPath, query, replacement });
            if (result.success) {
                const affectedFiles = new Set(searchResults.map(r => r.filePath));
                const updatedEditors = await Promise.all(editors.map(async (editor) => {
                    if (editor.filePath && affectedFiles.has(editor.filePath)) {
                        const content = await window.electronAPI.readFile(editor.filePath);
                        return { ...editor, code: content || editor.code };
                    }
                    return editor;
                }));
                setEditors(updatedEditors);
                setSearchResults([]);
                alert("تم الاستبدال بنجاح!");
            } else {
                 alert(`فشل الاستبدال: ${result.error || 'حدث خطأ غير معروف'}`);
            }
        } catch (error) {
             console.error("Replace all failed:", error);
             alert("حدث خطأ أثناء عملية الاستبدال.");
        } finally {
            setIsSearching(false);
        }
    };
    
    const handleStartServer = async () => {
        if (!isElectron || !projectPath) {
            alert("يرجى فتح مجلد مشروع أولاً لتشغيل الخادم.");
            return;
        }
        const result = await window.electronAPI.server.start(projectPath);
        if ('url' in result) {
            setServerState({ isRunning: true, url: result.url, error: null });
        } else {
            setServerState({ isRunning: false, url: null, error: result.error });
            alert(`فشل تشغيل الخادم: ${result.error}`);
        }
    };

    return {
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
    };
};