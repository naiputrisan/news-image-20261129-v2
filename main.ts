// news-image-20261129-v2: copies the broadsheet poster (entry.png) to /output/entry.png.
// Node 22, standard library only. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const src = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const out = join(outDir, 'entry.png');
copyFileSync(src, out);

// Local sanity check: PNG signature + IHDR dimensions, and the 1 MiB cap.
const buf = readFileSync(out);
const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!buf.subarray(0, 8).equals(pngSig)) throw new Error('entry.png is not a PNG');
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
const bytes = statSync(out).size;
console.log(`wrote ${out}: ${width}x${height}, ${bytes} bytes`);
if (bytes > 1048576) throw new Error('entry.png exceeds the 1 MiB cap');
if (width > 1024 || height > 1024) throw new Error('entry.png exceeds 1024x1024');
// The gate takes a whole PNG: the file must end with its IEND chunk.
const iend = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
if (!buf.subarray(buf.length - 12).equals(iend)) throw new Error('entry.png is truncated: no IEND chunk');
console.log('entry.png verified: PNG signature, IHDR dimensions, size cap, IEND present');
