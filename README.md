# WinFirst

**New Windows PC? Here's what everyone installs first.**

WinFirst is a free, open-source picker for a fresh Windows install. Choose apps from a curated list and get one `winget` command (or a `.ps1` script) that installs them all from their official sources. It's like [Install-First](https://installfirst.app/) for the Mac, or Ninite, but built on winget.

- 77 popular, hand-checked apps in 15 categories, each with a release in the last 12 months and no known adware
- Presets: Essentials, Developer, Developer (no AI), Designer, Gamer, Minimal
- Copy one command, download a `.ps1`, or share your picks as a link
- No account and no tracking. Nothing runs on your PC until you paste the command yourself

## How the list is made

Every app in [`data/apps.json`](data/apps.json) passed four checks:

1. A release within the last 12 months
2. No bundled adware and no unresolved supply-chain incident
3. A verified winget package (`winget show --id <id> --exact`)
4. At least two independent sources recommending it

The research, the rejected apps and the reasons are in [`RESEARCH_AND_SPEC.md`](RESEARCH_AND_SPEC.md). To suggest an app, open an issue with its winget ID and two sources.

## Develop

```powershell
npm install
npm run dev      # http://localhost:4321
npm run check    # validates apps.json and the command builder
npm run build    # static site in dist/
```

App logos are downloaded from each project's official site or repository into `public/icons/` and served from this site:

```powershell
node scripts/fetch-icons.mjs            # fetch icons for apps that have none
node scripts/fetch-icons.mjs zed        # refetch one app
```

Overrides for specific apps live in `scripts/icon-overrides.json`. App names and logos belong to their owners. Background photos are credited in [CREDITS.md](CREDITS.md).

## Stack

[Astro](https://astro.build) with plain CSS, plus [GSAP](https://gsap.com) and [Lenis](https://lenis.darkroom.engineering) for light motion. The site is fully static and deploys to Vercel.

`npm audit` reports a moderate issue in `css-what`, which Astro's SVG optimizer uses at build time. It only processes this repository's own files, never visitor input, so it doesn't affect the deployed site.

## License

MIT
