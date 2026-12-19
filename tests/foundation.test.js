import { expect, it, vi } from 'vitest'
import { createBus } from '../src/game/EventBus'
import { world } from '../src/game/config/gameConstants'

it('isolates games and removes listeners on teardown', () => {
  const bus = createBus()
  const listener = vi.fn()
  const remove = bus.on('state', listener)
  createBus().emit('state', 'paused')
  bus.emit('state', 'running')
  remove()
  bus.emit('state', 'paused')
  expect(listener).toHaveBeenCalledExactlyOnceWith('running')
})

it('starts the player above the platform in a landscape world', () => {
  expect(world.width / world.height).toBe(16 / 9)
  expect(world.spawnY + 50).toBeLessThan(world.floor)
  expect(world.floor).toBeLessThan(world.height)
})
