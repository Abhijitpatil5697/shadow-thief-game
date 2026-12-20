# Mobile performance observations

The release targets 60 FPS. During level-one replay on the build Mac, Chrome mobile emulation at 1280 × 720 delivered 120 animation-frame callbacks in 1,989 ms. Chrome reported a single used JS heap sample of 36,993,747 bytes. This measures browser scheduling and a snapshot only. It does not establish game frame rate, total memory, leak freedom or Android performance. Reproduce with scripts/capture.mjs on port 4173.

The Vite JS chunk is about 1.66 MB minified and 401 KB gzip. Phaser is needed for the animated menu and is packaged locally. The size warning remains. No remote texture downloads are needed. The procedural art and articulated poses still cost drawing time. Scene particles are reused with 20 motes on devices reporting four or fewer cores and 48 otherwise. Combat caches power entries, keeps a hit set per activation and bounds enemy work to stage limits of 1, 2, 2, 3 and 1. No extra enemy pool was added for a peak of three.

GameCanvas cancels the pending frame, disconnects ResizeObserver, unsubscribes and destroys Phaser on replacement. Scene listeners remove resize handlers. Background events request pause and suspend custom Web Audio. Phaser's separate audio system is disabled.

On real low- and mid-range devices, collect ten cold starts to responsive Play with Android Studio startup tracing. Profile the castle and boss with frame timeline and WebView tooling on a test build, compare median and 95th percentile frame time to 16.7 ms, count missed touch inputs, check graphics memory and post-GC heap after 20 restarts, and compare 30-minute active and background battery use. Record heat, OS, display rate and WebView version. Startup time, thermal behavior, battery, sound interruptions and device FPS remain unmeasured.
