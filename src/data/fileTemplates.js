export const FILE_TEMPLATES = [
  {
    id: 'txt',
    label: 'Plain Text',
    ext: '.txt',
    baseName: 'Untitled',
    mime: 'text/plain',
    badge: 'TXT',
    color: '#8e8e93',
    content: '',
  },
  {
    id: 'md',
    label: 'Markdown Document',
    ext: '.md',
    baseName: 'README',
    mime: 'text/markdown',
    badge: 'MD',
    color: '#5ac8fa',
    content: '# New Document\n\nStart writing your notes here.\n\n- Item one\n- Item two\n',
  },
  {
    id: 'js',
    label: 'JavaScript File',
    ext: '.js',
    baseName: 'script',
    mime: 'text/javascript',
    badge: 'JS',
    color: '#f7df1e',
    content: '// JavaScript file\nfunction greet(name) {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("macOS"));\n',
  },
  {
    id: 'jsx',
    label: 'React Component',
    ext: '.jsx',
    baseName: 'Component',
    mime: 'text/jsx',
    badge: 'JSX',
    color: '#61dafb',
    content: "import React from 'react';\n\nexport default function Component() {\n  return (\n    <div>\n      <h1>Hello World</h1>\n    </div>\n  );\n}\n",
  },
  {
    id: 'ts',
    label: 'TypeScript File',
    ext: '.ts',
    baseName: 'module',
    mime: 'text/typescript',
    badge: 'TS',
    color: '#3178c6',
    content: 'export interface Item {\n  id: number;\n  name: string;\n}\n\nexport const createItem = (name: string): Item => ({\n  id: Date.now(),\n  name,\n});\n',
  },
  {
    id: 'html',
    label: 'HTML Webpage',
    ext: '.html',
    baseName: 'index',
    mime: 'text/html',
    badge: 'HTML',
    color: '#e34f26',
    content: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <title>New Page</title>\n</head>\n<body>\n  <h1>Hello from macOS</h1>\n</body>\n</html>\n',
  },
  {
    id: 'css',
    label: 'CSS Stylesheet',
    ext: '.css',
    baseName: 'styles',
    mime: 'text/css',
    badge: 'CSS',
    color: '#2965f1',
    content: ':root {\n  --accent: #0a84ff;\n}\n\nbody {\n  font-family: -apple-system, BlinkMacSystemFont, sans-serif;\n  margin: 0;\n}\n',
  },
  {
    id: 'json',
    label: 'JSON Data',
    ext: '.json',
    baseName: 'data',
    mime: 'application/json',
    badge: 'JSON',
    color: '#ff9f0a',
    content: '{\n  "name": "project",\n  "version": "1.0.0",\n  "items": []\n}\n',
  },
  {
    id: 'py',
    label: 'Python Script',
    ext: '.py',
    baseName: 'main',
    mime: 'text/x-python',
    badge: 'PY',
    color: '#3776ab',
    content: 'def main():\n    print("Hello from Python on macOS!")\n\n\nif __name__ == "__main__":\n    main()\n',
  },
  {
    id: 'sh',
    label: 'Shell Script',
    ext: '.sh',
    baseName: 'script',
    mime: 'text/x-sh',
    badge: 'SH',
    color: '#30d158',
    content: '#!/bin/zsh\necho "Running shell script on $(hostname)"\nls -la\n',
  },
  {
    id: 'csv',
    label: 'CSV Spreadsheet',
    ext: '.csv',
    baseName: 'sheet',
    mime: 'text/csv',
    badge: 'CSV',
    color: '#34c759',
    content: 'Name,Role,Status\nAlice,Engineer,Active\nBob,Designer,Active\n',
  },
];

export function getTemplateMetaByName(fileName = '') {
  const lower = fileName.toLowerCase();
  const match = FILE_TEMPLATES.find((t) => lower.endsWith(t.ext));
  if (match) return match;
  if (/\.(png|jpe?g|gif|webp|svg)$/i.test(lower)) {
    return { id: 'img', label: 'Image', ext: '', badge: 'IMG', color: '#ff375f' };
  }
  return { id: 'file', label: 'Document', ext: '', badge: 'FILE', color: '#8e8e93' };
}

export function getUniqueName(existingNames, baseName, ext = '') {
  const set = existingNames instanceof Set ? existingNames : new Set(existingNames);
  let candidate = `${baseName}${ext}`;
  if (!set.has(candidate)) return candidate;
  let i = 2;
  while (set.has(`${baseName} ${i}${ext}`)) {
    i += 1;
  }
  return `${baseName} ${i}${ext}`;
}

export function getDuplicateName(existingNames, originalName) {
  const dot = originalName.lastIndexOf('.');
  if (dot > 0) {
    const stem = originalName.slice(0, dot);
    const ext = originalName.slice(dot);
    return getUniqueName(existingNames, `${stem} copy`, ext);
  }
  return getUniqueName(existingNames, `${originalName} copy`, '');
}

export function createFileFromTemplate(fs, dirPath, templateId) {
  const tpl = FILE_TEMPLATES.find((t) => t.id === templateId) || FILE_TEMPLATES[0];
  const existing = (fs.listDir(dirPath, '/') || []).map((i) => i.name);
  const name = getUniqueName(existing, tpl.baseName, tpl.ext);
  const fullPath = `${dirPath === '/' ? '' : dirPath}/${name}`;
  const res = fs.writeFile(fullPath, tpl.content, '/', { mime: tpl.mime });
  return { ...res, name, template: tpl };
}

export function createFolderUnique(fs, dirPath, base = 'Untitled Folder') {
  const existing = (fs.listDir(dirPath, '/') || []).map((i) => i.name);
  const name = getUniqueName(existing, base, '');
  const fullPath = `${dirPath === '/' ? '' : dirPath}/${name}`;
  const res = fs.mkdir(fullPath, '/', false);
  return { ...res, name };
}
