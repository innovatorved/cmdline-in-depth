# Command Line In Depth

An open-source, interactive course on the Linux command line and bash. It's the fourth site in the In-Depth Engineering Series, alongside [SQL In-Depth](https://sql-in-depth.vedgupta.in/), [DSA In-Depth](https://dsa-in-depth.vedgupta.in/) and [System Design In-Depth](https://system-design-in-depth.vedgupta.in/).

**Status:** Phase 1 scaffold. The curriculum isn't written yet.

## Plan

- 6 tracks, 18 modules, 180 units (8 lessons, 1 systems deep-dive and 1 build per module).
- Real Linux runs in the browser through [unkernel](https://github.com/pithings/unkernel), loaded by the [code-lab](https://github.com/innovatorved/code-lab) Linux extension. Browsers without WebAssembly JSPI see a simulated shell instead.
- Hosted on Cloudflare Pages, on the free plan, as static files.

## Develop

```bash
npm install
npm test     # structural checks
npm run build
npm run serve  # http://localhost:8000
```

## Licence

Code is MIT. Prose and course content are CC-BY-4.0.
