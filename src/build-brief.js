import { writeFileSync } from 'node:fs';
import { buildBrief } from './brief.js';

const out = new URL('../brief.json', import.meta.url);
writeFileSync(out, JSON.stringify(buildBrief(), null, 2) + '\n');
console.log('wrote brief.json');
