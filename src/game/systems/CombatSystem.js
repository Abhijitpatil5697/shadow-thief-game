import { powers } from '../config/powers'
import { motion, strikes, clips } from '../config/animations'
import { pose } from '../art/rig'
import { projectPose } from '../utils/shadowMath'
import { sample } from './AnimationSystem'
import { overlaps } from '../utils/collisionUtils'
import { world } from '../config/gameConstants'
import { ai } from '../config/enemies'

const powerEntries = Object.entries(powers)
const clamp = (x) => Math.max(0, Math.min(world.width, x))
const alternate = (a, b) =>
  (a === 'punch' && b === 'kick') || (a === 'kick' && b === 'punch')

// Every damaging area is a visible strip of energized shadow, including the
// short sweep around the projected feet. There is no player-body damage path.
export function attackGeometry(shadows, clip, progress, projected) {
  const { extension } = strikes[clip]
  const extra = extension * (clip === 'blast' ? progress : 1)
  return shadows.map((points, i) => {
    const root = points[0].x,
      tip = points[5].x
    const reach = clip === 'punch' ? powers.punch.reach : 0
    const end = tip + Math.sign(tip - root) * extra
    const tipIndex =
      clip === 'blade' ? 13 : clip === 'kick' || clip === 'jumpKick' ? 7 : 3
    const limb = projected?.[i][tipIndex][0] ?? root
    const left = clamp(Math.min(root - reach, end, limb)),
      right = clamp(Math.max(root + reach, end, limb))
    const y = world.floor + 16
    return [
      { x: left, y },
      { x: root, y: y - 11 },
      { x: right, y },
      { x: root, y: y + 14 },
    ]
  })
}
const touches = (geometry, e) => overlaps(geometry, e.x, e.size * 0.38)
export function damageFor(key, resistance, combo) {
  return Math.round(
    powers[key].damage * (1 - resistance) * (combo ? motion.comboBonus : 1),
  )
}
function begin(r, key) {
  const clip =
    key === 'kick' && ['jump', 'fall'].includes(r.phase) ? 'jumpKick' : key
  const combo = !!(
    r.chain &&
    r.chain.until >= r.time &&
    alternate(r.chain.key, key)
  )
  const area = attackGeometry(r.shadows, clip, 1)
  const target = r.enemies.find((e) => touches(area, e))
  const facing = Math.sign((target?.x ?? r.x) - r.x) || r.facing
  r.action = { key, clip, phase: 'windup', time: 0, facing, combo }
  r.facing = facing
  r.move = key
  r.buffer = null
  r.chain = null
  r.impacts = []
  r.hit.clear()
  if (key === 'punch') r.punchQueued = false
}
function resolve(r, e) {
  const { key, clip, combo } = r.action
  const damage = damageFor(key, e.resistance || 0, combo)
  r.hit.add(e)
  e.hp = Math.max(0, e.hp - damage)
  const side = Math.sign(e.x - r.x) || r.facing
  const hit = {
    side,
    start: r.time,
    damage,
    hp: e.hp,
    max: e.max,
    x: e.x,
    y: world.floor - e.size / 2,
    until: r.time + 1,
  }
  r.impacts.push(hit)
  if (key === 'punch') r.lastPunch = hit
  if (e.hp === 0) e.enter('DEAD')
  else {
    e.enter('HURT', ai.hurt)
    e.recoil = side
    e.x = Math.max(
      e.size / 2,
      Math.min(world.width - e.size / 2, e.x + side * strikes[clip].knockback),
    )
  }
}
export function combat(r, dt, keys) {
  r.guardTime += dt
  for (const [key, p] of powerEntries) {
    if (p.level > r.unlocked) continue
    r.cool[key] = Math.max(0, (r.cool[key] || 0) - dt)
    r.active[key] = Math.max(0, (r.active[key] || 0) - dt)
    if (p.damage || !keys.has(key) || r.cool[key] || r.reaction) continue
    r.cool[key] = p.cooldown * (1 - 0.05 * (r.upgrades[key] || 0))
    r.active[key] = p.duration
    if (key === 'shield') r.guardTime = 0
  }
  r.shield = r.active.shield
  const readyArea = attackGeometry(r.shadows, 'punch', 0)
  r.punchReady = r.enemies.some((e) => touches(readyArea, e))
  if (keys.has('punch') && !r.punchHeld && !r.reaction) r.punchQueued = true
  r.punchHeld = keys.has('punch')
  const a = r.action
  if (a) {
    a.time += dt
    const next = a.key === 'kick' ? 'punch' : 'kick'
    if (
      alternate(a.key, next) &&
      keys.has(next) &&
      powers[next].level <= r.unlocked &&
      !r.cool[next]
    )
      r.buffer = next
    if (a.time >= clips[a.clip]) {
      r.chain = { key: a.key, until: r.time + motion.comboWindow }
      r.action = null
    }
  }
  if (!r.action && !r.dodge && !r.reaction) {
    if (r.chain?.until < r.time) r.buffer = null
    const key = [r.buffer, 'punch', 'kick', 'blade', 'blast'].find(
      (k) =>
        k &&
        powers[k].level <= r.unlocked &&
        !r.cool[k] &&
        (k === r.buffer || keys.has(k) || (k === 'punch' && r.punchQueued)) &&
        (k !== 'punch' || r.punchReady),
    )
    if (key) {
      begin(r, key)
      r.cool[key] = powers[key].cooldown * (1 - 0.05 * (r.upgrades[key] || 0))
      r.active[key] = clips[r.action.clip]
    }
  }
  r.animation = sample(r)
  r.joints = pose(r.animation, r.time)
  r.projected = r.shadows.map((poly) => projectPose(r.joints, poly))
  r.attack = r.animation.phase === 'active' ? r.active[r.move] : 0
  r.attackZones = r.attack
    ? attackGeometry(
        r.shadows,
        r.action.clip,
        r.animation.progress,
        r.projected,
      )
    : []
  // One identity set spans all lights and active frames until the next activation.
  if (!r.attack) return
  for (const e of r.enemies)
    if (!r.hit.has(e) && touches(r.attackZones, e)) resolve(r, e)
}
