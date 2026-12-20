import React, { useState, useEffect } from 'react'
import GameCanvas from './components/GameCanvas'
import GameControls from './components/GameControls'
import { createBus } from './game/EventBus'
import { levels, unlock } from './game/config/levelConfig'
import { load, persist } from './services/StorageService'
import { enable, melody, note, suspend } from './services/AudioService'
import Menu from './components/Menu'

export default function App() {
  const [save, setSave] = useState(load)
  const [failed, warn] = useState(false)
  useEffect(() => warn(!persist(save)), [save])
  const [screen, show] = useState('Home')
  const [session, setSession] = useState(() => ({ bus: createBus(), id: 0 }))
  const { bus, id } = session
  const [hud, update] = useState({})
  const [state, status] = useState('loading')
  useEffect(() => {
    if (save.music && state === 'running' && screen === 'Play') return melody()
  }, [save.music, state, screen])
  useEffect(() => {
    function back(event) {
      if (screen === 'Home') return
      event.preventDefault()
      if (screen !== 'Play') show('Home')
      else if (state === 'running' || state === 'paused') bus.emit('toggle')
      else if (state === 'won' || state === 'lost') start()
    }
    function background() {
      suspend()
      bus.emit('toggle', 'pause')
    }
    function visibility() {
      if (document.hidden) background()
    }
    window.addEventListener('shadow-back', back)
    window.addEventListener('shadow-background', background)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      window.removeEventListener('shadow-back', back)
      window.removeEventListener('shadow-background', background)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [bus, screen, state, id, save])
  useEffect(
    () =>
      bus.on('sound', (hz) => {
        if (save.sound) note(hz)
      }),
    [bus, save.sound],
  )
  // Changing the canvas key and bus together isolates late events from the previous run.
  function start(level) {
    const bus = Object.assign(createBus(), {
      level,
      unlocked: save.unlocked,
      upgrades: save.upgrades,
    })
    setSession({ bus, id: id + 1 })
    update({})
    status('loading')
    show(level ? 'Play' : 'Home')
  }
  useEffect(() => bus.on('hud', update), [bus])
  useEffect(
    () =>
      // Bank rewards only on a terminal result. Restart and Home discard the current attempt.
      bus.on('finish', ({ result, score, coins }) => {
        const won = result === 'won'
        setSave((old) => ({
          ...old,
          best: Math.max(old.best, score),
          records: old.records.map((best, i) =>
            i + 1 === bus.level ? Math.max(best, score) : best,
          ),
          coins: old.coins + coins,
          unlocked: won
            ? Math.max(old.unlocked, unlock(bus.level))
            : old.unlocked,
          completed: won
            ? [...new Set([...old.completed, bus.level])]
            : old.completed,
        }))
      }),
    [bus],
  )
  const level = levels[bus.level - 1]
  const playing = screen === 'Play'
  return (
    <main
      onPointerDown={() => {
        enable()
        if (save.sound) note(495, 0.07)
      }}
    >
      {failed && (
        <small style={{ position: 'absolute', bottom: 0, zIndex: 4 }}>
          Local saves unavailable
        </small>
      )}
      <GameCanvas key={id} bus={bus} onState={status} />
      {!playing ? (
        <Menu {...{ screen, show, start, save, setSave }} />
      ) : (
        <>
          <div className="hud">
            <strong aria-label={hud.lives + ' lives'}>
              {'♥'.repeat(hud.lives ?? 3)}
              <span>{'♡'.repeat(3 - (hud.lives ?? 3))}</span>
            </strong>
            <div>
              {bus.level} · {level.name}
              <small>
                {bus.level === 5
                  ? 'Defeat the Eclipse King'
                  : level.goal - (hud.kills || 0) + ' enemies left'}
              </small>
            </div>
            <div>
              {hud.score || 0} pts{' '}
              <small>
                ◈{' '}
                {save.coins +
                  (state === 'running' || state === 'paused'
                    ? hud.coins || 0
                    : 0)}{' '}
                gold
              </small>
            </div>
            <button aria-label="Pause" onClick={() => bus.emit('toggle')}>
              Ⅱ
            </button>
          </div>
          {state === 'running' && (
            <GameControls bus={bus} hud={hud} left={save.leftHand} />
          )}
          {state === 'running' &&
          (hud.combo ||
            hud.punchDamage ||
            hud.aiming ||
            (bus.level === 1 && hud.time < 5)) ? (
            <div className="hint" role="status">
              {hud.combo
                ? 'Combo · +25% damage'
                : hud.punchDamage
                  ? `Punch hit · −${hud.punchDamage} HP · ${hud.hitHp}/${hud.hitMax} left`
                  : hud.aiming
                    ? hud.punch
                      ? 'Punch queued · Recharging'
                      : 'Punch queued · Aim your shadow at a foe'
                    : 'Drag the lantern to aim your shadow · Hold Punch to attack'}
            </div>
          ) : null}
          {['paused', 'won', 'lost'].includes(state) && (
            <section>
              <article>
                <h2>
                  {state === 'paused'
                    ? 'Paused'
                    : state === 'lost'
                      ? 'Game over'
                      : bus.level === 5
                        ? 'Eclipse King defeated'
                        : 'Level complete'}
                </h2>
                <p>
                  {hud.score} pts · {hud.coins} gold · {hud.kills} defeated ·{' '}
                  {Math.floor(hud.time || 0)}s
                </p>
                {state === 'won' && hud.lives === 3 && (
                  <p>Flawless · +200 pts</p>
                )}
                {state === 'paused' && (
                  <button onClick={() => bus.emit('toggle')}>Resume</button>
                )}
                {state === 'won' && bus.level < 5 && (
                  <button onClick={() => start(bus.level + 1)}>
                    Next level
                  </button>
                )}
                <button onClick={() => start(bus.level)}>Restart</button>
                <button onClick={() => start()}>Home</button>
              </article>
            </section>
          )}
        </>
      )}
    </main>
  )
}
