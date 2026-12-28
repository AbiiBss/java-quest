const JAVA_KEYWORDS = new Set([
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char',
  'class', 'const', 'continue', 'default', 'do', 'double', 'else', 'enum',
  'extends', 'final', 'finally', 'float', 'for', 'goto', 'if', 'implements',
  'import', 'instanceof', 'int', 'interface', 'long', 'native', 'new', 'null',
  'package', 'private', 'protected', 'public', 'return', 'short', 'static',
  'strictfp', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws',
  'transient', 'try', 'true', 'false', 'void', 'volatile', 'while', 'var',
]);

const JAVA_TYPES = new Set([
  'String', 'StringBuilder', 'Object', 'System', 'Integer', 'Double', 'Boolean',
  'Character', 'Long', 'Float', 'Math', 'List', 'ArrayList', 'Map', 'HashMap',
  'Set', 'HashSet', 'Scanner', 'Arrays', 'Exception', 'ArithmeticException',
  'NullPointerException', 'IllegalArgumentException', 'Main', 'Dog', 'Cat',
  'Animal', 'Bird', 'Swimmer', 'Duck', 'Counter', 'User',
]);

const TOKEN_PATTERN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_]\w*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function wrap(className, text) {
  return `<span class="${className}">${escapeHtml(text)}</span>`;
}

export function highlightJava(code) {
  let result = '';
  let lastIndex = 0;

  for (const match of code.matchAll(TOKEN_PATTERN)) {
    const token = match[0];
    const index = match.index ?? 0;

    if (index > lastIndex) {
      result += escapeHtml(code.slice(lastIndex, index));
    }

    if (token.startsWith('//') || token.startsWith('/*')) {
      result += wrap('tok-comment', token);
    } else if (token.startsWith('"') || token.startsWith("'")) {
      result += wrap('tok-string', token);
    } else if (token.startsWith('@')) {
      result += wrap('tok-annotation', token);
    } else if (/^\d/.test(token)) {
      result += wrap('tok-number', token);
    } else if (JAVA_KEYWORDS.has(token)) {
      result += wrap('tok-keyword', token);
    } else if (JAVA_TYPES.has(token)) {
      result += wrap('tok-type', token);
    } else {
      result += escapeHtml(token);
    }

    lastIndex = index + token.length;
  }

  if (lastIndex < code.length) {
    result += escapeHtml(code.slice(lastIndex));
  }

  return result;
}
