import {spawnSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync, renameSync, accessSync, existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, resolve} from 'node:path';
import {mixAudio} from './mix.mjs';
import {durationSeconds} from '../src/rules.mjs';

function run(command, args) {
  const child = spawnSync(command, args, {stdio: 'inherit'});
  if (child.error) throw child.error;
  if (child.status !== 0) process.exit(child.status ?? 1);
}

const [mode, first, second, third] = process.argv.slice(2);
const instrumental = first === '--music';
const [voice, music, effects] = instrumental ? [undefined, second, third] : [first, second, third];
if (!['preview', 'full'].includes(mode) || (first && !music) || (mode === 'full' && !voice)) {
  throw new Error('Uso: npm run preview -- --music trilha.wav [efeitos.wav], npm run preview -- voz.wav trilha.wav [efeitos.wav] ou npm run render -- voz.wav trilha.wav [efeitos.wav]');
}
for (const file of [voice, music, effects].filter(Boolean)) accessSync(file);
const episode = JSON.parse(readFileSync('data/ep01.json', 'utf8'));
const duration = durationSeconds(episode.scenes);
const prefix = `out/ep01-${episode.cut}-${mode}${instrumental ? '-trilha' : voice ? '-locucao' : ''}`;
mkdirSync('out', {recursive: true});
const require = createRequire(import.meta.url);
const cliManifestPath = require.resolve('@remotion/cli/package.json');
const cliManifest = require(cliManifestPath);
const cli = resolve(dirname(cliManifestPath), cliManifest.bin.remotion);
const chromium = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
run(process.execPath, [cli,
  'render', 'src/index.jsx', 'AsProvacoes', `${prefix}-imagem.mp4`,
  ...(chromium ? ['--browser-executable', chromium] : []),
  '--concurrency', process.env.RENDER_CONCURRENCY ?? '2',
  '--codec', 'h264', '--pixel-format', 'yuv420p', '--x264-preset', 'fast',
  '--scale', mode === 'preview' ? '0.5' : '1',
  '--crf', mode === 'preview' ? '22' : '17', '--muted', '--log', 'warn'
]);

if (music) {
  mixAudio(run, {
    video: `${prefix}-imagem.mp4`, output: `${prefix}-imagem-mix.mp4`, duration, voice, music, effects
  });
  renameSync(`${prefix}-imagem-mix.mp4`, `${prefix}.mp4`);
} else {
  run('ffmpeg', [
    '-hide_banner', '-loglevel', 'warning', '-y', '-i', `${prefix}-imagem.mp4`,
    '-c', 'copy', '-movflags', '+faststart', `${prefix}.mp4`
  ]);
}
const srtTime = (seconds) => new Date(Math.round(seconds*1000)).toISOString().slice(11,23).replace('.', ',');
let offset = 0;
let index = 0;
const subtitles = [];
for (const scene of episode.scenes) {
  for (const [start,end,text] of scene.cues) {
    subtitles.push(`${++index}\n${srtTime(start+offset)} --> ${srtTime(end+offset)}\n${text}\n`);
  }
  offset += scene.seconds;
}
writeFileSync(`${prefix}.srt`, subtitles.join('\n'));
run('ffmpeg', ['-hide_banner', '-v', 'error', '-xerror', '-i', `${prefix}.mp4`, '-f', 'null', '-']);
run('ffprobe', [
  '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,channels:format=duration,size',
  '-of', 'json', `${prefix}.mp4`
]);
