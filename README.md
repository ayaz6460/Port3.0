# Mohammed Ayaz

A React and TypeScript portfolio built with Vite. The computer, keyboard, mouse and four project illustrations are original Blender models. The files in `public/` are ready to serve without Blender.

## Development

Use Node.js 22 or newer. Install from the lockfile with `npm ci`, then run `npm run dev`. The default port is 3000.

Run `npx tsc --noEmit` to check types and `npm run build` to create the production site in `dist/`. Run `npm run preview` to serve that build locally. The Vercel rewrites support direct links to the React routes and the URL Snake game.

## Content

- `constants.tsx` holds local projects, skills and social links. The featured project IDs are in `lib/supabase.ts`.
- `lib/supabase.ts` contains the default page copy and the optional database connection. With no connection, the blog shows two technical notes from `lib/notes.ts`.
- For the existing CMS, add the two Supabase values from `.env.example` to `.env.local`. The editor is at `/admin`. Review database permissions and the setup SQL before enabling writes.
- The contact form opens an email draft unless all three EmailJS variables are set. The template receives `from_name`, `from_email`, `message`, `to_email` and `sent_at`. Only use public browser keys in Vite variables.

## Artwork

From the project root, use Blender 4.3 with Cycles to regenerate the artwork.

```sh
blender -b -P art/machine.py
blender -b -P art/layers.py
blender -b -P art/work.py
```

For a single front view use `blender -b -P art/machine.py -- 16`. The script exports camera coordinates to `components/poses.json`. The SVG expressions in `components/Machine.tsx` use these coordinates to follow the screen. The initial page needs one WebP view. Other angles load as the visitor moves the pointer or scrolls. At the final angle, five transparent layers from `art/layers.py` separate as you scroll through the introduction. The operating system’s reduced motion preference disables automatic animation and camera changes.
