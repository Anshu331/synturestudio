# Synturestudio

A photography portfolio built with **Next.js 15** (App Router), **React 19**, **Tailwind CSS**, and **Framer Motion**. It showcases collections, a gallery lightbox, dark/light theme, and a contact page.

## Tech stack

- Next.js 15, React 19
- Tailwind CSS, Radix UI (shadcn-style components)
- Framer Motion, react-photo-album, yet-another-react-lightbox
- Nodemailer (contact form — configure SMTP in `.env.local`, see `env.example`)

## Setup

```bash
cd rajnish-portfolio
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

`npm run dev` and `npm run build` run a dry-run image check so paths under `public/` stay in sync with `lib/collections.ts`. (Yarn works too if you prefer: `yarn install` / `yarn dev`.)

## Customize

- **Site name & metadata:** `app/layout.tsx`, `app/manifest.ts`, `app/manifest.json`
- **Branding in UI:** `components/header.tsx`, `components/footer.tsx`, `components/hero-gallery-scroll.tsx`
- **Collections & images:** `lib/collections.ts`, `scripts/validate-images.ts`, and folders under `public/`
- **Contact form (Nodemailer):** Copy `env.example` to `.env.local` and set SMTP settings. Submissions email you (`CONTACT_TO`) and send a confirmation to the visitor.

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | Validate images (dry-run) + Next dev server |
| `npm run build` | Validate images (dry-run) + production build |
| `npm run start` | Run production server |
| `npm run lint` | Next.js ESLint |

## License

See [LICENSE](./LICENSE).
