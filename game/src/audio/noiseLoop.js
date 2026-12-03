// One second of white noise, looping: the raw hiss that the squeal, the scrape and the thumps are filtered from.
let shared = null;

export function noiseLoop(ctx) {
  if (!shared || shared.sampleRate !== ctx.sampleRate) {
    shared = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = shared.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = shared;
  source.loop = true;
  source.start();
  return source;
}
