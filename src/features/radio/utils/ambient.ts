// A seamless noise bed with a slowly modulated pair of tones for the two drones.
export function atmosphere(context: AudioContext, preset: string, output: AudioNode) {
  const noise = context.createBuffer(1, context.sampleRate * 8, context.sampleRate)
  const samples = noise.getChannelData(0)
  let value = 0
  for (let i = 0; i < samples.length; i++) {
    value = (value + 0.04 * (Math.random() - 0.5)) / 1.02
    samples[i] = value * Math.min(1, i / 800, (samples.length - i) / 800)
  }
  const bed = context.createBufferSource()
  bed.buffer = noise
  bed.loop = true
  bed.connect(output)
  const nodes: AudioScheduledSourceNode[] = [bed]
  if (preset !== 'brown') {
    const mix = context.createGain()
    mix.gain.value = 0.045
    mix.connect(output)
    const lfo = context.createOscillator()
    lfo.frequency.value = preset === 'engine' ? 0.6 : 0.06
    const depth = context.createGain()
    depth.gain.value = 0.014
    lfo.connect(depth).connect(mix.gain)
    nodes.push(lfo)
    for (const hz of preset === 'engine' ? [55, 110.5] : [146.83, 220]) {
      const tone = context.createOscillator()
      tone.frequency.value = hz
      tone.connect(mix)
      nodes.push(tone)
    }
  }
  nodes.forEach(node => node.start())
  return () => nodes.forEach(node => { node.stop(); node.disconnect() })
}
