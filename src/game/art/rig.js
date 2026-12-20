// Foot-relative joint coordinates. Positive Y points up before projection.
const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t)
const neutral = [
  0, 34, 4, 63, 15, 44, 26, 59, -9, 46, 6, 53, 16, 23, 20, 4, -12, 20, -18, 4,
]
const squat = [
  -4, 22, 10, 46, 21, 30, 30, 41, -9, 31, -20, 20, 17, 21, 21, 4, -14, 12, -24,
  4,
]
const poses = {
  punch: [
    [-6, 32, -9, 62, -23, 43, -5, 54, 12, 49, 23, 65],
    [
      7, 32, 20, 60, 43, 61, 69, 63, 1, 43, 19, 50, 24, 24, 29, 4, -9, 16, -29,
      4,
    ],
  ],
  kick: [
    [
      0, 39, 6, 64, 16, 45, 30, 60, -10, 49, 1, 59, 22, 47, 9, 27, -4, 21, -8,
      4,
    ],
    [
      -2, 39, -15, 65, -1, 49, 13, 66, -30, 52, -39, 36, 27, 49, 58, 60, 0, 20,
      -9, 4,
    ],
  ],
  jumpKick: [
    [
      0, 39, 3, 68, 15, 50, 25, 62, -13, 48, -23, 38, 18, 55, 8, 30, -11, 28,
      -27, 41,
    ],
    [
      1, 42, -19, 65, 3, 58, 14, 74, -36, 53, -47, 40, 29, 39, 59, 30, -12, 19,
      -32, 30,
    ],
  ],
  blade: [
    [-3, 32, -9, 60, -20, 72, -7, 91, 4, 39, 17, 46],
    [
      6, 30, 19, 55, 37, 42, 52, 40, -2, 45, -14, 32, 26, 23, 30, 4, -12, 15,
      -29, 4,
    ],
  ],
  blast: [
    [-6, 25, -10, 53, -19, 38, 4, 48, 4, 34, 8, 39],
    [
      4, 29, 13, 56, 34, 59, 55, 66, 31, 46, 52, 47, 24, 23, 29, 4, -12, 15,
      -31, 4,
    ],
  ],
}
const fixed = {
  jump: [
    0, 39, 10, 68, 24, 59, 23, 82, -9, 51, -27, 44, 24, 46, 16, 24, -5, 19, -23,
    25,
  ],
  fall: [
    0, 34, -5, 62, 16, 59, 34, 71, -24, 58, -36, 74, 19, 25, 25, 7, -10, 17,
    -25, 13,
  ],
  hurt: [-6, 29, -20, 53, 2, 43, 16, 57, -31, 36, -40, 23],
  shield: [-2, 28, 5, 55, 26, 44, 19, 72, -4, 39, 19, 55],
  victory: [0, 39, 1, 68, 19, 82, 24, 106, -16, 81, -25, 104],
  death: [
    -6, 9, -34, 9, -23, 5, -4, 4, -41, 6, -56, 4, 14, 14, 31, 4, 8, 7, 19, 3,
  ],
}
function complete(frame) {
  return [...frame, ...neutral.slice(frame.length)]
}
export function pose(a, time) {
  const { name, progress: t, phase } = a
  const wave = Math.sin(t * Math.PI * 2)
  let v = [...neutral],
    sword
  if (poses[name]) {
    const [ready, hit] = poses[name].map(complete)
    if (a.combo) {
      hit[2] += 5
      hit[6] += 7
      hit[12] += 5
      hit[14] += 6
    }
    const contact = mix(
      ready,
      hit,
      phase === 'windup' ? Math.max(0, (t - 0.65) / 0.35) : 1,
    )
    v =
      phase === 'windup'
        ? mix(neutral, contact, Math.min(1, t * 4))
        : phase === 'active'
          ? hit
          : mix(hit, neutral, t)
    if (name === 'blade') {
      const angle =
        phase === 'windup'
          ? 1.1 + t
          : phase === 'active'
            ? 2.1 - 3 * t
            : -0.9 + 0.7 * t
      sword = [v[6] + 61 * Math.cos(angle), v[7] + 61 * Math.sin(angle)]
    }
  } else if (name === 'walk' || name === 'run') {
    const stride = name === 'run' ? 26 : 16
    v[2] += stride * 0.27
    v[1] += Math.abs(wave) * 4
    for (const [i, side] of [
      [12, 1],
      [16, -1],
    ]) {
      const swing = side * wave * stride
      const lift = Math.max(0, side * Math.cos(2 * Math.PI * t)) * stride * 0.62
      v.splice(
        i,
        4,
        6 + swing * 0.55 + lift * 0.6,
        22 + lift * 0.6,
        swing,
        4 + lift,
      )
      v.splice(i - 8, 4, 4 - swing * 0.65, 46, 16 - swing, 50 - swing * 0.45)
    }
  } else if (name === 'dodge' || name === 'land') {
    v = mix(neutral, squat, name === 'land' ? 1 - t : Math.sin(t * Math.PI))
    if (name === 'dodge') {
      v[2] += 15 * Math.sin(t * Math.PI)
      v[15] += 10 * Math.sin(t * Math.PI)
    }
  } else if (fixed[name]) {
    const amount =
      {
        jump: 0.7 + 0.3 * t,
        fall: 0.65 + 0.35 * t,
        hurt: 1 - t,
        shield: Math.sin(t * Math.PI),
        death: Math.min(1, t * 1.6),
        victory: Math.min(1, t * 3),
      }[name] ?? 1
    v = mix(neutral, complete(fixed[name]), amount)
    if (name === 'victory') v[7] += wave * 6
  } else {
    v[3] += wave * 2
    v[7] += wave * 3
  }
  const joints = []
  for (let i = 0; i < v.length; i += 2) joints.push([v[i], v[i + 1]])
  // Attach the hood and scarf to the neck after interpolating the limbs.
  const [x, y] = joints[1]
  joints.push(
    [x + 2, y + (name === 'death' ? 16 * (1 - t) : 16)],
    [x - 23, y - 3],
    [x - 44, y + Math.sin(time * 10) * 5],
  )
  if (sword) joints.push(sword)
  return joints.map(([x, y]) => [x * a.facing, y])
}
