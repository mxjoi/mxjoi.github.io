# mxjoi identity profile

Personal profile page, published at https://mxjoi.github.io. Stage 01 of a larger portfolio.

Built with Next.js (static export), TypeScript, Tailwind CSS, Framer Motion and Lucide.

## Edit your details

All text lives in `src/content/profile.ts`. Anything written as `todo("...")` shows on the page as a line of dashes. Replace the whole `todo("...")` with your own text in quotes to publish it.

- **Portrait:** it is drawn in characters from the brightness levels in `src/content/portrait-levels.ts`. No photograph is published. Set `portrait: null` to show a placeholder.
- **Email:** set `email: "name@example.com"`. The main contact button switches to email. The address will be public.
- **Skills:** fill in `tools: []` for any area that has none.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build   # writes the finished site to out/
```

## Publish

`.github/workflows/deploy.yml` builds and publishes on every push to `main`. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions** once.

## Structure

- `src/app`: the profile page, and `footprint/[slug]` for one page each for CVEs, projects and every write-up platform
- `src/content`: profile text, skills, footprint, write-ups, links and the section list
- `src/components/profile`: page sections and the identity scan
- `src/components/system`: header, navigation, settings and screen effects
- `src/components/ui`: shared pieces
- `src/lib`: settings, sound, clock and the portrait geometry

To add a section later, create a component in `src/components/profile`, place it in `src/app/page.tsx`, and add its id to `src/content/sections.ts`. Both navigation menus pick it up from there.
