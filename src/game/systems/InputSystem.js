const keys = {
  ShiftLeft: 'dodge',
  ShiftRight: 'dodge',
  KeyW: 'jump',
  ArrowUp: 'jump',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  KeyQ: 'west',
  KeyE: 'east',
  Space: 'punch',
  KeyF: 'shield',
  KeyZ: 'kick',
  KeyX: 'flash',
  KeyC: 'blade',
  KeyV: 'shrink',
  KeyB: 'blast',
  KeyN: 'freeze',
}
// held tracks each physical input separately. pressed preserves short taps between frames.
export function listen(bus, held, pressed) {
  const down = (e) => {
    if (e.code === 'Escape' && !e.repeat) bus.emit('toggle')
    if (keys[e.code] && e.target.tagName !== 'INPUT') {
      e.preventDefault()
      if (!e.repeat) {
        held.set(e.code, keys[e.code])
        pressed.add(keys[e.code])
      }
    }
  }
  const up = (e) => held.delete(e.code)
  const clear = () => held.clear()
  const off = bus.on('control', ([id, key]) =>
    key ? (pressed.add(key), held.set(id, key)) : held.delete(id),
  )
  const handlers = { keydown: down, keyup: up, blur: clear }
  for (const [name, fn] of Object.entries(handlers))
    window.addEventListener(name, fn)
  return () => {
    off()
    for (const [name, fn] of Object.entries(handlers))
      window.removeEventListener(name, fn)
  }
}
