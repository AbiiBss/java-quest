import test from 'node:test';
import assert from 'node:assert/strict';
import { highlightJava } from '../js/core/highlighter.js';

test('escapes HTML special characters before highlighting', () => {
  const html = highlightJava('boolean ok = a < b && c > d;');
  assert.ok(html.includes('&lt;'));
  assert.ok(html.includes('&gt;'));
  assert.ok(html.includes('&amp;&amp;'));
  assert.ok(!html.includes('a < b'));
});

test('highlights comments without highlighting keywords inside them', () => {
  const html = highlightJava('// public class Fake');
  assert.match(html, /<span class="tok-comment">\/\/ public class Fake<\/span>/);
});

test('highlights strings without breaking escaped quotes', () => {
  const html = highlightJava('String s = "public int x";');
  assert.match(html, /<span class="tok-string">&quot;public int x&quot;<\/span>/);
  assert.match(html, /<span class="tok-type">String<\/span>/);
});

test('highlights keywords, types, numbers, and annotations', () => {
  const code = '@Override\npublic int count = 42;';
  const html = highlightJava(code);
  assert.match(html, /<span class="tok-annotation">@Override<\/span>/);
  assert.match(html, /<span class="tok-keyword">public<\/span>/);
  assert.match(html, /<span class="tok-keyword">int<\/span>/);
  assert.match(html, /<span class="tok-number">42<\/span>/);
});
