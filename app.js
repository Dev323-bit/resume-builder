const $ = id => document.getElementById(id);
const fields = document.querySelectorAll('[data-key]');
const resume = $('resume');
const preview = $('preview');
const STORE = 'aura-resume';
const DEFAULTS = { font: 'sans', accent: '#111111' };
const SECTIONS = ['summary', 'education', 'skills', 'projects', 'experience', 'certifications'];

const SAMPLE = {
    name: 'Priya Kumar',
    contact: 'priya@example.com | +91 90000 00000 | GitHub | LinkedIn',
    summary: 'Final-year Computer Science student who builds fast, simple web apps.',
    education: 'B.Tech CSE, ABC College (2023 - 2027)\n- CGPA 8.2/10',
    skills: 'JavaScript, Python, SQL, React, Git',
    projects: 'Study Planner\n- Built a React app to schedule revision\n- Added offline support',
    experience: 'Web Developer Intern, XYZ Labs\n- Fixed layout bugs on mobile screens',
    certifications: '- AWS Cloud Foundations'
};

let data = {};
try {
    data = JSON.parse(localStorage.getItem(STORE)) || {};
} catch {
    data = {};
}

function add(parent, tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    parent.appendChild(el);
    return el;
}

function renderSection(source, key) {
    const lines = (source[key] || '').split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) return;

    add(resume, 'h3', key[0].toUpperCase() + key.slice(1));
    const isPlain = key === 'summary' || key === 'skills';
    let list = null;

    lines.forEach(line => {
        if (line.startsWith('-')) {
            list = list || add(resume, 'ul');
            add(list, 'li', line.slice(1).trim());
        } else {
            list = null;
            add(resume, 'p', line, isPlain ? '' : 'title');
        }
    });
}

function fit() {
    const space = preview.clientWidth - (window.innerWidth > 800 ? 64 : 32);
    resume.style.zoom = Math.min(1, space / 794);
}

function render() {
    const isEmpty = ['name', 'contact', ...SECTIONS].every(k => !(data[k] || '').trim());
    const source = isEmpty ? SAMPLE : data;

    resume.textContent = '';
    resume.className = `${data.font === 'serif' ? 'serif' : ''} ${isEmpty ? 'sample' : ''}`;
    resume.style.setProperty('--accent', data.accent || DEFAULTS.accent);

    add(resume, 'h2', source.name || 'Your Name');
    add(resume, 'p', source.contact || 'Email | Phone | GitHub | LinkedIn', 'contact');
    SECTIONS.forEach(key => renderSection(source, key));

    fit();
    const pages = Math.max(1, Math.ceil((resume.offsetHeight - 110) / 1017));
    $('pages').textContent = isEmpty
        ? 'Sample preview'
        : pages === 1 ? 'Fits on 1 page' : `About ${pages} pages`;
}

function grow(el) {
    if (el.tagName !== 'TEXTAREA') return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
}

function save() {
    try {
        localStorage.setItem(STORE, JSON.stringify(data));
    } catch {
        // Storage is unavailable, so keep working without saving
    }
}

function fillForm() {
    fields.forEach(field => {
        const key = field.dataset.key;
        field.value = data[key] || DEFAULTS[key] || '';
        grow(field);
    });
    render();
}

fields.forEach(field => {
    field.addEventListener('input', () => {
        data[field.dataset.key] = field.value;
        grow(field);
        save();
        render();
    });
});

$('sample').addEventListener('click', () => {
    const hasText = ['name', 'contact', ...SECTIONS].some(k => data[k]);
    if (hasText && !confirm('Replace your details with the sample?')) return;
    data = { ...data, ...SAMPLE };
    save();
    fillForm();
});

$('clear').addEventListener('click', () => {
    if (!confirm('Clear all resume details?')) return;
    data = {};
    save();
    fillForm();
});

$('print').addEventListener('click', () => window.print());
window.addEventListener('resize', fit);

fillForm();