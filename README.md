# Mohammed Ayaz

A React and TypeScript portfolio built with Vite. The computer, keyboard, mouse and four project illustrations are original Blender models. The files in `public/` are ready to serve without Blender.

## Development

Use Node.js 22 or newer. Install from the lockfile with `npm ci`, then run `npm run dev`. The default port is 3000.

Run `npx tsc --noEmit` to check types and `npm run build` to create the production site in `dist/`. Run `npm run preview` to serve that build locally. The Vercel rewrites support direct links to the React routes and the URL Snake game.

## Single-page navigation

Work, about, skills, blog and contact are sections of the homepage. Existing page URLs point to their corresponding anchors. Project details and individual articles open in dialogs. Article links use `/#blog/<slug>`. The dedicated blog subdomain, admin and URL Snake keep their own routes.

## Content

- `constants.tsx` holds local projects, skills and social links. The featured project IDs are in `lib/supabase.ts`.
- `lib/supabase.ts` contains the default page copy and the optional database connection. With no connection, the blog shows two technical notes from `lib/notes.ts`.
- For the existing CMS, add the two Supabase values from `.env.example` to `.env.local`. The editor is at `/admin`. Review database permissions and the setup SQL before enabling writes.
- The contact form opens an email draft unless all three EmailJS variables are set. The template receives `from_name`, `from_email`, `message`, `to_email` and `sent_at`. Only use public browser keys in Vite variables.

## Launch sequence

The first scene combines an original AI-generated landscape and cat mascot with live typography. `components/Hero.tsx` maps native scroll position to camera movement, the MA aperture and the bio reveal. `Mars.tsx` renders a textured sphere in WebGL. The still frame replaces it when WebGL is unavailable or reduced motion is enabled. The optional soundtrack is synthesized locally with Web Audio and starts only on request.

The [Mars surface map](https://www.solarsystemscope.com/textures/download/2k_mars.jpg) is by [Solar System Scope](https://www.solarsystemscope.com/textures/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The shader and the still frame project, relight and recolor the map.

## Section scenes

`components/Chapter.tsx` keeps each title and its content in the same anchor section. The city, spaceport, ringed planet, lake and cat poses are original AI-generated illustrations. The four new cat poses are paired in two transparent WebP files and three wide backgrounds share one square WebP in `public/chapters/`. The crops and responsive framing live in `components/chapters.css`. Motion is active only near the viewport and respects reduced motion.

## Blender artwork

From the project root, use Blender 4.3 with Cycles to regenerate the artwork.

```sh
blender -b -P art/machine.py
blender -b -P art/layers.py
blender -b -P art/work.py
```

For a single front view use `blender -b -P art/machine.py -- 16`. The script exports camera coordinates to `components/poses.json`. The SVG expressions in `components/Machine.tsx` use these coordinates to follow the screen. The interactive computer in the blog starts with one WebP view. Other angles load as the visitor moves the pointer or scrolls. At the final angle, five transparent layers from `art/layers.py` separate as you scroll past the demo. The operating system’s reduced motion preference disables automatic animation and camera changes.

## QRollCall reel

The homepage and the 18-second player share the three illustrations and captions in `components/Reel.tsx`. The scroll track uses native page position. The player uses elapsed time and supports seeking, pause and replay. With reduced motion, all three scenes appear as separate stills on the page. The original AI-generated sunset, palm and story images are served as WebP files in `public/reel/`. Portrait screens use a separate composition for the rocket launch.
