export function mixAudio(run, {video, output, duration, voice, music, effects}) {
  const fadeIn = 0.7;
  const fadeOut = 1.5;
  const fit = `aresample=48000,aformat=channel_layouts=stereo,apad,atrim=duration=${duration}`;
  const audio = [music, voice, effects].filter(Boolean);
  const channels = [
    `[1:a]${fit},volume=${voice ? -12 : -5}dB,afade=t=in:d=${fadeIn},afade=t=out:st=${duration-fadeOut}:d=${fadeOut}[music]`
  ];
  if (voice) {
    channels.push(
      `[2:a]${fit},asplit=2[voice][key]`,
      '[music][key]sidechaincompress=threshold=0.025:ratio=8:attack=55:release=360[ducked]'
    );
  }
  if (effects) channels.push(`[${audio.length}:a]${fit},volume=-10dB[effects]`);
  const source = `${voice ? '[voice][ducked]' : '[music]'}${effects ? '[effects]' : ''}`;
  const sum = audio.length > 1 ? `amix=inputs=${audio.length}:normalize=0,` : '';
  const normalize = voice ? `,loudnorm=I=-17:TP=-1.5:LRA=9,aresample=48000,atrim=duration=${duration}` : '';
  channels.push(`${source}${sum}alimiter=limit=0.85:level=false:latency=true${normalize}[mix]`);

  run('ffmpeg', [
    '-hide_banner', '-loglevel', 'warning', '-y',
    ...[video, ...audio].flatMap((file) => ['-i', file]),
    '-filter_complex', channels.join(';'), '-map', '0:v:0', '-map', '[mix]',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', output
  ]);
}
