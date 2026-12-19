import React, { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { gameConfig } from '../game/config/gameConfig'

export default function GameCanvas({ bus, onState }) {
  const parent = useRef(null)
  useEffect(() => {
    let game
    const unsubscribe = bus.on('state', onState)
    // Cancel provisional StrictMode mounts before allocating a renderer.
    const frame = requestAnimationFrame(() => {
      game = new Phaser.Game(gameConfig(parent.current, bus))
    })
    return () => {
      cancelAnimationFrame(frame)
      unsubscribe()
      game?.destroy(true)
    }
  }, [bus, onState])
  return <div className="stage" ref={parent} aria-label="Shadow Thief game" />
}
