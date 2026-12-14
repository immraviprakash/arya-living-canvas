# ARYA — THE LIVING CANVAS

*A digital exhibition of creativity, identity and visual expression.*

An immersive, interactive portfolio designed for Arya Kambli, a multimedia artist exploring branding, publishing, visual design and digital art.

**Live Website:** [whoisarya.vercel.app](https://whoisarya.vercel.app)

## Overview

ARYA — THE LIVING CANVAS transforms a traditional graphic design portfolio into a continuous digital exhibition.

The experience brings together original artwork, expressive typography, cinematic transitions and a dynamic metallic Aurora, creating a distinctive environment where art and technology complement each other.

Rather than simply displaying creative work, the website presents it as an experience to explore.

## Vision

The vision behind this project is to create a portfolio that feels alive while maintaining a clean, sophisticated and professional identity.

Every visual element, interaction and transition is designed to support the artwork without overshadowing it. The experience balances creative expression with usability, performance and accessibility.

## Key Features

- **Metallic Aurora** — Procedural WebGL visuals that respond to cursor movement and scrolling.
- **Interactive Typography** — Synchronized metallic reflections and piano-inspired letter interactions.
- **The Living Gallery** — A continuously moving poster exhibition with seamless looping, staggered compositions and intuitive hover interactions.
- **Cinematic Presentation** — Seamless transitions, layered compositions and carefully coordinated animations.
- **Curated Exhibition** — Original creative works presented across interconnected sections.
- **Unified Navigation** — Smooth single-page navigation with an interactive Index and clean URLs.
- **Responsive Design** — Layouts adapted for desktop, tablet and mobile devices.
- **Digital Identity** — Custom AK signature favicon, branded metadata and social-sharing presentation.
- **Search-Friendly Architecture** — Server-rendered content, semantic HTML, descriptive image attributes and structured metadata.
- **Performance-Conscious Design** — Optimized visual assets, efficient rendering and carefully managed animation behaviour.

## Creative Collections

The portfolio showcases a diverse range of creative disciplines:

- Branding & Packaging
- Publishing
- Merchandising
- Promotional Design
- Poster Design
- Digital & Still Art
- Movie Posters
- Character Design & Sketches

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework and server rendering |
| React | Component-based application development |
| TypeScript | Type-safe development |
| WebGL & GLSL | Procedural metallic Aurora and visual rendering |
| CSS & SVG | Responsive layouts, typography and animations |
| Node.js & npm | Development environment and dependency management |
| Git & GitHub | Version control and source code management |
| Vercel | Production hosting and continuous deployment |

## Getting Started

### Prerequisites

Ensure the following are installed:

- Node.js 24 or later
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/immraviprakash/arya-living-canvas.git
cd arya-living-canvas
```

Install the project dependencies:

```bash
npm ci
```

Create a `.env.local` file using `.env.example` as a reference.

```env
SITE_URL=
```

Leave `SITE_URL` empty during local development.

### Run Locally

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Build

Create an optimized production build:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

For public deployment, configure `SITE_URL` with the final HTTPS domain to enable production metadata, canonical URLs, sitemap generation and search engine indexing.

## Deployment

The project is configured for deployment through Vercel using its native Next.js integration.

| Configuration | Value |
|---|---|
| Framework | Next.js |
| Production Branch | `main` |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Environment Variable | `SITE_URL` |

Connect the GitHub repository to Vercel and configure `SITE_URL` with the assigned production domain.

Subsequent updates to the production branch can be deployed automatically through the GitHub integration.

## Code Quality

Run TypeScript validation:

```bash
npm run check
```

Run ESLint:

```bash
npm run lint
```

Validate the production build before publishing changes:

```bash
npm run build
```

## Design Philosophy

- Artwork comes first.
- Motion should serve a purpose.
- Simplicity creates clarity.
- Technology should enhance creativity.
- Every interaction should feel intentional.

## Credits

**Artist & Original Creative Works**

Arya Kambli — Multimedia Artist

**Website Design & Development**

Ravi Prakash K

## Ownership & Usage

This repository is publicly available for learning, exploration and creative inspiration.

The website source code and original implementation techniques authored by the developer may be studied, adapted and reused for personal, educational and commercial projects, provided appropriate attribution is maintained.

Third-party dependencies and resources remain subject to their respective licenses.

All original artwork, illustrations, photographs, designs, branding elements and associated creative materials remain the property of their respective rights holders.

Permission to reuse the source code does not extend to the artist's creative assets, personal identity, photographs, contact information or other identifying materials.

Anyone adapting this project should replace the original creative assets and personal information with their own authorized content. Reproduction or redistribution of protected artwork requires permission from the respective rights holders.

Please respect the privacy, intellectual property and creative identity of everyone associated with this project.

---

**ARYA — THE LIVING CANVAS**

*Where creativity meets technology.*