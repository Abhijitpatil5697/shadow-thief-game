import React, { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { gameConfig } from '../game/config/gameConfig'

export default function GameCanvas({ bus, onState }) {
  const parent = useRef(null)
  useEffect(() => {
    let game
    // Parent dimensions can settle after a rotation event on mobile WebViews.
    const observer = new ResizeObserver(() => {
      if (game?.isBooted && game.scale.getParentBounds()) game.scale.refresh()
    })
    const unsubscribe = bus.on('state', onState)
    // Cancel provisional StrictMode mounts before allocating a renderer.
    const frame = requestAnimationFrame(() => {
      game = new Phaser.Game(gameConfig(parent.current, bus))
      observer.observe(parent.current)
    })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      unsubscribe()
      game?.destroy(true)
    }
  }, [bus, onState])
  return <div className="stage" ref={parent} aria-label="Shadow Thief game" />
}
