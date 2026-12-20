export const assets = {
  forest: [1280, 720],
  bridge: [1280, 170],
  thief: [96, 100],
  Hunter: 'enemy',
  Runner: 'enemy',
  Giant: 'enemy',
  King: 'enemy',
  lantern: 'lantern',
  coin: 'gold ring',
  heart: 'HUD',
  shield: 'aura',
  attack: 'polygon',
}

// Normalized clip time maps to these frame counts. Keep the rig as the
// projection reference when replacing the body renderer with packed sheets.
export const fighterSheets = {
  hero: {
    url: null,
    key: 'thief-actions',
    frameWidth: 320,
    frameHeight: 160,
    origin: [0.5, 0.82],
    frames: {
      idle: 8,
      walk: 8,
      run: 8,
      jump: 5,
      fall: 5,
      land: 4,
      punch: 8,
      kick: 9,
      jumpKick: 9,
      blade: 10,
      blast: 12,
      shield: 6,
      dodge: 6,
      hurt: 5,
      death: 12,
      victory: 12,
    },
  },
  enemy: {
    key: 'enemy-actions',
    frames: {
      SPAWN: 6,
      IDLE: 6,
      CHASE_SHADOW: 8,
      PREPARE_ATTACK: 8,
      ATTACK: 4,
      RECOVER: 6,
      HURT: 4,
      DEAD: 8,
    },
  },
}
