// vite build 결과(dist)를 한 파일 index.html 로 묶습니다. bgm.mp3 만 옆에 따로 둡니다.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'play');
let html = readFileSync(join(dist, 'index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g, (_, p) => `<style>${readFileSync(join(dist, p), 'utf8')}</style>`);
const scripts = [];
html = html.replace(/<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/g, (_, p) => {
  scripts.push(readFileSync(join(dist, p), 'utf8').replace(/<\/script/gi, '<\\/script'));
  return '';
});
// 화면 요소가 다 만들어진 뒤에 실행되도록 body 끝에 넣습니다.
html = html.replace('</body>', () => scripts.map((js) => `<script type="module">${js}</script>`).join('\n') + '\n</body>');
// 배경음악은 저장소 맨 위 bgm.mp3 (낱말 놀이터와 같은 파일)를 함께 씁니다.
html = html.replace(/(["'])\.\/bgm\.mp3\1/g, '"../../bgm.mp3"');
writeFileSync(join(dist, 'index.html'), html);
rmSync(join(dist, 'bgm.mp3'), { force: true });
rmSync(join(dist, 'assets'), { recursive: true, force: true });
console.log(`play/index.html ${(html.length / 1024).toFixed(0)} KB (음악은 ../../bgm.mp3)`);
