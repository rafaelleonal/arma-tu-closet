import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Git includes tracked and new files while respecting the repository's ignores.
function projectFiles(root) {
  return execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: root, encoding: 'utf8' },
  )
    .split('\0')
    .filter(Boolean);
}

export function markdownFiles(root, candidates = projectFiles(root)) {
  return candidates.filter(
    (file) => /\.md$/i.test(file) && existsSync(path.resolve(root, file)),
  );
}

export function prose(source, keepCode = false) {
  let fence;
  return source
    .split('\n')
    .map((line) => {
      const marker = line.match(/^\s{0,3}(`{3,}|~{3,})/);
      if (marker && !fence) {
        fence = marker[1];
        return '';
      }
      if (fence) {
        if (
          marker &&
          marker[1][0] === fence[0] &&
          marker[1].length >= fence.length
        )
          fence = undefined;
        return '';
      }
      if (keepCode) return line;
      return line.replace(/(`+)([^`]|(?!\1)`)*?\1/g, (match) =>
        ' '.repeat(match.length),
      );
    })
    .join('\n')
    .replace(/<!--[\s\S]*?-->/g, (match) => match.replace(/[^\n]/g, ' '));
}

export function anchors(source) {
  const found = new Set();
  const counts = new Map();
  const lines = prose(source, true).split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const heading =
      line.match(/^ {0,3}#{1,6}\s+(.+?)\s*#*\s*$/)?.[1] ??
      (i + 1 < lines.length &&
      /^ {0,3}(=+|-+)\s*$/.test(lines[i + 1]) &&
      line.trim()
        ? line.trim()
        : undefined);
    for (const match of line.matchAll(
      /<(?:a|h[1-6])\b[^>]*\b(?:id|name)=["']([^"']+)["']/gi,
    ))
      found.add(match[1]);
    if (heading === undefined) continue;
    const base = heading
      .replace(/<[^>]*>/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}_\-\s]/gu, '')
      .replace(/\s/g, '-');
    const count = counts.get(base) ?? 0;
    counts.set(base, count + 1);
    found.add(count ? `${base}-${count}` : base);
  }
  return found;
}

export function links(source) {
  const clean = prose(source);
  const definitions = new Map();
  for (const match of clean.matchAll(
    /^ {0,3}\[([^\]]+)\]:\s*(?:<([^>]+)>|(\S+))/gm,
  ))
    definitions.set(
      match[1].toLowerCase().replace(/\s+/g, ' '),
      match[2] ?? match[3],
    );
  const result = [];
  const add = (index, destination) =>
    result.push({
      line: clean.slice(0, index).split('\n').length,
      destination,
    });
  for (const match of clean.matchAll(
    /!?\[([^\]\n]*(?:\[[^\]\n]*\][^\]\n]*)*)\]\(/g,
  )) {
    let cursor = match.index + match[0].length;
    while (/\s/.test(clean[cursor] ?? '') && cursor < clean.length) cursor++;
    let destination = '';
    if (clean[cursor] === '<') {
      const end = clean.indexOf('>', cursor);
      if (end !== -1) destination = clean.slice(cursor + 1, end);
    } else {
      let depth = 0;
      for (; cursor < clean.length; cursor++) {
        const char = clean[cursor];
        if (char === '\\' && cursor + 1 < clean.length) {
          destination += clean[++cursor];
          continue;
        }
        if (char === '(') depth++;
        if (char === ')' && depth-- === 0) break;
        if (/\s/.test(char) && depth === 0) break;
        destination += char;
      }
    }
    if (destination) add(match.index, destination);
  }
  for (const match of clean.matchAll(/!?\[([^\]\n]+)\](?:\[([^\]\n]*)\])?/g)) {
    if (
      clean[match.index + match[0].length] === '(' ||
      clean[match.index + match[0].length] === ':'
    )
      continue;
    const key = (match[2] || match[1]).toLowerCase().replace(/\s+/g, ' ');
    if (definitions.has(key)) add(match.index, definitions.get(key));
  }
  return result;
}

export function checkDocs(root, files = markdownFiles(root), candidates) {
  const allowed =
    candidates &&
    new Set(
      candidates.flatMap((name) => {
        const result = [];
        for (let entry = name; entry !== '.'; entry = path.dirname(entry))
          result.push(entry);
        return result;
      }),
    );
  const errors = [];
  const cache = new Map();
  for (const file of files) {
    for (const { line, destination } of links(
      readFileSync(path.resolve(root, file), 'utf8'),
    )) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(destination)) continue;
      const [rawPath, rawAnchor] = destination.split('#', 2);
      let target;
      let fragment;
      try {
        target = path.resolve(
          rawPath.startsWith('/')
            ? root
            : path.dirname(path.resolve(root, file)),
          decodeURIComponent(rawPath.split('?')[0]).replace(/^\//, ''),
        );
        fragment =
          rawAnchor === undefined ? undefined : decodeURIComponent(rawAnchor);
      } catch {
        errors.push(`${file}:${line}: URL local inválida: ${destination}`);
        continue;
      }
      if (!rawPath) target = path.resolve(root, file);
      if (
        allowed &&
        target !== path.resolve(root) &&
        !allowed.has(path.relative(root, target))
      ) {
        errors.push(
          `${file}:${line}: destino ausente o privado fuera de Git: ${destination}`,
        );
        continue;
      }
      if (!existsSync(target)) {
        errors.push(`${file}:${line}: destino inexistente: ${destination}`);
        continue;
      }
      if (fragment && /\.md$/i.test(target) && statSync(target).isFile()) {
        if (!cache.has(target))
          cache.set(target, anchors(readFileSync(target, 'utf8')));
        if (!cache.get(target).has(fragment))
          errors.push(`${file}:${line}: ancla inexistente: ${destination}`);
      }
    }
  }
  return errors;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const root = execFileSync('git', ['rev-parse', '--show-toplevel'], {
    encoding: 'utf8',
  }).trim();
  const candidates = projectFiles(root);
  const files = markdownFiles(root, candidates);
  const errors = checkDocs(root, files, candidates);
  if (errors.length) {
    console.error(errors.join('\n'));
    console.error(
      `\n${errors.length} enlaces inválidos en ${files.length} documentos revisados.`,
    );
    process.exitCode = 1;
  } else
    console.log(
      `Documentación: ${files.length} archivos .md; enlaces locales y anclas válidos.`,
    );
}
