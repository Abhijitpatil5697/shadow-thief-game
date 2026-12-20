import React from 'react'
import { powers } from '../game/config/powers'
export default function GameControls({ bus, hud, left }) {
  const controls = {
    left: { key: 'A' },
    right: { key: 'D' },
    jump: { key: 'W' },
    dodge: { key: 'Shift' },
    ...powers,
  }
  return (
    <footer
      data-action={hud.action}
      data-phase={hud.combatPhase}
      className={left ? 'reverse' : ''}
    >
      {Object.entries(controls).map(([key, p]) =>
        p.level > bus.unlocked ? null : (
          <button
            key={key}
            aria-label={key}
            data-phase={key === 'jump' ? hud.phase : undefined}
            aria-disabled={
              key === 'jump' && ['jump', 'fall'].includes(hud.phase)
            }
            className={
              hud.active?.[key]
                ? 'active'
                : key === 'punch' && hud.punchReady && !hud.punch
                  ? 'ready'
                  : ''
            }
            onPointerDown={(e) => {
              // Keep releases paired with their original button even if a finger slides away.
              e.currentTarget.setPointerCapture(e.pointerId)
              bus.emit('control', [e.pointerId, key])
            }}
            onLostPointerCapture={(e) => bus.emit('control', [e.pointerId])}
          >
            {key === 'left' ? '◀' : key === 'right' ? '▶' : key}
            <small>
              {hud[key]
                ? Math.ceil(hud[key]) + 's'
                : key === 'punch' && hud.punchReady
                  ? 'Hit now'
                  : p.key}
            </small>
          </button>
        ),
      )}
    </footer>
  )
}
