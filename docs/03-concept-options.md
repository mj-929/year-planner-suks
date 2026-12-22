# Phase 5: Concept Options & Recommended Concept

All three concepts power the **exact same full-featured 2027 planner** (every feature from Videos 1–4 + daily morning notes + "Open when…" wax letters + editable birthdays/anniversaries/trips + auto-shifting time-of-day sky + warm cream/sage/blossom light mode & candlelit berry/plum/twilight dark mode). The choice defines the **central metaphor, procedural Three.js signature 3D object, cursor interaction, and visual signature**.

---

## Option A (RECOMMENDED): *"First Pour"* — Stoneware Coffee Cup & Living Steam
- **Signature 3D object (procedural Three.js):** A handmade stoneware **coffee mug resting on a fluted ceramic saucer** with a brushed brass spoon, warm golden rim lighting, rich espresso/latte crema surface with gentle animated ripples, and **custom-shader curling steam ribbons** surrounded by drifting golden specks.
- **Why it fits Sukriti:** She loves coffee. Opening her planner literally feels like sitting down to the first warm cup of the day while reading a short note tucked beside it. Nobody else has a planner centered around this exact object.
- **Cursor job:** The cursor acts as a **warm café window light & soft breeze**—subtly tilting the saucer glare, warming the ceramic rim, and gently parting the curling steam. On touch devices, gentle device tilt or slow ambient breathing replaces hover.
- **Visual signature:** The **fluted saucer arc & rising steam curve**, echoed in soft rounded header dividers, postcard scallops, coaster note cards, and smooth clip-path room transitions.
- **Scene mapping (as she scrolls or moves across rooms):**

| Section / Room | What it says | What the 3D coffee cup does |
| --- | --- | --- |
| Morning Hero (Today) | Time-of-day greeting, sky panorama, daily morning note on a paper coaster | Full centered stoneware cup, soft steam rising toward the morning sky, crema catching golden light |
| Quick Capture & Habits | Easy daily care without pressure | Cup drifts gracefully to the side anchor, tilting slightly as warm light settles across the table |
| Goals & Plans | Where 2027 is headed, mountain ridge, flip-a-trip postcards | Steam curls taller into delicate glowing rings matching milestone energy |
| Library & Focus | Wooden bookshelf, calm reading, Pomodoro garden | Cup rests low and quiet in warm lamp-glow, steam slowed to a meditative whisper |
| Close the Week / Evening | Reflection, mood check-in, candlelit wind-down | Scene shifts to berry-plum dusk lighting; cup warms with candle reflections and floating amber embers |

---

## Option B: *"The Glass Cloche"* — Miniature 2027 World Under Glass
- **Signature 3D object (procedural Three.js):** A delicate **arched glass bell jar** sitting on an oak base holding a tiny stylized rolling hill, miniature blossom tree, cottage with a glowing window, and drifting fireflies.
- **Cursor job:** Rotates the sunlight ray inside the glass dome and stirs the fireflies.
- **Visual signature:** The **arched conservatory dome silhouette** framing hero cards, vision board frames, and modal tops.
- **Trade-off:** Extraordinarily whimsical and ties straight to the Forest/Focus Garden from Videos 1, 3, and 4—slightly less directly tied to her coffee ritual than Option A.

---

## Option C: *"The Brass Orrery"* — Twelve Porcelain Petals of 2027
- **Signature 3D object (procedural Three.js):** A delicate antique **brass celestial year-dial** with 12 translucent cream porcelain month petals orbiting a warm glowing candle core.
- **Cursor job:** Acts as a warm lantern orbiting the rings and illuminating the active month.
- **Visual signature:** Fine concentric orbit arcs, delicate tick marks, and pinpoint starlight.
- **Trade-off:** Most dramatic in twilight indigo-gold dark mode and poetic for a *year* planner—less cozy and grounded than coffee or a tiny garden cottage.

---

## Palette preview (shared across concepts, auto-shifting + manual toggle)

### Light theme: *"Morning Paper"*
- Canvas background: `#FAF6F0` (warm oat linen)
- Card surface: `#FFFFFF` / `#F4EEE5`
- Primary ink: `#2B201A` (deep roasted espresso, contrast > 12:1)
- Muted ink: `#66564C` (warm cocoa, contrast > 6:1)
- Primary accent (≤ 10% screen): `#B85D6E` (blossom rose)
- Secondary nature tones: `#4E6E58` (sage leaf), `#C28538` (honey crema)
- Borders: `#E7DDD0`

### Dark theme: *"Candlelit Berry Dusk"* (blending Videos 1 & 2)
- Canvas background: `#16101B` (velvet twilight plum-indigo)
- Card surface: `#22192A` / `#2B2035`
- Primary ink: `#F7EFE6` (warm parchment, contrast > 13:1)
- Muted ink: `#C6B6C2` (soft lavender cream, contrast > 7:1)
- Primary accent (≤ 10% screen): `#E4809A` (candlelit berry rose)
- Secondary nature tones: `#85AE91` (moonlit sage), `#E6B86B` (lantern gold)
- Borders: `#382A43`

### Live time-of-day sky strip (hero banner)
- **Dawn (05:00–08:00):** Blush peach, lavender mist, golden horizon, glowing cottage window
- **Morning (08:00–12:00):** Crisp sky blue, soft cloud puffs, meadow green, floating hot-air balloon
- **Afternoon (12:00–17:00):** Warm sunlit sky, sage hills, bright wildflowers
- **Golden / Sunset (17:00–20:00):** Apricot, dusty rose, amber sunbeams, lantern glow
- **Night (20:00–05:00):** Deep twilight indigo → plum horizon, twinkling stars, crescent moon, warm glowing cottage & floating lantern

*(Users can also click a tiny sun/moon/auto pill at any time to preview every mood immediately.)*

## Motion rules
- Quick and settled: `160–420 ms`, `cubic-bezier(0.22, 1, 0.36, 1)`, zero rubbery bounce.
- Animate only `transform`, `opacity`, and `clip-path`.
- Full `prefers-reduced-motion` support: static inline SVG poster, zero Three.js chunk loaded, calm fades only.

## Recommendation
Go with **Option A (*"First Pour"*)**—deeply personal to Sukriti's love of coffee, unforgettable at first glance, light to load procedurally in Three.js, and visually cohesive with the cozy wooden bookshelf, paper coaster morning notes, and candlelit berry evening theme. *(If you'd prefer a tiny glass terrarium with a blooming tree inside—Option B—or the brass year-dial—Option C—just say the word before we start coding.)*
