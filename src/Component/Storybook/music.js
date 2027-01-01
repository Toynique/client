// An original music-box tune for the storybook, played by the browser itself: no audio file to download.
const NOTE = { C3: 130.81, F3: 174.61, G3: 196, A3: 220, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, D6: 1174.66, E6: 1318.51 }
const STEP = 0.3 // seconds per eighth note, an easy skipping pace

// Eight bars of eight steps; "-" is a rest.
const MELODY = `E5 - G5 A5 G5 - E5 - D5 - E5 G5 E5 - C5 - A5 - C6 A5 G5 - E5 - D5 E5 D5 C5 D5 - - -
  E5 - G5 A5 C6 - A5 - G5 - A5 C6 D6 - C6 - E6 - D6 C6 A5 - G5 - E5 D5 E5 D5 C5 - - -`.split(/\s+/)
const BASS = ['C3', 'C3', 'F3', 'G3', 'C3', 'A3', 'F3', 'C3']

export default function createTune(onSound = () => {}) {
  let context, master, timer, step = 0, next = 0

  const ring = (frequency, at, length, level) => {
    // A bright overtone that dies quickly over a softer body gives the chime.
    for (const [ratio, volume, decay] of [[1, level, length], [3, level * 0.18, length * 0.35]]) {
      const tone = context.createOscillator(), gain = context.createGain()
      tone.type = 'sine'
      tone.frequency.value = frequency * ratio
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(volume, at + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + decay)
      tone.connect(gain).connect(master)
      tone.start(at)
      tone.stop(at + decay + 0.05)
    }
  }

  const schedule = () => {
    // After a stall (a sleeping tab), carry on from now instead of playing the missed notes at once.
    if (next < context.currentTime) next = context.currentTime + 0.05
    while (next < context.currentTime + 0.4) {
      const at = step % MELODY.length
      if (MELODY[at] !== '-') ring(NOTE[MELODY[at]], next, 1.4, 0.16)
      if (at % 4 === 0) ring(NOTE[BASS[Math.floor(at / 8)]], next, 1.1, 0.12)
      else if (at % 2 === 0) ring(NOTE[BASS[Math.floor(at / 8)]] * 2, next, 0.5, 0.05)
      step += 1
      next += STEP
    }
  }

  return {
    // Must first be called from a tap or click, or the browser keeps it silent.
    start() {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) return false
      if (!context) {
        context = new Audio()
        master = context.createGain()
        master.connect(context.destination)
        context.onstatechange = () => onSound(context?.state === 'running')
      }
      context.resume?.()
      onSound(context.state === 'running')
      if (timer) return true
      master.gain.cancelScheduledValues(context.currentTime)
      master.gain.setValueAtTime(0.7, context.currentTime)
      next = context.currentTime + 0.05
      schedule()
      timer = setInterval(schedule, 100)
      return true
    },
    stop() {
      if (!timer) return
      clearInterval(timer)
      timer = undefined
      master.gain.cancelScheduledValues(context.currentTime)
      master.gain.setTargetAtTime(0, context.currentTime, 0.08)
    },
    // A little sparkle as a page turns.
    turn() {
      if (!timer || context.state !== 'running') return
      for (const [i, note] of ['G5', 'C6', 'E6'].entries()) ring(NOTE[note], context.currentTime + 0.02 + i * 0.07, 0.6, 0.07)
    },
    close() {
      this.stop()
      context?.close?.()
      context = undefined
    }
  }
}
