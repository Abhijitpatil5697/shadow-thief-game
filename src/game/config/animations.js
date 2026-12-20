// Phase lengths in seconds. Combat and rendering sample the same clock.
export const strikes = {
  punch: {
    windup: 0.12,
    active: 0.14,
    recovery: 0.16,
    extension: 24,
    knockback: 30,
  },
  kick: {
    windup: 0.14,
    active: 0.15,
    recovery: 0.16,
    extension: 54,
    knockback: 46,
  },
  jumpKick: {
    windup: 0.1,
    active: 0.2,
    recovery: 0.15,
    extension: 72,
    knockback: 55,
  },
  blade: {
    windup: 0.18,
    active: 0.19,
    recovery: 0.18,
    extension: 100,
    knockback: 42,
  },
  blast: {
    windup: 0.23,
    active: 0.25,
    recovery: 0.17,
    extension: 185,
    knockback: 68,
  },
}
export const motion = {
  walkTime: 0.18,
  walkSpeed: 210,
  dodgeTime: 0.32,
  dodgeSpeed: 550,
  dodgeCooldown: 1.5,
  hurt: 0.26,
  guard: 0.32,
  ending: 1.1,
  comboWindow: 0.32,
  comboBonus: 1.25,
}
export const clips = {
  idle: 1.6,
  walk: 0.58,
  run: 0.36,
  jump: 0.5,
  fall: 0.5,
  land: 0.16,
  shield: motion.guard,
  dodge: motion.dodgeTime,
  hurt: motion.hurt,
  death: motion.ending,
  victory: motion.ending,
  ...Object.fromEntries(
    Object.entries(strikes).map(([k, a]) => [
      k,
      a.windup + a.active + a.recovery,
    ]),
  ),
}
