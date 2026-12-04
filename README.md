# Command Line In Depth

An open-source, interactive course on the Linux command line and bash. It's the fourth site in the In-Depth Engineering Series, alongside [SQL In-Depth](https://sql-in-depth.vedgupta.in/), [DSA In-Depth](https://dsa-in-depth.vedgupta.in/) and [System Design In-Depth](https://system-design-in-depth.vedgupta.in/).

**Status:** in development. The site shell, curriculum outline, roadmap and lab image are done; lesson content is being written module by module.

## Plan

- 6 tracks, 18 modules, 180 units (8 lessons, 1 systems deep-dive and 1 build per module).
- Real Linux runs in the browser through [unkernel](https://github.com/pithings/unkernel), loaded by the [code-lab](https://github.com/innovatorved/code-lab) Linux extension. Browsers without WebAssembly JSPI see a simulated shell instead.
- Hosted on Cloudflare Pages, on the free plan, as static files.

## Develop

```bash
npm run gen:curriculum  # data/curriculum.js, data/roadmap.js, SOURCES.md
npm run prerender       # topic/, hub pages, sitemap.xml
npm test                # validate.js + check-rendered.js
npm run build           # dist/
npm run serve           # http://localhost:8000
```

## The lab image

`cmdline.erofs` is built by [`.github/workflows/image.yml`](.github/workflows/image.yml) from [`image/packages.txt`](image/packages.txt) and published on the [Releases](https://github.com/innovatorved/cmdline-in-depth/releases) page with its exact package list. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for licences and source.

## Licence

Code is MIT. Prose and course content are CC-BY-4.0.
