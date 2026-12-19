# Art handoff

Replace procedural textures in src/game/art. Preserve world dimensions, player foot alignment and platform contact height. Keep distant scenery low contrast and silhouettes legible on phones. Use local transparent sprites for actors and effects. Keep UI independent of scenery. Reserve public/assets subfolders for licensed replacements.

See src/game/art/manifest.js for the key list. forest.js generates the 1280 × 720 forest, 1280 × 170 bridge and 96 × 100 hero and adds scenery variants. enemy.js and lantern.js draw world actors. GameScene draws effects and gold. React renders heart glyphs. Preserve contact at y = 550 and keep warning geometry visible over the shadow. Replace synthesized sounds through AudioService.
