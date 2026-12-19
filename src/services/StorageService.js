import { levels } from '../game/config/levelConfig'
import { powers } from '../game/config/powers'
const key = 'shadow-thief'
const count = (x) => (Number.isSafeInteger(x) && x >= 0 ? x : 0)
export function validate(data) {
  const v =
    data &&
    typeof data === 'object' &&
    (!data.version || data.version === 1 || data.version === 2)
      ? data
      : {}
  // Read legacy field names here so the rest of the game only handles the current schema.
  const unlocked = Math.max(
    1,
    Math.min(levels.length, count(v.unlocked ?? v.unlockedLevel)),
  )
  // Derive access from progress and retain upgrade ranks only for unlocked powers.
  const abilities = Object.keys(powers).filter(
    (k) => powers[k].level <= unlocked,
  )
  const upgrades = Object.fromEntries(
    abilities.map((k) => [k, Math.min(3, count(v.upgrades?.[k]))]),
  )
  const completed = Array.isArray(v.completed)
    ? [...new Set(v.completed.filter((i) => count(i) && i <= unlocked))]
    : []
  return {
    version: 2,
    unlocked,
    completed,
    abilities,
    upgrades,
    records: levels.map((_, i) => count(v.records?.[i])),
    best: count(v.best ?? v.highScore),
    coins: count(v.coins ?? v.totalCoins),
    music: v.music === true,
    sound: v.sound !== false,
    leftHand: v.leftHand === true,
  }
}
export function load() {
  try {
    return validate(JSON.parse(localStorage.getItem(key)))
  } catch {
    return validate()
  }
}
export function persist(save) {
  try {
    localStorage.setItem(key, JSON.stringify(validate(save)))
    return true
  } catch {
    return false
  }
}
