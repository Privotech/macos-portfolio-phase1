import { HOME_DIR, TRASH_DIR, normalizePath, parentPath, baseName } from '../store/fsStore';

export const APP_MAP = {
  finder: 'Finder',
  safari: 'Safari',
  vscode: 'VS Code',
  terminal: 'Terminal',
  settings: 'System Settings',
  messages: 'Messages',
  mail: 'Mail',
  notes: 'Notes',
  calendar: 'Calendar',
  calculator: 'Calculator',
  music: 'Music',
  about: 'About Me',
  'about-mac': 'About This Mac',
  projects: 'Projects',
  skills: 'Skills',
  resume: 'Resume',
  contact: 'Contact',
};

export const DEFAULT_ENV = {
  USER: 'privotech',
  LOGNAME: 'privotech',
  HOME: HOME_DIR,
  SHELL: '/bin/zsh',
  TERM: 'xterm-256color',
  LANG: 'en_US.UTF-8',
  PATH: '/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin',
  HOSTNAME: 'MacBook-Pro.local',
};

export const DEFAULT_ALIASES = {
  ll: 'ls -la',
  la: 'ls -a',
  '..': 'cd ..',
  '...': 'cd ../..',
  cls: 'clear',
};

const COMMAND_LIST = [
  'alias', 'bc', 'cal', 'cat', 'cd', 'clear', 'code', 'cp', 'cut', 'date', 'df', 'du',
  'echo', 'env', 'exit', 'export', 'expr', 'find', 'git', 'grep', 'head', 'help',
  'history', 'hostname', 'id', 'ls', 'man', 'mkdir', 'mv', 'nano', 'neofetch', 'node',
  'npm', 'open', 'printf', 'ps', 'pwd', 'python3', 'rev', 'rm', 'rmdir', 'seq', 'sort',
  'stat', 'sw_vers', 'tail', 'tee', 'top', 'touch', 'tr', 'trash', 'tree', 'unalias',
  'uname', 'uniq', 'unset', 'uptime', 'vi', 'vim', 'wc', 'which', 'whoami',
];

const MAN_PAGES = {
  ls: 'ls [-la1R] [file ...]\n  List directory contents from the shared macOS filesystem.\n  -l  long listing format   -a  show hidden files   -R  recursive',
  cd: 'cd [dir]\n  Change current working directory. Use ~ for home, - for previous.',
  mkdir: 'mkdir [-p] directory ...\n  Create directories. -p creates intermediate parent folders.',
  touch: 'touch file ...\n  Create empty files or update modification timestamp.',
  rm: 'rm [-r|-f|-rf] file ...\n  Remove files or directories. Use -r to delete folders recursively.',
  mv: 'mv source target\n  Move or rename files and directories.',
  cp: 'cp [-r] source target\n  Copy files or directories (-r for recursive).',
  cat: 'cat [file ...]\n  Concatenate and print files (or stdin when piped).',
  grep: 'grep [-inv c] pattern [file ...]\n  Search for matching lines. -i ignore case, -n line numbers, -v invert, -c count.',
  find: 'find [path] [-name pattern]\n  Search directory hierarchy by name substring/glob.',
  open: 'open <app|file|folder>\n  Launch an app (e.g. open safari), reveal a folder in Finder, or open a file in VS Code.',
  code: 'code <file>\n  Open or create a file directly in Visual Studio Code.',
  trash: 'trash [list|empty|restore <name>]\n  Inspect, restore, or empty ~/.Trash synced with the Dock.',
};

export function formatShortPath(cwd) {
  if (cwd === HOME_DIR) return '~';
  if (cwd.startsWith(`${HOME_DIR}/`)) return `~${cwd.slice(HOME_DIR.length)}`;
  return cwd;
}

function formatSize(node) {
  if (!node) return 0;
  if (node.type === 'dir') return Object.keys(node.children || {}).length * 64 + 64;
  return (node.content || '').length;
}

function humanSize(bytes) {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}K`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}M`;
}

function formatDateLS(ts) {
  const d = new Date(ts || Date.now());
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const mon = months[d.getMonth()];
  const day = String(d.getDate()).padStart(2, ' ');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${mon} ${day} ${hh}:${mm}`;
}

function expandVars(str, env) {
  let out = str;
  if (out === '~') return env.HOME || HOME_DIR;
  if (out.startsWith('~/')) return (env.HOME || HOME_DIR) + out.slice(1);
  out = out.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (_, k) => (env[k] ?? ''));
  out = out.replace(/\$([A-Za-z_][A-Za-z0-9_]*|\?)/g, (_, k) => (env[k] ?? ''));
  return out;
}

// Split string by operator outside quotes
function splitUnquoted(input, operators) {
  const segments = [];
  let current = '';
  let quote = null;
  let escape = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (escape) {
      current += ch;
      escape = false;
      continue;
    }
    if (ch === '\\' && quote !== "'") {
      current += ch;
      escape = true;
      continue;
    }
    if (quote) {
      if (ch === quote) quote = null;
      current += ch;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      current += ch;
      continue;
    }
    let matchedOp = null;
    for (const op of operators) {
      if (input.startsWith(op, i)) {
        matchedOp = op;
        break;
      }
    }
    if (matchedOp) {
      segments.push({ text: current.trim(), op: matchedOp });
      current = '';
      i += matchedOp.length - 1;
    } else {
      current += ch;
    }
  }
  segments.push({ text: current.trim(), op: null });
  return segments;
}

function tokenize(str, env) {
  const tokens = [];
  let current = '';
  let quote = null;
  let escape = false;
  let hasToken = false;

  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    if (escape) {
      if (quote === '"') {
        if (ch === 'n') current += '\n';
        else if (ch === 't') current += '\t';
        else current += ch;
      } else {
        current += ch;
      }
      escape = false;
      hasToken = true;
      continue;
    }
    if (ch === '\\' && quote !== "'") {
      escape = true;
      continue;
    }
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
      hasToken = true;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      hasToken = true;
      continue;
    }
    if (ch === ' ' || ch === '\t') {
      if (hasToken) {
        tokens.push(current);
        current = '';
        hasToken = false;
      }
      continue;
    }
    current += ch;
    hasToken = true;
  }
  if (hasToken) tokens.push(current);
  return tokens.map((t) => expandVars(t, env));
}

function extractRedirection(rawCmd, env) {
  const parts = splitUnquoted(rawCmd, ['>>', '>']);
  if (parts.length === 1) {
    return { cmdStr: rawCmd, redirect: null };
  }
  const cmdStr = parts[0].text;
  const op = parts[0].op;
  const targetTokens = tokenize(parts.slice(1).map((p) => p.text).join(' '), env);
  return {
    cmdStr,
    redirect: targetTokens[0] ? { mode: op === '>>' ? 'append' : 'write', path: targetTokens[0] } : null,
  };
}

function renderCalendar() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const today = now.getDate();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const header = `   ${monthNames[m]} ${y}`;
  const days = 'Su Mo Tu We Th Fr Sa';
  const firstDay = new Date(y, m, 1).getDay();
  const totalDays = new Date(y, m + 1, 0).getDate();
  const lines = [header, days];
  let line = '   '.repeat(firstDay);
  for (let d = 1; d <= totalDays; d += 1) {
    const label = d === today ? `[${d}]` : String(d).padStart(2, ' ');
    line += (d === today ? label : `${label}`) + (d === today ? '' : ' ');
    if ((firstDay + d) % 7 === 0) {
      lines.push(line.trimEnd());
      line = '';
    }
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines.join('\n');
}

function safeMathEval(expr) {
  const sanitized = expr.replace(/\^/g, '**').replace(/[^0-9+\-*/().%\s]/g, '');
  if (!sanitized.trim() || sanitized.trim() !== expr.replace(/\^/g, '**').trim()) {
    throw new Error('invalid expression');
  }
  // eslint-disable-next-line no-new-func
  return Function(`"use strict"; return (${sanitized});`)();
}

export function getCompletions(input, cwd, fs) {
  if (!input) return [];
  const trailingSpace = input.endsWith(' ');
  const parts = input.split(/\s+/);

  if (parts.length === 1 && !trailingSpace) {
    const prefix = parts[0];
    return COMMAND_LIST.filter((c) => c.startsWith(prefix)).sort();
  }

  const cmd = parts[0];
  const partial = trailingSpace ? '' : parts[parts.length - 1];

  if (cmd === 'open' && parts.length === (trailingSpace ? 2 : 2)) {
    const appMatches = Object.keys(APP_MAP).filter((a) => a.startsWith(partial.toLowerCase()));
    const dirItems = (fs.listDir(cwd, '/') || []).map((i) => i.name).filter((n) => n.startsWith(partial));
    return [...new Set([...appMatches, ...dirItems])];
  }

  let searchDir = cwd;
  let prefix = partial;
  let basePrefix = '';

  const slashIdx = partial.lastIndexOf('/');
  if (slashIdx !== -1) {
    const dirPart = partial.slice(0, slashIdx) || '/';
    searchDir = normalizePath(dirPart, cwd);
    prefix = partial.slice(slashIdx + 1);
    basePrefix = partial.slice(0, slashIdx + 1);
  }

  const entries = fs.listDir(searchDir, '/') || [];
  return entries
    .filter((e) => e.name.startsWith(prefix))
    .map((e) => `${basePrefix}${e.name}${e.type === 'dir' ? '/' : ''}`)
    .sort();
}

function buildTreeLines(fs, absPath, prefix = '', maxDepth = 4, depth = 0) {
  if (depth > maxDepth) return [];
  const items = (fs.listDir(absPath, '/') || []).filter((i) => !i.name.startsWith('.')).sort((a, b) => a.name.localeCompare(b.name));
  const lines = [];
  items.forEach((item, idx) => {
    const isLast = idx === items.length - 1;
    const connector = isLast ? '└── ' : '├── ';
    lines.push(`${prefix}${connector}${item.name}${item.type === 'dir' ? '/' : ''}`);
    if (item.type === 'dir') {
      lines.push(...buildTreeLines(fs, item.path, prefix + (isLast ? '    ' : '│   '), maxDepth, depth + 1));
    }
  });
  return lines;
}

function globMatch(name, pattern) {
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
  return new RegExp(`^${escaped}$`, 'i').test(name);
}

function executeSingleCommand(rawCmd, stdin, ctx) {
  const { fs, openWindow, cwd, prevCwd, env, aliases, cmdHistory } = ctx;
  const { cmdStr, redirect } = extractRedirection(rawCmd, env);
  let tokens = tokenize(cmdStr, env);
  if (tokens.length === 0) return { out: '', err: '', code: 0 };

  // Expand single-level alias
  if (aliases[tokens[0]] && !ctx._expandingAlias) {
    const expanded = `${aliases[tokens[0]]} ${tokens.slice(1).join(' ')}`.trim();
    return executeSingleCommand(expanded + (redirect ? ` ${redirect.mode === 'append' ? '>>' : '>'} "${redirect.path}"` : ''), stdin, {
      ...ctx,
      _expandingAlias: true,
    });
  }

  const cmd = tokens[0];
  const args = tokens.slice(1);
  let out = '';
  let err = '';
  let code = 0;

  const parseFlags = (list) => {
    let flags = '';
    const rest = [];
    for (const a of list) {
      if (a.startsWith('-') && a.length > 1 && a !== '--') {
        flags += a.slice(1);
      } else {
        rest.push(a);
      }
    }
    return { flags, rest };
  };

  const readInputText = (fileArgs) => {
    if (fileArgs.length === 0) return { text: stdin ?? '', error: '' };
    const chunks = [];
    const errs = [];
    for (const f of fileArgs) {
      const node = fs.getNode(f, ctx.cwd);
      if (!node) {
        errs.push(`${cmd}: ${f}: No such file or directory`);
      } else if (node.type === 'dir') {
        errs.push(`${cmd}: ${f}: Is a directory`);
      } else {
        chunks.push(node.content);
      }
    }
    return { text: chunks.join('\n'), error: errs.join('\n') };
  };

  switch (cmd) {
    case 'help':
      out = [
        'macOS Sequoia zsh — Available Commands',
        '  Files:   ls, cd, pwd, tree, find, mkdir, rmdir, touch, rm, mv, cp, stat, du, trash',
        '  Text:    cat, echo, printf, head, tail, wc, grep, sort, uniq, tee, rev, tr, cut, seq',
        '  Apps:    open <app|file>, code <file>, nano/vi <file>',
        '  Shell:   export, unset, env, alias, unalias, which, history, clear, man, exit',
        '  System:  whoami, id, hostname, uname, sw_vers, date, cal, uptime, df, ps, top, neofetch',
        '  Dev:     git (status/log/branch/init), npm (run dev/build), node -e, python3 -c, bc, expr',
        '  Tips:    Use pipes (|), redirects (> and >>), &&, ;, Tab completion, Ctrl+C, Ctrl+L',
      ].join('\n');
      break;

    case 'man': {
      const topic = args[0];
      if (!topic) {
        out = 'What manual page do you want?\nTry: man ls, man grep, man open, man trash';
      } else if (MAN_PAGES[topic]) {
        out = `MACOS(1)                    User Commands                    MACOS(1)\n\n${MAN_PAGES[topic]}`;
      } else {
        err = `No manual entry for ${topic}`;
        code = 1;
      }
      break;
    }

    case 'clear':
      ctx.shouldClear = true;
      break;

    case 'exit':
      ctx.shouldExit = true;
      out = 'Session closed.';
      break;

    case 'pwd':
      out = ctx.cwd;
      break;

    case 'cd': {
      let target = args[0] || env.HOME || HOME_DIR;
      if (target === '-') target = ctx.prevCwd || HOME_DIR;
      const abs = normalizePath(target, ctx.cwd);
      const node = fs.getNode(abs, '/');
      if (!node) {
        err = `cd: no such file or directory: ${target}`;
        code = 1;
      } else if (node.type !== 'dir') {
        err = `cd: not a directory: ${target}`;
        code = 1;
      } else {
        ctx.prevCwd = ctx.cwd;
        ctx.cwd = abs;
      }
      break;
    }

    case 'ls': {
      const { flags, rest } = parseFlags(args);
      const showAll = flags.includes('a');
      const longFmt = flags.includes('l');
      const oneCol = flags.includes('1');
      const recursive = flags.includes('R');
      const targets = rest.length > 0 ? rest : [ctx.cwd];
      const sections = [];

      const renderDir = (dirAbs, label) => {
        const list = fs.listDir(dirAbs, '/');
        if (!list) {
          const single = fs.getNode(dirAbs, '/');
          if (!single) {
            err += (err ? '\n' : '') + `ls: ${label}: No such file or directory`;
            code = 1;
            return;
          }
          sections.push(longFmt ? `-rw-r--r--  1 privotech  staff  ${String(formatSize(single)).padStart(6)} ${formatDateLS(single.modified)} ${baseName(dirAbs)}` : baseName(dirAbs));
          return;
        }
        let items = list.filter((i) => showAll || !i.name.startsWith('.')).sort((a, b) => a.name.localeCompare(b.name));
        if (targets.length > 1 || recursive) sections.push(`${label}:`);
        if (longFmt) {
          sections.push(`total ${items.length * 8}`);
          if (showAll) {
            sections.push(`drwxr-xr-x  2 privotech  staff     64 ${formatDateLS(Date.now())} .`);
            sections.push(`drwxr-xr-x  4 privotech  staff    128 ${formatDateLS(Date.now())} ..`);
          }
          items.forEach((it) => {
            const perms = it.type === 'dir' ? 'drwxr-xr-x' : it.mime === 'app' ? 'drwxr-xr-x' : '-rw-r--r--';
            const sizeStr = flags.includes('h') ? humanSize(formatSize(it)).padStart(6) : String(formatSize(it)).padStart(6);
            const suffix = it.type === 'dir' ? '/' : '';
            sections.push(`${perms}  1 privotech  staff ${sizeStr} ${formatDateLS(it.modified)} ${it.name}${suffix}`);
          });
        } else if (oneCol) {
          items.forEach((it) => sections.push(`${it.name}${it.type === 'dir' ? '/' : ''}`));
        } else {
          sections.push(items.map((it) => `${it.name}${it.type === 'dir' ? '/' : ''}`).join('   '));
        }
        if (recursive) {
          items.filter((i) => i.type === 'dir').forEach((sub) => {
            sections.push('');
            renderDir(sub.path, sub.path);
          });
        }
      };

      targets.forEach((t) => renderDir(normalizePath(t, ctx.cwd), t));
      out = sections.join('\n');
      break;
    }

    case 'tree': {
      const target = args[0] || ctx.cwd;
      const abs = normalizePath(target, ctx.cwd);
      const node = fs.getNode(abs, '/');
      if (!node || node.type !== 'dir') {
        err = `${target}: not a directory`;
        code = 1;
      } else {
        out = [formatShortPath(abs), ...buildTreeLines(fs, abs)].join('\n');
      }
      break;
    }

    case 'find': {
      const startArg = args[0] && !args[0].startsWith('-') ? args[0] : '.';
      const nameIdx = args.indexOf('-name');
      const pattern = nameIdx !== -1 ? args[nameIdx + 1] : null;
      const startAbs = normalizePath(startArg, ctx.cwd);
      const results = [];
      const walk = (abs) => {
        const node = fs.getNode(abs, '/');
        if (!node) return;
        const name = baseName(abs);
        if (!pattern || globMatch(name, pattern)) {
          results.push(abs === startAbs ? startArg : startArg.replace(/\/$/, '') + abs.slice(startAbs.length));
        }
        if (node.type === 'dir') {
          Object.keys(node.children).sort().forEach((child) => {
            walk(abs === '/' ? `/${child}` : `${abs}/${child}`);
          });
        }
      };
      if (!fs.getNode(startAbs, '/')) {
        err = `find: ${startArg}: No such file or directory`;
        code = 1;
      } else {
        walk(startAbs);
        out = results.join('\n');
      }
      break;
    }

    case 'mkdir': {
      const { flags, rest } = parseFlags(args);
      if (rest.length === 0) {
        err = 'usage: mkdir [-p] directory_name ...';
        code = 1;
      } else {
        const errs = [];
        rest.forEach((d) => {
          const res = fs.mkdir(d, ctx.cwd, flags.includes('p'));
          if (!res.ok) errs.push(`mkdir: ${res.error}`);
        });
        if (errs.length) {
          err = errs.join('\n');
          code = 1;
        }
      }
      break;
    }

    case 'rmdir': {
      if (args.length === 0) {
        err = 'usage: rmdir directory ...';
        code = 1;
      } else {
        for (const d of args) {
          const node = fs.getNode(d, ctx.cwd);
          if (!node) {
            err += `rmdir: ${d}: No such file or directory\n`;
            code = 1;
          } else if (node.type !== 'dir') {
            err += `rmdir: ${d}: Not a directory\n`;
            code = 1;
          } else if (Object.keys(node.children).length > 0) {
            err += `rmdir: ${d}: Directory not empty\n`;
            code = 1;
          } else {
            fs.rm(d, ctx.cwd, true);
          }
        }
        err = err.trimEnd();
      }
      break;
    }

    case 'touch': {
      if (args.length === 0) {
        err = 'usage: touch file ...';
        code = 1;
      } else {
        args.forEach((f) => {
          const res = fs.touch(f, ctx.cwd);
          if (!res.ok) {
            err += `touch: ${res.error}\n`;
            code = 1;
          }
        });
        err = err.trimEnd();
      }
      break;
    }

    case 'rm': {
      const { flags, rest } = parseFlags(args);
      const recursive = flags.includes('r') || flags.includes('R');
      const force = flags.includes('f');
      if (rest.length === 0 && !force) {
        err = 'usage: rm [-rf] file ...';
        code = 1;
      } else {
        rest.forEach((f) => {
          const res = fs.rm(f, ctx.cwd, recursive);
          if (!res.ok && !force) {
            err += `rm: ${res.error}\n`;
            code = 1;
          }
        });
        err = err.trimEnd();
      }
      break;
    }

    case 'mv': {
      if (args.length < 2) {
        err = 'usage: mv source target';
        code = 1;
      } else {
        const res = fs.mv(args[0], args[1], ctx.cwd);
        if (!res.ok) {
          err = res.error;
          code = 1;
        }
      }
      break;
    }

    case 'cp': {
      const { flags, rest } = parseFlags(args);
      if (rest.length < 2) {
        err = 'usage: cp [-r] source target';
        code = 1;
      } else {
        const res = fs.cp(rest[0], rest[1], ctx.cwd, flags.includes('r') || flags.includes('R'));
        if (!res.ok) {
          err = res.error;
          code = 1;
        }
      }
      break;
    }

    case 'stat': {
      if (!args[0]) {
        err = 'usage: stat file';
        code = 1;
      } else {
        const abs = normalizePath(args[0], ctx.cwd);
        const node = fs.getNode(abs, '/');
        if (!node) {
          err = `stat: ${args[0]}: No such file or directory`;
          code = 1;
        } else {
          out = [
            `  File: ${abs}`,
            `  Type: ${node.type === 'dir' ? 'directory' : 'regular file'}`,
            `  Size: ${formatSize(node)} bytes`,
            `  MIME: ${node.mime || 'inode/directory'}`,
            `Modify: ${new Date(node.modified || Date.now()).toString()}`,
          ].join('\n');
        }
      }
      break;
    }

    case 'du': {
      const { flags, rest } = parseFlags(args);
      const target = normalizePath(rest[0] || ctx.cwd, ctx.cwd);
      const calc = (abs) => {
        const node = fs.getNode(abs, '/');
        if (!node) return 0;
        if (node.type === 'file') return formatSize(node);
        return Object.keys(node.children).reduce((acc, k) => acc + calc(abs === '/' ? `/${k}` : `${abs}/${k}`), 64);
      };
      if (!fs.getNode(target, '/')) {
        err = `du: ${rest[0]}: No such file or directory`;
        code = 1;
      } else {
        const bytes = calc(target);
        out = `${flags.includes('h') ? humanSize(bytes) : Math.ceil(bytes / 512)}\t${rest[0] || '.'}`;
      }
      break;
    }

    case 'trash': {
      const sub = args[0] || 'list';
      if (sub === 'list') {
        const items = fs.listDir(TRASH_DIR, '/') || [];
        out = items.length ? items.map((i) => i.name).join('\n') : 'Trash is empty.';
      } else if (sub === 'empty') {
        fs.emptyTrash();
        out = 'Trash emptied.';
      } else if (sub === 'restore' && args[1]) {
        const res = fs.restoreFromTrash(args.slice(1).join(' '));
        out = res.ok ? `Restored to ${res.path}` : '';
        err = res.ok ? '' : res.error;
        code = res.ok ? 0 : 1;
      } else {
        out = 'usage: trash [list | empty | restore <name>]';
      }
      break;
    }

    case 'echo': {
      let noNewline = false;
      let rest = args;
      if (rest[0] === '-n') {
        noNewline = true;
        rest = rest.slice(1);
      } else if (rest[0] === '-e') {
        rest = rest.slice(1).map((t) => t.replace(/\\n/g, '\n').replace(/\\t/g, '\t'));
      }
      out = rest.join(' ') + (noNewline ? '' : '');
      break;
    }

    case 'printf': {
      out = args.join(' ').replace(/\\n/g, '\n').replace(/\\t/g, '\t');
      break;
    }

    case 'cat': {
      const { text, error } = readInputText(args);
      out = text;
      err = error;
      if (error) code = 1;
      break;
    }

    case 'head': {
      const nIdx = args.indexOf('-n');
      const count = nIdx !== -1 ? Number(args[nIdx + 1]) || 10 : 10;
      const files = args.filter((_, i) => i !== nIdx && i !== nIdx + 1);
      const { text, error } = readInputText(files);
      out = text.split('\n').slice(0, count).join('\n');
      err = error;
      if (error) code = 1;
      break;
    }

    case 'tail': {
      const nIdx = args.indexOf('-n');
      const count = nIdx !== -1 ? Number(args[nIdx + 1]) || 10 : 10;
      const files = args.filter((_, i) => i !== nIdx && i !== nIdx + 1);
      const { text, error } = readInputText(files);
      const lines = text.split('\n');
      out = lines.slice(Math.max(0, lines.length - count)).join('\n');
      err = error;
      if (error) code = 1;
      break;
    }

    case 'wc': {
      const { flags, rest } = parseFlags(args);
      const { text, error } = readInputText(rest);
      const lines = text === '' ? 0 : text.split('\n').length;
      const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
      const chars = text.length;
      if (flags.includes('l')) out = String(lines);
      else if (flags.includes('w')) out = String(words);
      else if (flags.includes('c')) out = String(chars);
      else out = `  ${String(lines).padStart(4)}  ${String(words).padStart(4)}  ${String(chars).padStart(5)}${rest[0] ? ' ' + rest[0] : ''}`;
      err = error;
      if (error) code = 1;
      break;
    }

    case 'grep': {
      const { flags, rest } = parseFlags(args);
      const pattern = rest[0];
      if (!pattern) {
        err = 'usage: grep [-invc] pattern [file ...]';
        code = 1;
        break;
      }
      const { text, error } = readInputText(rest.slice(1));
      err = error;
      if (error) code = 1;
      let re;
      try {
        re = new RegExp(pattern, flags.includes('i') ? 'i' : '');
      } catch {
        err = `grep: invalid pattern: ${pattern}`;
        code = 1;
        break;
      }
      const lines = text.split('\n');
      const matched = [];
      lines.forEach((line, idx) => {
        const hit = re.test(line);
        if (flags.includes('v') ? !hit : hit) {
          matched.push(flags.includes('n') ? `${idx + 1}:${line}` : line);
        }
      });
      out = flags.includes('c') ? String(matched.length) : matched.join('\n');
      break;
    }

    case 'sort': {
      const { flags, rest } = parseFlags(args);
      const { text, error } = readInputText(rest);
      let lines = text.split('\n');
      if (flags.includes('n')) {
        lines.sort((a, b) => parseFloat(a) - parseFloat(b));
      } else {
        lines.sort((a, b) => a.localeCompare(b));
      }
      if (flags.includes('r')) lines.reverse();
      if (flags.includes('u')) lines = [...new Set(lines)];
      out = lines.join('\n');
      err = error;
      if (error) code = 1;
      break;
    }

    case 'uniq': {
      const { flags, rest } = parseFlags(args);
      const { text, error } = readInputText(rest);
      const lines = text.split('\n');
      const result = [];
      for (const line of lines) {
        if (result.length && result[result.length - 1].line === line) {
          result[result.length - 1].count += 1;
        } else {
          result.push({ line, count: 1 });
        }
      }
      out = result.map((r) => (flags.includes('c') ? `${String(r.count).padStart(4)} ${r.line}` : r.line)).join('\n');
      err = error;
      if (error) code = 1;
      break;
    }

    case 'tee': {
      const { flags, rest } = parseFlags(args);
      const content = stdin ?? '';
      rest.forEach((f) => {
        if (flags.includes('a')) fs.appendFile(f, content + '\n', ctx.cwd);
        else fs.writeFile(f, content, ctx.cwd);
      });
      out = content;
      break;
    }

    case 'rev': {
      const { text } = readInputText(args);
      out = text.split('\n').map((l) => l.split('').reverse().join('')).join('\n');
      break;
    }

    case 'tr': {
      const s1 = args[0] || '';
      const s2 = args[1] || '';
      const text = stdin ?? '';
      out = text.split('').map((ch) => {
        const idx = s1.indexOf(ch);
        if (idx !== -1) return s2[idx] ?? s2[s2.length - 1] ?? ch;
        return ch;
      }).join('');
      break;
    }

    case 'cut': {
      const dIdx = args.indexOf('-d');
      const fIdx = args.indexOf('-f');
      const delim = dIdx !== -1 ? args[dIdx + 1] : '\t';
      const field = fIdx !== -1 ? Number(args[fIdx + 1]) - 1 : 0;
      const files = args.filter((_, i) => i !== dIdx && i !== dIdx + 1 && i !== fIdx && i !== fIdx + 1);
      const { text } = readInputText(files);
      out = text.split('\n').map((l) => l.split(delim)[field] ?? '').join('\n');
      break;
    }

    case 'seq': {
      let start = 1;
      let end = 1;
      if (args.length === 1) end = Number(args[0]);
      else if (args.length >= 2) {
        start = Number(args[0]);
        end = Number(args[1]);
      }
      const nums = [];
      for (let i = start; i <= end && nums.length < 200; i += 1) nums.push(i);
      out = nums.join('\n');
      break;
    }

    case 'export': {
      if (args.length === 0) {
        out = Object.entries(ctx.env).map(([k, v]) => `${k}="${v}"`).join('\n');
      } else {
        args.forEach((pair) => {
          const eq = pair.indexOf('=');
          if (eq !== -1) {
            ctx.env = { ...ctx.env, [pair.slice(0, eq)]: pair.slice(eq + 1) };
          }
        });
      }
      break;
    }

    case 'unset':
      args.forEach((k) => {
        const next = { ...ctx.env };
        delete next[k];
        ctx.env = next;
      });
      break;

    case 'env':
      out = Object.entries(ctx.env).map(([k, v]) => `${k}=${v}`).join('\n');
      break;

    case 'alias': {
      if (args.length === 0) {
        out = Object.entries(ctx.aliases).map(([k, v]) => `${k}='${v}'`).join('\n');
      } else {
        const joined = args.join(' ');
        const eq = joined.indexOf('=');
        if (eq !== -1) {
          const k = joined.slice(0, eq).trim();
          const v = joined.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
          ctx.aliases = { ...ctx.aliases, [k]: v };
        }
      }
      break;
    }

    case 'unalias':
      args.forEach((k) => {
        const next = { ...ctx.aliases };
        delete next[k];
        ctx.aliases = next;
      });
      break;

    case 'which':
      out = args
        .map((name) => {
          if (ctx.aliases[name]) return `${name}: aliased to ${ctx.aliases[name]}`;
          if (COMMAND_LIST.includes(name)) return `/usr/bin/${name}`;
          return `${name} not found`;
        })
        .join('\n');
      break;

    case 'history':
      out = cmdHistory.map((c, i) => `${String(i + 1).padStart(4)}  ${c}`).join('\n') || '(empty)';
      break;

    case 'whoami':
      out = env.USER || 'privotech';
      break;

    case 'id':
      out = 'uid=501(privotech) gid=20(staff) groups=20(staff),80(admin),12(everyone)';
      break;

    case 'hostname':
      out = env.HOSTNAME || 'MacBook-Pro.local';
      break;

    case 'uname': {
      const f = args.join('');
      if (f.includes('a')) out = 'Darwin MacBook-Pro.local 24.4.0 Darwin Kernel Version 24.4.0: root:xnu-11417.101.15~1/RELEASE_ARM64_T6041 arm64';
      else if (f.includes('r')) out = '24.4.0';
      else if (f.includes('m')) out = 'arm64';
      else if (f.includes('n')) out = 'MacBook-Pro.local';
      else out = 'Darwin';
      break;
    }

    case 'sw_vers':
      out = 'ProductName:\t\tmacOS\nProductVersion:\t\t15.4\nBuildVersion:\t\t24E248';
      break;

    case 'date':
      out = new Date().toString();
      break;

    case 'cal':
      out = renderCalendar();
      break;

    case 'uptime': {
      const mins = Math.max(1, Math.floor(performance.now() / 60000));
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      out = `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}  up ${h}:${String(m).padStart(2, '0')}, 1 user, load averages: 1.42 1.38 1.29`;
      break;
    }

    case 'df':
      out = [
        'Filesystem      Size   Used  Avail Capacity  Mounted on',
        '/dev/disk3s1s1  2.0Ti  428Gi  1.5Ti    22%    /',
        'devfs           204Ki  204Ki    0Bi   100%    /dev',
        '/dev/disk3s5    2.0Ti  412Gi  1.5Ti    21%    /System/Volumes/Data',
      ].join('\n');
      break;

    case 'ps':
      out = [
        '  PID TTY           TIME CMD',
        '  102 ??         1:14.22 /System/Library/CoreServices/WindowServer',
        '  218 ??         0:48.09 /System/Library/CoreServices/Finder.app',
        '  312 ??         0:22.41 /System/Library/CoreServices/Dock.app',
        '  404 ttys001    0:00.18 -zsh',
      ].join('\n');
      break;

    case 'top':
      out = [
        'Processes: 342 total, 2 running, 340 sleeping, 1824 threads',
        'Load Avg: 1.42, 1.38, 1.29  CPU usage: 6.4% user, 4.1% sys, 89.5% idle',
        'PhysMem: 24G used (4.2G wired), 40G unused.',
        '  PID COMMAND        %CPU   MEM',
        '  102 WindowServer   4.2%   1.4G',
        '  218 Finder         0.8%   240M',
        '  404 zsh            0.1%   18M',
      ].join('\n');
      break;

    case 'neofetch':
      out = [
        '                     privotech@MacBook-Pro',
        '   .:                ---------------------',
        '  .:/                OS: macOS Sequoia 15.4 arm64',
        '  //                 Host: MacBook Pro 16-inch (M4 Max)',
        ' .///  .////         Kernel: Darwin 24.4.0',
        ' .///////////        Shell: zsh 5.9',
        '  //////////         Resolution: 3456 x 2234 Retina XDR',
        '   ////////          Memory: 24 GiB / 64 GiB Unified',
        '    //  //           Disk: 428 GiB / 2.0 TiB APFS',
      ].join('\n');
      break;

    case 'open': {
      let target = args[0];
      if (target === '-a' && args[1]) target = args[1];
      if (!target) {
        err = 'usage: open <app | file | directory>';
        code = 1;
        break;
      }
      const lower = target.toLowerCase().replace(/\.app$/, '');
      if (APP_MAP[lower]) {
        openWindow(lower, APP_MAP[lower]);
        out = `Opening ${APP_MAP[lower]}...`;
        break;
      }
      const abs = normalizePath(target, ctx.cwd);
      const node = fs.getNode(abs, '/');
      if (!node) {
        err = `The file ${target} does not exist.`;
        code = 1;
      } else if (node.type === 'dir') {
        fs.setFinderTargetPath(abs);
        openWindow('finder', 'Finder');
        out = `Opened ${formatShortPath(abs)} in Finder.`;
      } else if (node.appId) {
        openWindow(node.appId, APP_MAP[node.appId] || baseName(abs));
        out = `Opening ${baseName(abs)}...`;
      } else {
        fs.setVSCodeTargetFile(abs);
        openWindow('vscode', 'VS Code');
        out = `Opened ${formatShortPath(abs)} in VS Code.`;
      }
      break;
    }

    case 'code':
    case 'nano':
    case 'vi':
    case 'vim': {
      const target = args[0];
      if (!target) {
        openWindow('vscode', 'VS Code');
        out = 'Opened Visual Studio Code.';
      } else {
        const abs = normalizePath(target, ctx.cwd);
        const existing = fs.getNode(abs, '/');
        if (!existing) fs.writeFile(abs, '', '/');
        fs.setVSCodeTargetFile(abs);
        openWindow('vscode', 'VS Code');
        out = `Opening ${formatShortPath(abs)} in VS Code...`;
      }
      break;
    }

    case 'git': {
      const sub = args[0];
      if (sub === 'status') {
        out = 'On branch main\nYour branch is up to date with \'origin/main\'.\n\nnothing to commit, working tree clean';
      } else if (sub === 'log') {
        out = [
          'commit 7a9f2d1 (HEAD -> main, origin/main)',
          'Author: Privotech <hello@privotech.dev>',
          '    feat: unify shared POSIX filesystem across Finder, Terminal & VS Code',
          '',
          'commit 4e1c8b3',
          'Author: Privotech <hello@privotech.dev>',
          '    feat: add macOS Sequoia window tiling, Dock auto-hide & Control Center',
        ].join('\n');
      } else if (sub === 'branch') {
        out = '* main';
      } else if (sub === 'init') {
        out = `Initialized empty Git repository in ${ctx.cwd}/.git/`;
      } else if (sub === 'diff') {
        out = 'No unstaged differences.';
      } else if (sub === 'add' || sub === 'commit') {
        out = `[main] ${args.slice(1).join(' ') || 'Changes recorded'}`;
      } else {
        out = 'usage: git [status | log | branch | diff | init | add | commit]';
      }
      break;
    }

    case 'npm': {
      if (args[0] === '-v' || args[0] === '--version') out = '10.9.2';
      else if (args[0] === 'run' && args[1] === 'dev') out = 'VITE v5.4.21 ready in 210 ms — http://0.0.0.0:3000/';
      else if (args[0] === 'run' && args[1] === 'build') out = 'vite v5.4.21 building for production...\n✓ built cleanly in 2.4s.';
      else if (args[0] === 'test') out = 'All checks passed.';
      else out = 'usage: npm [-v | run dev | run build | test]';
      break;
    }

    case 'bc': {
      const expr = (args.length ? args.join(' ') : stdin || '').trim();
      if (!expr) {
        out = '';
        break;
      }
      try {
        out = String(safeMathEval(expr));
      } catch {
        err = `(standard_in) 1: syntax error`;
        code = 1;
      }
      break;
    }

    case 'expr': {
      try {
        out = String(safeMathEval(args.join(' ')));
      } catch {
        err = 'expr: syntax error';
        code = 1;
      }
      break;
    }

    case 'node': {
      if (args[0] === '-v' || args[0] === '--version') {
        out = 'v22.12.0';
      } else if (args[0] === '-e' && args[1]) {
        const snippet = args.slice(1).join(' ');
        const logs = [];
        const fakeConsole = { log: (...xs) => logs.push(xs.map((x) => (typeof x === 'object' ? JSON.stringify(x) : String(x))).join(' ')) };
        try {
          // eslint-disable-next-line no-new-func
          const ret = Function('console', 'Math', `"use strict"; return (${snippet});`)(fakeConsole, Math);
          out = logs.length ? logs.join('\n') : ret !== undefined ? String(ret) : '';
        } catch {
          try {
            // eslint-disable-next-line no-new-func
            Function('console', 'Math', `"use strict"; ${snippet}`)(fakeConsole, Math);
            out = logs.join('\n');
          } catch (e) {
            err = `ReferenceError/SyntaxError: ${e.message}`;
            code = 1;
          }
        }
      } else {
        out = 'Node.js v22.12.0 — try: node -e "2 + 2" or node -e "console.log(Math.PI)"';
      }
      break;
    }

    case 'python3': {
      if (args[0] === '--version' || args[0] === '-V') {
        out = 'Python 3.13.1';
      } else if (args[0] === '-c' && args[1]) {
        const codeStr = args.slice(1).join(' ').trim();
        const printMatch = codeStr.match(/^print\(([\s\S]*)\)$/);
        if (printMatch) {
          const inner = printMatch[1].trim();
          if ((inner.startsWith("'") && inner.endsWith("'")) || (inner.startsWith('"') && inner.endsWith('"'))) {
            out = inner.slice(1, -1);
          } else {
            try {
              out = String(safeMathEval(inner));
            } catch {
              out = inner;
            }
          }
        } else {
          try {
            out = String(safeMathEval(codeStr));
          } catch {
            err = `SyntaxError: supported subset: print("...") or arithmetic`;
            code = 1;
          }
        }
      } else {
        out = 'Python 3.13.1 — try: python3 -c \'print("Hello macOS")\'';
      }
      break;
    }

    default:
      err = `zsh: command not found: ${cmd}`;
      code = 127;
  }

  // Handle redirection (> / >>)
  if (redirect) {
    const res =
      redirect.mode === 'append'
        ? fs.appendFile(redirect.path, out + (out.endsWith('\n') ? '' : '\n'), ctx.cwd)
        : fs.writeFile(redirect.path, out + (out && !out.endsWith('\n') ? '\n' : ''), ctx.cwd);
    if (!res.ok) {
      err = `zsh: ${res.error}`;
      code = 1;
    }
    out = '';
  }

  ctx.env = { ...ctx.env, '?': String(code) };
  return { out, err, code };
}

export function executeCommandLine(rawInput, state) {
  const ctx = {
    fs: state.fs,
    openWindow: state.openWindow,
    cwd: state.cwd || HOME_DIR,
    prevCwd: state.prevCwd || HOME_DIR,
    env: { ...(state.env || DEFAULT_ENV) },
    aliases: { ...(state.aliases || DEFAULT_ALIASES) },
    cmdHistory: state.cmdHistory || [],
    shouldClear: false,
    shouldExit: false,
  };

  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      output: '',
      error: '',
      cwd: ctx.cwd,
      prevCwd: ctx.prevCwd,
      env: ctx.env,
      aliases: ctx.aliases,
      clear: false,
      exit: false,
    };
  }

  const statements = splitUnquoted(trimmed, ['&&', '||', ';']);
  const outputs = [];
  const errors = [];
  let lastCode = 0;

  for (let i = 0; i < statements.length; i += 1) {
    const seg = statements[i];
    if (!seg.text) continue;

    // Check previous operator short-circuiting
    if (i > 0) {
      const prevOp = statements[i - 1].op;
      if (prevOp === '&&' && lastCode !== 0) continue;
      if (prevOp === '||' && lastCode === 0) continue;
    }

    const pipes = splitUnquoted(seg.text, ['|']);
    let stdin = '';
    for (let p = 0; p < pipes.length; p += 1) {
      if (!pipes[p].text) continue;
      const res = executeSingleCommand(pipes[p].text, stdin, ctx);
      lastCode = res.code;
      if (res.err) errors.push(res.err);
      stdin = res.out;
    }
    if (stdin) outputs.push(stdin);
  }

  return {
    output: outputs.join('\n'),
    error: errors.join('\n'),
    cwd: ctx.cwd,
    prevCwd: ctx.prevCwd,
    env: ctx.env,
    aliases: ctx.aliases,
    clear: ctx.shouldClear,
    exit: ctx.shouldExit,
  };
}
