// Each light tuple maps to LightSource(x, type, y). Only the first accepts player input.
export const levels = [
  {
    name: 'The First Shadow',
    place: 'Dark Forest',
    goal: 3,
    wave: ['Hunter'],
    interval: 2,
    limit: 1,
    lights: [[310]],
  },
  {
    name: 'Moving Light',
    place: 'Haunted Village',
    goal: 5,
    wave: ['Hunter', 'Runner'],
    interval: 6,
    limit: 2,
    lights: [[600, 'auto']],
  },
  {
    name: 'Multiple Shadows',
    place: 'Crystal Cave',
    goal: 7,
    wave: ['Hunter', 'Runner'],
    interval: 5,
    limit: 2,
    lights: [[310], [970, 'fixed', 245]],
  },
  {
    name: 'Shadow Hunters',
    place: 'Ancient Castle',
    goal: 10,
    wave: ['Runner', 'Hunter', 'Giant'],
    interval: 3,
    limit: 3,
    margin: 320,
    lights: [[330]],
  },
  {
    name: 'Eclipse',
    place: 'Eclipse Temple',
    goal: 1,
    wave: ['King'],
    interval: 1,
    limit: 1,
    lights: [
      [480, 'auto'],
      [805, 'auto', 245],
    ],
  },
]
export function unlock(level) {
  return Math.min(level + 1, levels.length)
}
