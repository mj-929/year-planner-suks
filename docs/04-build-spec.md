# Phase 6: Build Spec (Draft for Approval)

## 1. Architecture & Stack
- **Framework:** **Astro 5** (static output `output: 'static'`) + TypeScript + plain CSS custom properties.
- **Interactive workbench:** Preact or React 19 **client-only / hydrated islands** for the stateful planner rooms, sharing a single typed local-first store (`localStorage` + versioned schema + JSON export/import backup).
- **Signature 3D centerpiece:** **Vanilla `three`** (procedural stoneware coffee cup, saucer, spoon, crema shader, volumetric steam shader, warm dust particles) inside an isolated module (`src/three/scene.ts`) loaded dynamically **after** `window.load` + `requestIdleCallback` so first paint stays pure HTML/CSS and boot JS stays `< 15 KB` gzipped.
- **Typography:** Self-hosted variable webfonts bundled locally (zero runtime CDN calls):
  - Display serif: **Fraunces** (warm, editorial, romantic — matches the soft serif feel of Videos 1 & 3)
  - Body sans: **Plus Jakarta Sans** (clean, friendly, legible at 13–16px)
  - Dot-matrix / numeral accent: **JetBrains Mono** / custom tabular numerals for reading counters & Pomodoro clock
- **Hosting:** Static `dist/` build deployable to **Cloudflare Pages** (recommended free tier: unlimited bandwidth, fast global CDN) **and** **Vercel Hobby** (zero-config GitHub integration). Include both `wrangler`/Cloudflare config note and `vercel.json` clean headers (no external runtime dependencies).

## 2. Performance & Quality Tiers
- **Zero JS required above the fold:** Hero sky banner, greeting, daily morning note coaster, inline SVG poster of the stoneware coffee cup, and primary room overview render immediately as HTML + CSS.
- **No-JS fallback:** Readable static overview + printable morning note card + clear notice explaining that interactive saving requires JavaScript.
- **Quality tiers** (detected cleanly via `prefers-reduced-motion`, `navigator.connection.saveData`, WebGL2 support, touch/pointer, `deviceMemory`, `hardwareConcurrency`):
  - `full` — desktop fine pointer, high DPR (capped at 2), full steam ribbons, drifting golden dust, cursor lamp interaction.
  - `light` — touch devices / low cores / low memory, DPR capped at 1.25, fewer particles, gentle ambient drift.
  - `still` — reduced motion, Save-Data, or no WebGL2: inline SVG poster only, **Three.js chunk never downloaded**.
- **Pause & resilience:** Pause `requestAnimationFrame` when `document.hidden` or canvas is scrolled off screen (`IntersectionObserver`). Gracefully handle `webglcontextlost` by falling back to the inline SVG poster.
- **Targets:** Boot JS `< 15 KB` gzipped; Lighthouse Performance ≥ 90 mobile / Accessibility = 100 / Best Practices = 100 / SEO ≥ 95; zero console errors; zero layout shift (CLS = 0) when 3D fades over poster.

## 3. Navigation & Rooms (Desktop left rail / top pill bar + Mobile bottom dock)
Single cohesive workspace with smooth room switching (plus Overview scroll mode on landing):
1. **Today**
   - Live time-of-day animated SVG sky hero (`dawn` / `morning` / `afternoon` / `sunset` / `night` + manual preview pill + Day/Night/Auto theme toggle)
   - **Greeting + Daily Morning Note** tucked on a cream paper coaster (rotates daily by day-of-year; owner-editable in `src/data/morning-notes.ts` AND in-app editor)
   - **3D Coffee Cup centerpiece** anchored in hero slot with smooth SVG poster fade-over
   - **Natural-language Quick Capture** (`Cmd/Ctrl+K` or inline bar) parsing dates, times, recurring habits, birthdays, and trips (e.g., `"Coffee with Priya Fri 5pm"`, `"Pilates Mon Wed 8am"`, `"Udaipur trip Mar 14"`, `"Mom birthday Dec 20"`)
   - **Habit tiles** with gentle dot counts, icons, custom colors, add/edit/delete
   - **Pour-a-Glass Water Tracker** (animated glass filling with ice cubes, `+ Glass 250ml`, `+ Bottle 500ml`, `Undo`, plus optional Morning Coffee ritual cup!)
   - **Walk-to-the-Lighthouse Steps Path** (illustrated SVG trail from cottage → trees → lighthouse → flag + daily step goal + 7-day bars)
   - **Quick Mood Face & Energy check**
2. **Plans**
   - **Mountain-Climb 2027 Goals** (interactive SVG ridge with tiny hiker advancing as small steps are checked off; add/edit goals & steps)
   - **Week Calendar Grid** (populated directly from Quick Capture + manual click-to-add/edit)
   - **Flip-a-Trip Postcards** (add/edit/delete trips with destination, dates, theme art; 3D CSS flip reveals packing checklist + countdown days)
3. **Wellbeing**
   - **Sleep Arc Dial** (glowing semicircle slider from Poor to Great, bedtime/wake note, goal hours)
   - **Care & Supplements Cards** (add/edit/check off daily vitamins/skincare/rituals with doses)
   - **Gentle Counter** (customizable tracker, e.g. slow mornings, caffeine cutoff, stretches, sugar-free days — zero guilt!)
   - **Breathe Bubble** (interactive watercolor circle with 4-4-6-2 guided inhale/hold/exhale rhythm & gentle visual cues)
4. **People & Dates**
   - **Anniversaries & Birthdays** (full CRUD: Sukriti adds/edits/deletes any date; shows interactive **Birthday/Anniversary Cakes** where hovering or tapping lights the candle flame + countdown!)
   - **Our Countdowns** (pinned special milestones right at the top)
   - **Water the Plants** (add/edit real houseplants with watering cadence; tap a thirsty pot to pour water droplets and reset its happy cycle!)
   - **Cozy Decision Spin Wheel** (animated spinning wheel with preset lists: *Date Night*, *Coffee Order*, *Sunday Reset*, or completely custom slices!)
5. **Library**
   - **Illustrated Wooden Bookshelf** (real interactive wood shelves with styled book spines & currently-reading covers facing out, glowing wax candle, framed 2027 reading goal ring; click any book to log pages or mark finished; add/edit/remove books!)
   - **Dot-Matrix Reading Counter** (goal pages/day, tap or hold `+` to speed up)
   - **38-Week Consistency Quilt** (interactive hoverable sage/berry heatmap grid showing gentle daily activity)
6. **Money**
   - **Every Rupee / Dollar Ring** (interactive SVG donut chart with hover slice details, category breakdown, editable monthly budget, quick add/delete expenses, currency switcher `₹` / `$` / `€` / `£`)
7. **Journal & Us**
   - **Daily Check-in** (*"How are you, really?"* — mood picker, gentle energy slider, three good things, freeform thought space)
   - **Close the Week Gently** (calm Sunday review card with completion reflection & proud moments)
   - **Life Wheel** (interactive glowing 8-spoke radar chart: Body, Mind, Mood, Love, People, Craft, Rest, Wonder — drag/tap to update)
   - **Focus Garden** (25:00 / 15:00 / 50:00 Pomodoro timer that grows blooming flowers Mon–Sun!)
   - **Growing Blossom Forest** (gentle level progress showing accumulated care moments, never lost!)
   - **Vision Board Collage** (polaroid grid with editable 2027 mantra, add custom image URL or local file resized to browser storage, add/edit cards)
   - **Sealed "Open when…" Love Letters** (wax-sealed envelopes that crack open smoothly to reveal editable letters from him to her!)
   - **Weekly Keepsake Medals** (soft warm tokens celebrating small moments of care)
   - **Settings & Backup** (customize name/nickname, theme mode, sky preview, currency, water/step/reading goals, edit morning notes & "Open when…" letters, export JSON backup, import JSON backup, reset sample data)

## 4. Visual & Verification Plan (Phase 7)
Before claiming completion, verify directly in headless Chromium (with SwiftShader flags for WebGL):
- Screenshots at `1440x900` and `390x844` in **both Light ("Morning Paper") and Dark ("Candlelit Berry Dusk")** themes across every room.
- Verify the **3D coffee cup renders cleanly**, reacts to scroll/cursor, and leaves zero clipping or overflow.
- Verify **time-of-day sky preview** (`dawn`, `morning`, `sunset`, `night`).
- Verify **`prefers-reduced-motion: reduce`**: inline SVG poster displays, no Three.js chunk loaded.
- Verify **JavaScript off**: hero, greeting, morning note, and static overview remain readable.
- Walk through key interactive flows: quick capture parsing, pour water glass, flip trip postcard, add birthday & light cake candle, water plant, add book to shelf, spin decision wheel, open wax love letter, log journal entry, export backup.
- Check console errors (0), failed network requests (0), gzipped bundle sizes (boot script, UI island, Three.js chunk).
