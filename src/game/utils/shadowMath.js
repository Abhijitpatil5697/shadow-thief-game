import { world, projection as p } from '../config/gameConstants'
export function project(x, light, scale = 1, altitude = 0) {
  if (
    ![x, light?.x, light?.y, scale, altitude].every(Number.isFinite) ||
    x < 0 ||
    x > world.width
  )
    return []
  const dx = x - light.x
  // Project the feet away from the light while keeping the silhouette on the bridge.
  // Limit parallax at low lantern heights and leave room for a visible shadow.
  const height = Math.max(0, altitude)
  const clearance = Math.max(1, world.floor - light.y)
  const sign = dx < 0 ? -1 : 1
  const room = sign < 0 ? x : world.width - x
  const offset = Math.min(
    Math.max(0, room - p.min),
    p.max / 2,
    (Math.abs(dx) * height) / clearance,
  )
  const start = x + sign * offset
  // Clamp the denominator when the airborne head reaches or passes the light height.
  const length = Math.min(
    p.max,
    Math.max(
      p.min,
      ((Math.abs(dx) * p.height) / Math.max(1, clearance - p.height - height)) *
        scale,
    ),
  )
  const end = Math.max(0, Math.min(world.width, start + sign * length))
  // Each pair is a fraction along the shadow and a depth in pixels on the bridge.
  return [
    [0, 0],
    [0.22, 5],
    [0.5, 3],
    [0.72, 9],
    [0.88, 6],
    [1, 16],
    [0.91, 28],
    [0.73, 26],
    [0.54, 34],
    [0.3, 21],
    [0, 10],
  ].map(([t, y]) => ({ x: start + (end - start) * t, y: world.floor + y }))
}

// Project the exact joint sample used by the body renderer into the ground lane.
// Heights follow the light axis. Lateral motion separates the limbs in depth.
export function projectPose(joints, polygon) {
  const start = polygon[0].x,
    span = polygon[5].x - start
  return joints.map(([dx, h]) => [
    Math.max(0, Math.min(world.width, start + (span * h) / 100 + dx * 0.72)),
    world.floor + 17 + dx * 0.22 - h * 0.035,
  ])
}
