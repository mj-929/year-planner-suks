# Phase 1–3: Intake, Video Synthesis & Answers

## Who this is for
- **Recipient:** Sukriti (repo: `year-planner-suks`)
- **Occasion:** A cozy, romantic 2027 personal year planner web app gifted by her partner.
- **Goal:** Feel warm, handcrafted, intimate, and breathtaking—something she genuinely loves opening every morning with her coffee, not a sterile productivity tool.

## Visual & feature synthesis from the 4 reference videos
1. **Video 1 (Cozy twilight + effortless capture):**
   - Time-of-day sky & garden hero banner (*"Good evening, Sukriti"*) with cottage, wildflowers, hot-air balloon, and warm light.
   - Natural-language quick capture bar (`"Dinner Friday 8pm"`, `"Pilates every Mon Wed 8am"`).
   - Big goals broken into small steps with visual progress rings/bars.
   - Tactile habit tiles with gentle dot indicators.
   - Interactive glass of water with pouring animation & ice cubes.
   - Growing forest world rewarded by consistency.
2. **Video 2 (Romantic plum/berry glow — Yanny vibe):**
   - Deep candlelit plum, rose, and blush palette with warm glass cards.
   - Interactive **Life Wheel** (Body, Mind, Mood, Love, People, Craft, Rest, Wonder).
   - **Sleep arc dial** (semicircle from Poor to Great).
   - **Care / supplement cards** (clickable doses & check-off).
   - Pour-a-glass / bottle water tracker with undo.
   - Tactile reading pages counter (dot-matrix display, hold `+` to speed up).
   - Gentle counter (e.g., cozy streaks without punishment) & weekly keepsake medals.
   - Natural-language week calendar grid.
3. **Video 3 (Editorial cream — "Romanticize your 2027"):**
   - Warm daylight meadow hero (*"Good morning, Sukriti"*).
   - **Illustrated wooden bookshelf** with book spines, currently-reading covers, glowing candle, and framed reading goal.
   - **Blooming blossom forest** level card.
   - **Breathe** expanding watercolor circle (*"Breathe in…"*).
   - **38-week consistency heatmap** & life balance ring.
   - **Mood check-in & journal** (*"How are you, really?"* — energy slider, three good things, on your mind).
   - **Vision board collage** (*"The life you're building"* — polaroids + 2027 mantra).
   - **Weekly close ritual** (*"Close the week gently"*).
4. **Video 4 (Playful interactive micro-worlds — Dayline):**
   - Live sky shifting with real time of day + one-click light/dark toggle.
   - **Mountain-climb goals** (tiny hiker ascending a ridge with milestone flags).
   - **Flip-a-trip postcards** (tap a postcard to flip to packing checklist + countdown).
   - **Walk-to-the-lighthouse steps path** (cottage → trees → lighthouse → flag).
   - **Cozy decision spin wheel** (reimagined for Date Night / Coffee Order / Sunday Reset / Custom).
   - **Interactive birthday & anniversary cakes** (hover/tap to light the candle + countdown).
   - **Water-the-plants pots** (named pots; tap thirsty pots to water them).
   - **Money / budget ring** (interactive category hover chart).
   - **Focus garden** (25:00 Pomodoro timer growing flowers Mon–Sun).

## Confirmed owner answers (Phase 3)
1. **Name & dates:** Name is **Sukriti**. She must be able to **add, edit, and remove anniversaries, birthdays, and trips** herself.
2. **Color mood & coffee:** Auto-shifting sky following the real time of day, paired with **warm cream + sage + blossom light mode** and **candlelit berry/plum + twilight indigo-gold dark mode**, plus a manual Day / Night / Auto toggle. **She loves coffee.**
3. **Scope:** Include **everything** from all four videos, plus a **special morning note/quote from him to her every single morning**.
4. **Boundaries:** Owner asked us to suggest thoughtful, gentle boundaries (documented in `02-story-and-content-brief.md`).
5. **Hosting:** Free-tier static hosting on **Cloudflare Pages** (recommended) or **Vercel Hobby**, auto-deployed from `main` on GitHub.

## Open items marked "To be confirmed" (editable in-app)
- Partner's sign-off name/nickname for morning notes & "Open when…" letters (*editable in Settings → Love Notes*).
- Personal 2027 morning quotes (app ships with warm coffee-and-calm starter notes clearly separated so he can swap in his own 30/365 lines in one simple data file `src/data/morning-notes.ts` or directly in-app).
- Real photos for the Vision Board and "Our Moments" polaroids (*swap in later or upload locally in-app*).
- Real birthdays, anniversary date, and planned trips (*starter samples clearly labeled as editable placeholders so she can customize or clear them in one click*).
