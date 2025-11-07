import type { Editor, LanguageOption } from './types';

export const INITIAL_EDITORS: Editor[] = [
    {
        id: 'html_init',
        langId: 'html',
        language: 'HTML',
        icon: 'fab fa-html5',
        code: `
<div class="container">
  <h1>مرحباً في SA-7!</h1>
  <p>هذه منصة برمجة متقدمة.</p>
  <button id="myButton">اضغط هنا</button>
</div>
`,
        filePath: null,
    },
    {
        id: 'css_init',
        langId: 'css',
        language: 'CSS',
        icon: 'fab fa-css3-alt',
        code: `
body {
  font-family: 'Tajawal', sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f0f4f8;
  color: #333;
  direction: rtl;
}

.container {
  text-align: center;
  padding: 40px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
}

h1 {
  color: #4361ee;
}

button {
  background-color: #4361ee;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  margin-top: 20px;
  transition: background-color 0.3s;
}

button:hover {
  background-color: #3a56d4;
}
`,
        filePath: null,
    },
    {
        id: 'js_init',
        langId: 'js',
        language: 'JavaScript',
        icon: 'fab fa-js-square',
        code: `
const button = document.getElementById('myButton');
button.addEventListener('click', () => {
  console.log('!تم النقر على الزر');
  alert('تم النقر على الزر!');
});

console.log('🚀 مرحباً بك في منصة SA-7!');
console.warn('هذا تحذير تجريبي.');
console.error('هذا خطأ تجريبي.');
console.info('معلومات:', { project: 'SA-7', status: 'Active' });
console.log('قيم متعددة:', 123, 'نص', true);
`,
        filePath: null,
    },
];

export const AVAILABLE_LANGUAGES: LanguageOption[] = [
    { id: 'html', language: 'HTML', icon: 'fab fa-html5', description: 'لغة ترميز النص التشعبي الأساسية للويب.' },
    { id: 'css', language: 'CSS', icon: 'fab fa-css3-alt', description: 'لتنسيق وتصميم صفحات الويب.' },
    { id: 'js', language: 'JavaScript', icon: 'fab fa-js-square', description: 'لغة برمجة الويب لجعل الصفحات تفاعلية.' },
    { id: 'python', language: 'Python', icon: 'fab fa-python', description: 'لغة برمجة متعددة الأغراض وقوية.' },
    { id: 'java', language: 'Java', icon: 'fab fa-java', description: 'لغة كائنية التوجه لتطبيقات المؤسسات.' },
    { id: 'cpp', language: 'C++', icon: 'fas fa-c', description: 'لغة برمجة نظامية عالية الأداء.' },
    { id: 'c', language: 'C', icon: 'fas fa-c', description: 'لغة برمجة نظامية قوية ومنخفضة المستوى.' },
    { id: 'php', language: 'PHP', icon: 'fab fa-php', description: 'لغة برمجة نصية من جانب الخادم للويب.' },
    { id: 'kotlin', language: 'Kotlin', icon: 'fas fa-mobile-alt', description: 'لغة حديثة لتطوير تطبيقات أندرويد.' },
    { id: 'typescript', language: 'TypeScript', icon: 'fas fa-code', description: 'مجموعة شاملة من JavaScript تضيف أنواعًا ثابتة.' },
    { id: 'ruby', language: 'Ruby', icon: 'fas fa-gem', description: 'لغة ديناميكية تركز على البساطة والإنتاجية.' },
    { id: 'swift', language: 'Swift', icon: 'fab fa-swift', description: 'لغة قوية وبديهية لتطبيقات Apple.' },
    { id: 'go', language: 'Go', icon: 'fab fa-google', description: 'لغة مجمعة من Google لبناء برامج بسيطة وموثوقة.' },
    { id: 'rust', language: 'Rust', icon: 'fab fa-rust', description: 'لغة أنظمة تركز على الأمان والتزامن.' },
    { id: 'csharp', language: 'C#', icon: 'fas fa-hashtag', description: 'لغة حديثة وكائنية التوجه من Microsoft.' },
    { id: 'sql', language: 'SQL', icon: 'fas fa-database', description: 'لغة استعلام منظمة لإدارة قواعد البيانات.' },
    { id: 'shell', language: 'Shell Script', icon: 'fas fa-terminal', description: 'أتمتة الأوامر في أنظمة Unix/Linux.' },
    { id: 'bash', language: 'Bash', icon: 'fas fa-terminal', description: 'لغة برمجة نصية وأوامر شل شائعة.' },
    { id: 'powershell', language: 'PowerShell', icon: 'fas fa-terminal', description: 'أتمتة المهام في بيئة Windows.' },
    { id: 'r', language: 'R', icon: 'fab fa-r-project', description: 'لغة للحوسبة الإحصائية والرسوم البيانية.' },
    { id: 'dart', language: 'Dart', icon: 'fas fa-code', description: 'لغة محسّنة للعميل لبناء تطبيقات سريعة على أي منصة.' },
    { id: 'scala', language: 'Scala', icon: 'fas fa-code', description: 'تجمع بين البرمجة الكائنية والوظيفية.' },
    { id: 'perl', language: 'Perl', icon: 'fas fa-code', description: 'لغة متعددة الاستخدامات لمعالجة النصوص والمهام.' },
    { id: 'lua', language: 'Lua', icon: 'fas fa-moon', description: 'لغة برمجة نصية خفيفة الوزن وقابلة للتضمين.' },
    { id: 'groovy', language: 'Groovy', icon: 'fas fa-code', description: 'لغة ديناميكية لمنصة Java.' },
    { id: 'haskell', language: 'Haskell', icon: 'fas fa-code', description: 'لغة برمجة وظيفية بحتة ومتقدمة.' },
    { id: 'elixir', language: 'Elixir', icon: 'fas fa-code', description: 'لغة ديناميكية لبناء تطبيقات قابلة للتطوير.' },
    { id: 'clojure', language: 'Clojure', icon: 'fas fa-code', description: 'لهجة حديثة من Lisp تعمل على JVM.' },
    { id: 'julia', language: 'Julia', icon: 'fas fa-code', description: 'لغة عالية المستوى وعالية الأداء للحوسبة التقنية.' },
    { id: 'solidity', language: 'Solidity', icon: 'fab fa-ethereum', description: 'لغة لكتابة العقود الذكية على Ethereum.' },
    { id: 'assembly', language: 'Assembly', icon: 'fas fa-microchip', description: 'لغة برمجة منخفضة المستوى للمعالجات الدقيقة.' },
    { id: 'jsx', language: 'JSX', icon: 'fab fa-react', description: 'امتداد للغة JavaScript لكتابة واجهات React.' },
    { id: 'tsx', language: 'TSX', icon: 'fab fa-react', description: 'JSX مع دعم الأنواع من TypeScript.' },
    { id: 'vue', language: 'Vue', icon: 'fab fa-vuejs', description: 'إطار عمل تقدمي لبناء واجهات المستخدم.' },
    { id: 'angular', language: 'Angular', icon: 'fab fa-angular', description: 'منصة لبناء تطبيقات الويب على الهاتف والكمبيوتر.' },
    { id: 'svelte', language: 'Svelte', icon: 'fas fa-code', description: 'نهج جديد لبناء واجهات المستخدم عن طريق تحويلها إلى كود فعال.' },
    { id: 'markdown', language: 'Markdown', icon: 'fab fa-markdown', description: 'لغة ترميز خفيفة الوزن لتنسيق النصوص.' },
    { id: 'json', language: 'JSON', icon: 'fas fa-code', description: 'تنسيق خفيف لتبادل البيانات.' },
    { id: 'yaml', language: 'YAML', icon: 'fas fa-file-alt', description: 'لغة تسلسل بيانات سهلة القراءة للبشر.' },
    { id: 'xml', language: 'XML', icon: 'fas fa-file-code', description: 'لغة ترميز قابلة للتوسيع لتخزين ونقل البيانات.' },
    { id: 'dockerfile', language: 'Dockerfile', icon: 'fab fa-docker', description: 'ملف نصي يحتوي على أوامر لبناء صورة Docker.' },
    { id: 'text', language: 'Text', icon: 'fas fa-file-alt', description: 'ملف نصي عادي.' },
];

export const getLangIdFromPath = (filePath: string): string => {
    const ext = filePath.split('.').pop()?.toLowerCase() || '';
    switch (ext) {
        case 'html': return 'html';
        case 'css': return 'css';
        case 'js': return 'js';
        case 'py': return 'python';
        case 'java': return 'java';
        case 'cpp':
        case 'hpp':
        case 'h': return 'cpp';
        case 'c': return 'c';
        case 'php': return 'php';
        case 'kt': return 'kotlin';
        case 'ts': return 'typescript';
        case 'rb': return 'ruby';
        case 'swift': return 'swift';
        case 'go': return 'go';
        case 'rs': return 'rust';
        case 'cs': return 'csharp';
        case 'sql': return 'sql';
        case 'sh': return 'shell';
        case 'bash': return 'bash';
        case 'ps1': return 'powershell';
        case 'r': return 'r';
        case 'dart': return 'dart';
        case 'scala': return 'scala';
        case 'pl': return 'perl';
        case 'lua': return 'lua';
        case 'groovy': return 'groovy';
        case 'hs': return 'haskell';
        case 'ex': return 'elixir';
        case 'clj': return 'clojure';
        case 'jl': return 'julia';
        case 'sol': return 'solidity';
        case 'asm': return 'assembly';
        case 'jsx': return 'jsx';
        case 'tsx': return 'tsx';
        case 'vue': return 'vue';
        case 'svelte': return 'svelte';
        case 'md': return 'markdown';
        case 'json': return 'json';
        case 'yaml':
        case 'yml': return 'yaml';
        case 'xml': return 'xml';
        case 'txt': return 'text';
        default:
            if(filePath.toLowerCase().endsWith('dockerfile')) return 'dockerfile';
            return 'text';
    }
};

export const EDITOR_ICON_COLORS: { [key: string]: string } = {
    html: 'bg-orange-600',
    css: 'bg-blue-600',
    js: 'bg-yellow-400',
    python: 'bg-blue-500',
    java: 'bg-red-500',
    cpp: 'bg-blue-800',
    c: 'bg-blue-700',
    php: 'bg-indigo-500',
    kotlin: 'bg-purple-600',
    typescript: 'bg-blue-600',
    ruby: 'bg-red-600',
    swift: 'bg-orange-500',
    go: 'bg-cyan-500',
    rust: 'bg-orange-700',
    csharp: 'bg-purple-700',
    sql: 'bg-blue-700',
    shell: 'bg-green-600',
    bash: 'bg-green-600',
    powershell: 'bg-blue-500',
    r: 'bg-blue-800',
    dart: 'bg-cyan-400',
    scala: 'bg-red-700',
    perl: 'bg-blue-400',
    lua: 'bg-blue-900',
    groovy: 'bg-blue-400',
    haskell: 'bg-purple-500',
    elixir: 'bg-purple-600',
    clojure: 'bg-green-500',
    julia: 'bg-purple-500',
    solidity: 'bg-gray-700',
    assembly: 'bg-gray-600',
    jsx: 'bg-sky-500',
    tsx: 'bg-sky-600',
    vue: 'bg-green-500',
    angular: 'bg-red-600',
    svelte: 'bg-orange-600',
    markdown: 'bg-gray-700',
    json: 'bg-gray-600',
    yaml: 'bg-gray-500',
    xml: 'bg-orange-500',
    dockerfile: 'bg-blue-500',
    text: 'bg-slate-500'
};

export const EDITOR_TEXT_COLORS: { [key: string]: string } = {
    html: 'text-orange-600',
    css: 'text-blue-600',
    js: 'text-yellow-400',
    python: 'text-blue-500',
    java: 'text-red-500',
    cpp: 'text-blue-800',
    c: 'text-blue-700',
    php: 'text-indigo-500',
    kotlin: 'text-purple-600',
    typescript: 'text-blue-600',
    ruby: 'text-red-600',
    swift: 'text-orange-500',
    go: 'text-cyan-500',
    rust: 'text-orange-700',
    csharp: 'text-purple-700',
    sql: 'text-blue-700',
    shell: 'text-green-600',
    bash: 'text-green-600',
    powershell: 'text-blue-500',
    r: 'text-blue-800',
    dart: 'text-cyan-400',
    scala: 'text-red-700',
    perl: 'text-blue-400',
    lua: 'text-blue-900',
    groovy: 'text-blue-400',
    haskell: 'text-purple-500',
    elixir: 'text-purple-600',
    clojure: 'text-green-500',
    julia: 'text-purple-500',
    solidity: 'text-gray-700',
    assembly: 'text-gray-600',
    jsx: 'text-sky-500',
    tsx: 'text-sky-600',
    vue: 'text-green-500',
    angular: 'text-red-600',
    svelte: 'text-orange-600',
    markdown: 'text-gray-700',
    json: 'text-gray-600',
    yaml: 'text-gray-500',
    xml: 'text-orange-500',
    dockerfile: 'text-blue-500',
    text: 'text-slate-500'
};
