import { motion, strikes, clips } from '../config/animations'

// A single action owns the body. Shield protection and other buffs are independent.
export function interrupt(run, name) {
  run.joints = null
  run.projected = null
  run.impacts = []
  run.action = null
  run.attack = 0
  run.hit.clear()
  run.buffer = null
  run.punchQueued = false
  run.chain = null
  run.reaction = name
  run.reactionTime = 0
  run.dodge = 0
  if (run.move) run.active[run.move] = 0
}
export function locomotion(r, dt, keys, phase) {
  r.phase = phase
  if (r.reaction) {
    r.reactionTime += dt
    if (r.reactionTime >= motion.hurt) r.reaction = null
  }
  r.dodge = Math.max(0, r.dodge - dt)
  r.cool.dodge = Math.max(0, (r.cool.dodge || 0) - dt)
  const dir = Number(keys.has('right')) - Number(keys.has('left'))
  if (!r.action && !r.reaction && !r.dodge) r.facing = dir || r.facing
  if (
    keys.has('dodge') &&
    !r.cool.dodge &&
    !r.reaction &&
    !r.action &&
    phase === 'ground'
  ) {
    r.dodge = motion.dodgeTime
    r.cool.dodge = motion.dodgeCooldown
    r.dodgeDir = dir || -r.facing
  }
  r.walkTime = dir ? r.walkTime + dt : 0
  r.state = dir ? (r.walkTime < motion.walkTime ? 'walk' : 'run') : 'idle'
  if (r.reaction) return 0
  if (r.dodge) return r.dodgeDir * motion.dodgeSpeed
  return dir * (r.state === 'walk' ? motion.walkSpeed : r.speed)
}
export function sample(r) {
  const a = r.action
  if (a) {
    const { windup, active, recovery } = strikes[a.clip]
    const t = a.time
    a.phase =
      t < windup ? 'windup' : t < windup + active ? 'active' : 'recovery'
    const progress =
      a.phase === 'windup'
        ? t / windup
        : a.phase === 'active'
          ? (t - windup) / active
          : (t - windup - active) / recovery
    return {
      name: a.clip,
      phase: a.phase,
      progress,
      frame: t / clips[a.clip],
      facing: a.facing,
      combo: a.combo,
    }
  }
  let name = r.phase === 'ground' ? r.state : r.phase
  if (r.lastPose !== name) {
    r.lastPose = name
    r.poseStart = r.time
  }
  let t = r.time - r.poseStart
  if (['idle', 'walk', 'run'].includes(name)) t %= clips[name]
  if (r.shield > 0 && r.guardTime < motion.guard) {
    name = 'shield'
    t = r.guardTime
  }
  if (r.dodge) {
    name = 'dodge'
    t = motion.dodgeTime - r.dodge
  }
  if (r.reaction) {
    name = r.reaction
    t = r.reactionTime
  }
  const progress = Math.min(1, t / clips[name])
  return { name, phase: 'pose', progress, frame: progress, facing: r.facing }
}
