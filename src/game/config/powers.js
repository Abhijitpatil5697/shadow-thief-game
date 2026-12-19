// Times are seconds. The key label is for display. InputSystem maps keyboard codes.
export const powers = {
  punch: {
    level: 1,
    key: 'Space',
    reach: 92,
    damage: 20,
    duration: 0.42,
    cooldown: 3,
  },
  shield: { level: 1, key: 'F', duration: 3, cooldown: 10 },
  kick: { level: 2, key: 'Z', damage: 30, duration: 0.45, cooldown: 4 },
  flash: { level: 2, key: 'X', duration: 2, cooldown: 12 },
  blade: { level: 3, key: 'C', damage: 50, duration: 0.55, cooldown: 6 },
  shrink: { level: 3, key: 'V', duration: 3, cooldown: 9 },
  blast: { level: 4, key: 'B', damage: 75, duration: 0.65, cooldown: 8 },
  freeze: { level: 5, key: 'N', duration: 4, cooldown: 10 },
}
