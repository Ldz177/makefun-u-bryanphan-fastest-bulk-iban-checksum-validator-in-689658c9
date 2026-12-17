import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((s) => s.endsWith('.in'));
const buf = readFileSync(inDir + '/' + name);
const n = buf.length;

let cap = n + 65536;
let out = Buffer.allocUnsafe(cap);
let op = 0;
let i = 0;

// One pass over the input bytes. The rearranged number is the body
// (characters from position 4 on) followed by the 4 head characters;
// the body is accumulated streaming and the head folded in at end of
// line (10^6 mod 97 = 27). acc is reduced mod 97 before it can leave
// V8's small-integer range: acc <= 10737417, so acc * 100 + 99 stays
// a Smi. Lines already known invalid (bad leading letters, a letter
// in the check digits, junk in the body, length past 34) skip to the
// next LF with indexOf instead of scanning byte by byte.
outer: while (i < n) {
  let c0, c1, head;
  const h0 = buf[i] | 32;
  const h1 = buf[i + 1] | 32;
  const h2 = buf[i + 2];
  const h3 = buf[i + 3];
  if (
    h0 >= 97 && h0 <= 122 &&
    h1 >= 97 && h1 <= 122 &&
    h2 >= 48 && h2 <= 57 &&
    h3 >= 48 && h3 <= 57
  ) {
    c0 = h0 - 32;
    c1 = h1 - 32;
    head = (h0 - 87) * 10000 + (h1 - 87) * 100 + (h2 - 48) * 10 + (h3 - 48);
    i += 4;
  } else {
    while (buf[i] === 32) i++;
    if (i >= n) break;
    let b = buf[i];
    if (b === 10) {
      if (op + 16 > cap) { const nx = Buffer.allocUnsafe(cap * 2); out.copy(nx, 0, 0, op); out = nx; cap *= 2; }
      out[op] = 88; out[op + 1] = 88; out[op + 2] = 32;
      out[op + 3] = 73; out[op + 4] = 78; out[op + 5] = 86; out[op + 6] = 65;
      out[op + 7] = 76; out[op + 8] = 73; out[op + 9] = 68; out[op + 10] = 10;
      op += 11;
      i++;
      continue;
    }
    c0 = b | 32;
    if (c0 < 97 || c0 > 122) {
      if (op + 16 > cap) { const nx = Buffer.allocUnsafe(cap * 2); out.copy(nx, 0, 0, op); out = nx; cap *= 2; }
      out[op] = 88; out[op + 1] = 88; out[op + 2] = 32;
      out[op + 3] = 73; out[op + 4] = 78; out[op + 5] = 86; out[op + 6] = 65;
      out[op + 7] = 76; out[op + 8] = 73; out[op + 9] = 68; out[op + 10] = 10;
      op += 11;
      i = buf.indexOf(10, i) + 1 || n;
      continue;
    }
    c0 -= 32;
    i++;
    while (buf[i] === 32) i++;
    b = buf[i];
    c1 = b | 32;
    if (c1 < 97 || c1 > 122) {
      if (op + 16 > cap) { const nx = Buffer.allocUnsafe(cap * 2); out.copy(nx, 0, 0, op); out = nx; cap *= 2; }
      out[op] = 88; out[op + 1] = 88; out[op + 2] = 32;
      out[op + 3] = 73; out[op + 4] = 78; out[op + 5] = 86; out[op + 6] = 65;
      out[op + 7] = 76; out[op + 8] = 73; out[op + 9] = 68; out[op + 10] = 10;
      op += 11;
      i = buf.indexOf(10, i) + 1 || n;
      continue;
    }
    c1 -= 32;
    i++;
    while (buf[i] === 32) i++;
    b = buf[i];
    if (b < 48 || b > 57) {
      if (op + 16 > cap) { const nx = Buffer.allocUnsafe(cap * 2); out.copy(nx, 0, 0, op); out = nx; cap *= 2; }
      out[op] = c0; out[op + 1] = c1; out[op + 2] = 32;
      out[op + 3] = 73; out[op + 4] = 78; out[op + 5] = 86; out[op + 6] = 65;
      out[op + 7] = 76; out[op + 8] = 73; out[op + 9] = 68; out[op + 10] = 10;
      op += 11;
      i = buf.indexOf(10, i) + 1 || n;
      continue;
    }
    const d2 = b - 48;
    i++;
    while (buf[i] === 32) i++;
    b = buf[i];
    if (b < 48 || b > 57) {
      if (op + 16 > cap) { const nx = Buffer.allocUnsafe(cap * 2); out.copy(nx, 0, 0, op); out = nx; cap *= 2; }
      out[op] = c0; out[op + 1] = c1; out[op + 2] = 32;
      out[op + 3] = 73; out[op + 4] = 78; out[op + 5] = 86; out[op + 6] = 65;
      out[op + 7] = 76; out[op + 8] = 73; out[op + 9] = 68; out[op + 10] = 10;
      op += 11;
      i = buf.indexOf(10, i) + 1 || n;
      continue;
    }
    head = (c0 - 55) * 10000 + (c1 - 55) * 100 + d2 * 10 + (b - 48);
    i++;
  }

  let count = 4;
  let acc = 0;
  for (;;) {
    const b = buf[i++];
    if (b === 32) {
      continue;
    } else if (b >= 48 && b <= 57) {
      const nb = buf[i];
      if (nb >= 48 && nb <= 57) {
        acc = acc * 100 + (b - 48) * 10 + (nb - 48);
        count += 2;
        i++;
      } else {
        acc = acc * 10 + (b - 48);
        count++;
      }
    } else if (b === 10) {
      break;
    } else {
      const l = b | 32;
      if (l >= 97 && l <= 122) {
        acc = acc * 100 + (l - 87);
        count++;
      } else {
        if (op + 16 > cap) { const nx = Buffer.allocUnsafe(cap * 2); out.copy(nx, 0, 0, op); out = nx; cap *= 2; }
        out[op] = c0; out[op + 1] = c1; out[op + 2] = 32;
        out[op + 3] = 73; out[op + 4] = 78; out[op + 5] = 86; out[op + 6] = 65;
        out[op + 7] = 76; out[op + 8] = 73; out[op + 9] = 68; out[op + 10] = 10;
        op += 11;
        i = buf.indexOf(10, i) + 1 || n;
        continue outer;
      }
    }
    if (acc > 10737417) {
      acc %= 97;
      if (count > 34) {
        if (op + 16 > cap) { const nx = Buffer.allocUnsafe(cap * 2); out.copy(nx, 0, 0, op); out = nx; cap *= 2; }
        out[op] = c0; out[op + 1] = c1; out[op + 2] = 32;
        out[op + 3] = 73; out[op + 4] = 78; out[op + 5] = 86; out[op + 6] = 65;
        out[op + 7] = 76; out[op + 8] = 73; out[op + 9] = 68; out[op + 10] = 10;
        op += 11;
        i = buf.indexOf(10, i) + 1 || n;
        continue outer;
      }
    }
  }

  if (op + 16 > cap) { const nx = Buffer.allocUnsafe(cap * 2); out.copy(nx, 0, 0, op); out = nx; cap *= 2; }
  out[op] = c0;
  out[op + 1] = c1;
  out[op + 2] = 32;
  if (count >= 15 && count <= 34 && ((acc % 97) * 27 + head) % 97 === 1) {
    out[op + 3] = 86; out[op + 4] = 65; out[op + 5] = 76; out[op + 6] = 73;
    out[op + 7] = 68; out[op + 8] = 10;
    op += 9;
  } else {
    out[op + 3] = 73; out[op + 4] = 78; out[op + 5] = 86; out[op + 6] = 65;
    out[op + 7] = 76; out[op + 8] = 73; out[op + 9] = 68; out[op + 10] = 10;
    op += 11;
  }
}

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, op));
