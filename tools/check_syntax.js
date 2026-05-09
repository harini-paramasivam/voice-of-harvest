const fs = require('fs');
const path = require('path');
const file = path.resolve(__dirname, '../src/components/crop-upload.js');
const s = fs.readFileSync(file, 'utf8');
const pairs = { '{': 0, '}': 0, '(': 0, ')': 0, '[': 0, ']': 0 };
for (let i = 0; i < s.length; i++) {
  const ch = s[i];
  if (pairs.hasOwnProperty(ch)) pairs[ch]++;
}
console.log('Counts:', pairs);
// crude stack check for braces/parens/brackets
function checkStack() {
  const stack = [];
  const open = { '{': '}', '(': ')', '[': ']' };
  const close = { '}': '{', ')': '(', ']': '[' };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (open[ch]) stack.push({ch, i});
    else if (close[ch]) {
      if (stack.length === 0) return { ok: false, pos: i, found: ch };
      const top = stack.pop();
      if (top.ch !== close[ch]) return { ok: false, pos: i, expected: open[top.ch], found: ch };
    }
  }
  if (stack.length > 0) return { ok: false, pos: stack[stack.length-1].i, expected: open[stack[stack.length-1].ch] };
  return { ok: true };
}
const res = checkStack();
console.log('Stack check:', res);
// find suspicious non-ASCII characters
const nonAscii = s.split('').filter(c => c.charCodeAt(0) > 127).slice(0,20);
console.log('Non-ASCII chars sample (up to 20):', nonAscii);
// print a region around the reported lines 440-470
const lines = s.split(/\r?\n/);
const start = Math.max(0, 430);
for (let i = start; i < Math.min(lines.length, 480); i++) {
  console.log((i+1).toString().padStart(4,' ')+': '+lines[i]);
}
