# Homepage image

`app/(site)/star.jpg` is a Blender render of a star enclosed by panels. The command is at the top of `scripts/build-star.py`.

# Objects

Every project of mine and every essay has a rendered object in `public/objects`. `scripts/build-objects.py` models them in Blender and `scripts/export-objects.mjs` converts the results. My projects have a slight cold tint and essays are silver. Companies and other people’s projects use screenshots of their websites in `public/sites`, taken by `scripts/capture-sites.mjs`. `lib/objects.ts` maps links to objects, page layouts and preview text.

Pointing at a link shows its image in a small card.

# Share image

The homepage poster and animation (`public/og.png`, `public/og.gif`) show the planet crossing the homepage star. Run `node scripts/build-og-animation.mjs` with `playwright-core`, Chrome and ffmpeg installed. Rebuild afterwards to serve the new poster at `/opengraph-image`. The X player at `/card` uses the same files.

# Shortcut pad

The keyboard at `/play` uses HTML buttons and links with CSS keycaps. The dial is a range input connected to the volume of the Web Audio player. Hovering or focusing a key shows its keyboard shortcut on the clock. The terminal answers a fixed set of portfolio commands locally. See `components/keypad.tsx` and `components/keypad.css`.

# Windows XP

The XP desktop and its social cards use the Bliss photograph credited in `public/xp/credits.txt`. A CSS overlay dims the wallpaper at night.

# Retired desk concepts

These earlier reference images are unused by the current site.

Both illustrations were made with the built-in image generator and encoded as 1536 × 1024 WebP files. The morning version used the night illustration as its reference.

## Night — `public/desk/night.webp`

A beautifully composed original 16-bit pixel art background illustration, wide landscape aspect ratio 3:2, edge to edge. Close intimate view into a programmer's cozy attic desk beside a huge picture window, late at night. A magical nostalgic indie pixel game, visible chunky pixels with precise hard stair stepped edges, hand placed clusters, restrained color ramps, exquisite art direction like a beautifully crafted old point-and-click adventure game. No people. In center of picture a chunky retro off-white CRT computer with dark screen showing a few tiny pixel lines of multicolored code purple, peach, cyan, green and a little prompt. Matching beige keyboard, coiled cable, mouse, a steaming coffee mug and a small potted plant on a rich dark mahogany desk. Directly to right of monitor a very cute orange tabby cat with cream paws curled sleeping on the desk, rim lit by warm light. On the far right a glowing golden articulated task lamp casting a pool of amber on the cat and desk and a few stacked books. Behind is a big dark wooden framed window with a breathtaking view over layered deep violet mountains and scattered tiny town lights and pines at twilight, a bright pale yellow pixel crescent moon in the upper middle-right of the sky, a scattering of bright little stars, a few horizontal lavender pink pixel clouds and a single delicate falling star. A trailing leafy vine at top right and bookshelves disappearing into deep shadow. The purple periwinkle starlit window fills much of the upper half. Strong cool violet-blue vs warm amber contrast. Exceptionally clean, atmospheric, inviting and readable silhouettes. Composition vital: all important elements in the middle 75% width, centered vertically. Leftmost 15% is almost-black indigo negative space of shadowed room with barely visible shelving. Bottom 12% below the desk fades into near-black midnight shadow. Very top dark wood lintel in shadow. No border, no text or typography, no logos or watermark, no UI overlay, no painterly soft brushstrokes, no photorealism, no vector art.

## Day — `public/desk/day.webp`

Change only the time of day to a bright sunny morning. Preserve exactly the same artwork, framing, chunky pixel art, all objects, cat, positions and proportions. Sunlit light honey wood, warm ivory walls around window, blue sky, puffy pale peach and white pixel clouds, layers of hazy blue and teal mountain ridges and sunlit green pines outside, no moon or stars. Lovely spring light fills the room, pale peach highlights, golden shafts of sunlight on the desk and sleeping orange cat, lamp off. Keep CRT screen dark with same code. No additional objects. Same landscape 3:2.

## XP night — `public/xp/valley-night.jpg`

The night room was the reference for this new wallpaper.

Create a new wide 16:9 landscape pixel art wallpaper in the precise style of this reference illustration. The viewer is now OUTSIDE, high on a rolling grassy hill, seeing the valley view visible through the window in the original. No interior, no frame, no computer. Atmospheric pastoral night landscape, an expanse of starry deep indigo sky covering top 54%, luminous warm gold pixel crescent moon in the upper right third, a few tiny horizontal lavender clouds, fading violet to a band of rich pink sunset on the horizon, layers of purple and blueberry mountain silhouettes fading into distant haze. Many tiny amber lights from small houses scattered around the winding glimmering river in the valley below. The matte shadowed grassy foreground forms a soft sweeping hill, reminiscent of the tranquil iconic rolling hill desktop wallpapers, dotted with small lilac and buttercup wildflowers, a few golden pixel fireflies. A single very large beautiful dark leafy tree framing the scene on the right side, and under it, in the lower right third, one small orange tabby cat (same cat as reference) seen from behind sitting upright in the grass, tail curled, its ears silhouetted against the distant valley looking up at the moon. The cat is distinctly visible about 13 percent of total image height. A light violet rim light on the grass. Left quarter of the image stays dark with low detail so desktop icons will stand out there. Crisp deliberately pixelated 16-bit retro sprite art, lovingly detailed clusters of chunky square pixels with subtly stepped edges. Exactly the color palette of violet, midnight, lilac, and amber in the reference. A gorgeous serene full-bleed scenic wallpaper only. No text, no logos, no UI, no humans, no windows.

## XP day — `public/xp/valley-day.webp`

The night valley was the reference for this edit.

Re-light this same exact pixel art wallpaper for a bright spring morning. Keep the identical camera angle, framing, scale, pixel art style and all placement including the little ginger cat in the bottom right and big tree. Clear beautiful sapphire and cerulean blue sky with a few large chunky white cumulus pixel clouds, soft distant pale yellow sun instead of moon, no stars, jade green and blue mountain layers, shimmering river, lush bright rolling grassy hillside, rich golden warmth, dappled shadows from the tree, white daisies in foreground. Like a nostalgic bright Windows XP wallpaper rendered in exquisite hand-placed 16-bit pixel art. Left side should remain slightly deeper and less busy. No text, logos or UI. Full bleed 16:9 landscape.
