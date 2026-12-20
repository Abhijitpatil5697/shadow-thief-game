export const enemies = {
  Hunter: { hp: 60, speed: 88, windup: 1.25, size: 76, color: 0xe15aa5 },
  Runner: { hp: 40, speed: 162, windup: 0.8, size: 60, color: 0xff753f },
  Giant: {
    hp: 150,
    speed: 55,
    windup: 1.7,
    size: 120,
    color: 0x936aff,
    resistance: 0.2,
  },
  King: {
    range: 74,
    hp: 300,
    speed: 118,
    windup: 1.1,
    size: 144,
    color: 0xffbe49,
  },
}
export const ai = {
  spawn: 0.6,
  idle: 0.2,
  recover: 1.6,
  hurt: 0.32,
  range: 34,
  active: 0.16,
}
