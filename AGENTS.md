# Shadow Thief

Read docs/IMPLEMENTATION_STATUS.md and docs/DEVELOPMENT_PLAN.md before editing. Work one phase at a time. Preserve unrelated changes. Run npm test, npm run build and browser checks, then record results and limitations in the status file.

Use ES modules and JavaScript. React owns menus and accessible controls. GameCanvas owns one Phaser instance per mount. Release scene subscriptions on shutdown. Keep balancing in game/config, reusable rules in systems and utils, actors in entities, replaceable graphics in art and validated local saves in services. Avoid global mutable state and network dependencies.

This is a landscape survival game. Project the shadow away from the light. Only attacks on the shadow cost a life. Start with three lives and enforce immunity after damage. Keep touch and keyboard equivalent.

## Vertical movement

JumpSystem consumes a fresh W, ArrowUp or Jump pointer press only on Arcade floor contact. Never use the held set to launch jumps or carry airborne presses through landing. Configure hero.jumpVelocity and world.gravity in src/game/config/gameConstants.js. Keep the animated image separate from the fixed-size physics body. Pass altitude from body.bottom into Run.step and project every active light onto the ground. Use those same polygons for AI, strikes and player attacks. Jumping grants no invulnerability. Run tests/jump.test.js and the browser suite after movement changes.
