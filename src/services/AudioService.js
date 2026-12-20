let audio
// Called from a user gesture so browsers can start or resume the shared audio context.
export function enable() {
  if (!window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume().catch(() => {})
}
export function note(hz, duration = 0.18) {
  if (!audio || audio.state !== 'running') return
  const wave = audio.createOscillator(),
    gain = audio.createGain()
  wave.frequency.value = hz
  gain.gain.value = 0.06
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration)
  wave.connect(gain).connect(audio.destination)
  wave.start()
  wave.stop(audio.currentTime + duration)
}
export function melody() {
  let i = 0
  const song = [147, 220, 294, 330, 349, 294, 220, 196]
  const id = setInterval(() => note(song[i++ % song.length], 1.6), 800)
  return () => clearInterval(id)
}

export function suspend() {
  if (audio?.state === 'running') audio.suspend().catch(() => {})
}
