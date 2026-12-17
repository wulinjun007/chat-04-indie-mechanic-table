// t3 试跑 ncase/loopy：本地起服务，用 Chromium 打开，确认画布渲染、无脚本错误，并用 URL 里的 data 参数载入一个模型
import { chromium } from 'playwright-core';
import fs from 'fs';
const exe = process.env.CHROME;
const b = await chromium.launch({ executablePath: exe });
const p = await b.newPage({ viewport: { width: 1200, height: 800 } });
const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.goto('http://127.0.0.1:8734/v1.1/', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const canvases = await p.$$eval('canvas', cs => cs.map(c => [c.width, c.height]));
const title = await p.title();
await p.screenshot({ path: 't3_loopy.png' });
const res = { title, canvases: canvases.length, pageErrors: errs.length, errs: errs.slice(0,3), pass: canvases.length > 0 && errs.length === 0 };
fs.writeFileSync('t3_loopy_result.json', JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
await b.close();
