import {readFile} from 'node:fs/promises';
import path from 'node:path';
// Extract only static, reviewed SVG literals from the original Studio artwork file.
export function extractRoutineIcons(source){const result=Object.create(null);for(const m of source.matchAll(/^\s*(?:"([\w-]+)"|([\w-]+)):\s*'([^']+)'\s*,/gm)){const art=m[3];if(!/^\s*<(?:path|rect|circle|ellipse|g|line|polyline|polygon)\b/.test(art))continue;if(!/^(?:\s*<\/?(?:path|rect|circle|ellipse|g|line|polyline|polygon)(?:\s+(?:class|d|x|y|x1|x2|y1|y2|width|height|rx|ry|cx|cy|r|transform|points|fill|stroke|stroke-width|opacity)="[\w\s.,()+#%\-]*")*\s*\/?\s*>\s*)+$/.test(art))continue;result[m[1]||m[2]]=art;}return result;}
export async function readRoutineIcons(root){try{return extractRoutineIcons(await readFile(path.join(root,'sen','routine-studio-v2','lib','icons.ts'),'utf8'));}catch{return {};}}
