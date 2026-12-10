export function mixAudio(run, {video, output, duration, voice, music, effects}) {
  const [fadeIn, fadeOut] = [0.7, 1.5];
  const fit = `aresample=48000,aformat=channel_layouts=stereo,apad,atrim=duration=${duration}`;
  const channels = [
    `[1:a]${fit},asplit=2[voice][key]`,
    `[2:a]${fit},volume=-12dB,afade=t=in:d=${fadeIn},afade=t=out:st=${duration-fadeOut}:d=${fadeOut}[music]`,
    '[music][key]sidechaincompress=threshold=0.025:ratio=8:attack=55:release=360[ducked]'
  ];
  if (effects) channels.push(`[3:a]${fit},volume=-10dB[effects]`);
  channels.push(`[voice][ducked]${effects ? '[effects]' : ''}amix=inputs=${effects ? 3 : 2}:normalize=0,alimiter=limit=0.85:level=false:latency=true[mix]`);
  const inputs = [video, voice, music, ...(effects ? [effects] : [])].flatMap((file) => ['-i',file]);
  run('ffmpeg', [
    '-hide_banner', '-loglevel', 'warning', '-y', ...inputs, '-filter_complex', channels.join(';'),
    '-map', '0:v:0', '-map', '[mix]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
    '-movflags', '+faststart', output
  ]);
}
