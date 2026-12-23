# Jesse Adamu Portfolio

Personal portfolio of Jesse Adamu, developer and designer, live at [jesseadamu.com](https://jesseadamu.com). Built with React and Vite. It shows his software projects, sport graphics, branding and digital design work.

## Overview

The home page runs top to bottom:

- Hero with the full bleed photo, then the ticker and stats strip
- 01 Selected work
- 02 Software I build: engineering projects, from `src/data/engineering.js`
- 03 Featured case study: Summer 2026 Nigeria Basketball
- 04 Nigeria Basketball highlights, linking to the full archive at `/portfolio`
- About and contact

## Tech Stack

- React 19
- Vite 7
- React Router 7
- Motion (Framer Motion)
- GSAP
- Tailwind CSS 4
- ESLint

## Getting Started

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

## Project Structure

```text
src/
  Home/          # Home page sections (Header, Work, Engineering, CaseStudy, About, contact)
  Portfolio/     # /portfolio page
  components/    # Shared gallery and lightbox
  data/          # Section content: engineering.js, portfolioWork.js
  css/
  assets/
public/
  images/        # Gallery images served as is
vercel.json      # Sends every route to index.html so /portfolio works on refresh
```

Keep images under about 2400 px on the long side; large originals slow the site down.

## Design Direction

This portfolio leans into cinematic visuals, bold graphic presentation, and motion as part of the storytelling. The goal is to present creative work in a way that feels intentional, immersive, and modern, blending creativity with strategy across branding, sport graphics, and digital experiences.

## Status

Live at jesseadamu.com. Pushes to `main` deploy to production on Vercel; other branches get a preview link.
