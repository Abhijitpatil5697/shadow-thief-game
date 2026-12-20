import privacy from '../../docs/PRIVACY_POLICY.md?raw'
import { validate } from '../services/StorageService'
import React from 'react'
import { levels } from '../game/config/levelConfig'
import { powers } from '../game/config/powers'

export default function Menu({ screen, show, start, save, setSave }) {
  if (screen === 'Home')
    return (
      <div className="home">
        <small>✦　 Steal Your Own Shadow　 ✦</small>
        <h1>Shadow Thief</h1>
        <p>Your Shadow Is Your Weapon. Your Shadow Is Your Weakness.</p>
        <button className="gold" onClick={() => start(save.unlocked)}>
          {save.unlocked === 1 ? 'Play' : 'Continue'}　 ▸
        </button>
        <nav>
          {['Levels', 'Shadow powers', 'How to play', 'Settings'].map(
            (title) => (
              <button key={title} onClick={() => show(title)}>
                {title}
              </button>
            ),
          )}
        </nav>
        <small>
          Best　{save.best}　　 ◈　{save.coins} gold
        </small>
      </div>
    )
  return (
    <section>
      <article>
        <h2>{screen}</h2>
        {screen === 'Levels' &&
          levels.map(({ name, place }, i) => (
            <button
              className="row"
              key={name}
              disabled={i >= save.unlocked}
              onClick={() => start(i + 1)}
            >
              {i + 1}　{name}{' '}
              <small>
                {place}{' '}
                {save.records[i] > 0 ? ' · ' + save.records[i] + ' pts ' : ''}
                {save.completed.includes(i + 1)
                  ? '✓'
                  : i >= save.unlocked
                    ? ' · Locked'
                    : ''}
              </small>
            </button>
          ))}
        {screen === 'How to play' && (
          <>
            <p>
              Move with A / D or arrows. Jump with W, ↑ or Jump. Your shadow
              stays vulnerable. Drag the lantern or use Q / E. Your shadow
              stretches away from the light. Lower the lantern for more reach.
            </p>
            <p>
              Cover enemies with your shadow and hold Space to punch. When the
              red warning appears, move your shadow away or shield with F. Only
              shadow hits cost hearts.
            </p>
            <p>
              Shift or Dodge sidesteps. From level 2, chain Punch and Kick (Z),
              or kick in the air. Walk over coins. Clear the wave to bank
              remaining drops. Escape pauses. On phones hold the arrows and
              power buttons together. The moving lantern accepts small
              corrections.
            </p>
          </>
        )}
        {screen === 'Privacy policy' &&
          privacy
            .trim()
            .split('\n\n')
            .slice(1)
            .map((part) =>
              part.startsWith('## ') ? (
                <h3 key={part}>{part.slice(3)}</h3>
              ) : (
                <p key={part}>{part}</p>
              ),
            )}
        {screen === 'Settings' && (
          <>
            <button
              onClick={() => {
                if (window.confirm('Erase all progress, coins and settings?'))
                  setSave(validate())
              }}
            >
              Reset progress
            </button>
            <button onClick={() => show('Privacy policy')}>
              Privacy policy
            </button>
            {Object.entries({
              music: 'Music',
              sound: 'Sound effects',
              leftHand: 'Left-handed powers',
            }).map(([k, label]) => (
              <button
                className="row"
                key={k}
                onClick={() => setSave({ ...save, [k]: !save[k] })}
              >
                {label}
                <small>{save[k] ? 'On' : 'Off'}</small>
              </button>
            ))}
          </>
        )}
        {screen === 'Shadow powers' && (
          <>
            <p>Spend 3 gold for 5% shorter cooldowns per rank.</p>
            <div className="grid">
              {Object.entries(powers).map(([k, p]) => {
                const rank = save.upgrades[k] || 0,
                  locked = save.unlocked < p.level
                return (
                  <button
                    key={k}
                    disabled={locked || save.coins < 3 || rank >= 3}
                    onClick={() =>
                      setSave({
                        ...save,
                        coins: save.coins - 3,
                        upgrades: { ...save.upgrades, [k]: rank + 1 },
                      })
                    }
                  >
                    {k} · {p.key}{' '}
                    <small>
                      {p.damage
                        ? p.damage + ' damage'
                        : {
                            freeze: 'Stop light',
                            flash: 'Stun foes',
                            shrink: 'Short shadow',
                            shield: 'Block hits',
                          }[k] +
                          ' ' +
                          p.duration +
                          's'}{' '}
                      · {locked ? 'Level ' + p.level : 'Rank ' + rank}
                    </small>
                  </button>
                )
              })}
            </div>
          </>
        )}
        <button className="back" onClick={() => show('Home')}>
          ‹ Back
        </button>
      </article>
    </section>
  )
}
