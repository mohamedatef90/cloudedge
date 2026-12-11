# CloudEdge

CloudEdge is WorldPosta's cloud-management console. This repository is a front-end prototype of that console: a dashboard plus pages for virtual machines, storage, networking, firewalls and security, backup, and administration. All pages run on mock data, and the code makes no calls to a backend API.

**Live prototype:** https://cloudedge-pied.vercel.app

## My role

I designed the CloudEdge product experience and built its Angular frontend, including the documented design system in [`CE-DESIGN-SYSTEM.md`](CE-DESIGN-SYSTEM.md) and dark mode. The prototype brings drive and virtual data center management into one place, so clients can manage their cloud resources from a single console.

## Pages

Routes live in `src/app.routes.ts` under `/app/cloud-edge/` and use hash-based URLs.

- **Dashboard:** overview with D3 charts
- **Resources:** virtual machines (list, create, OS images, detail), recycle bin, marketplace, storage, reservations
- **Network:** gateways, NATs, reserved IPs, routes
- **Inventory:** firewall policies, firewall groups, firewall services
- **Security:** security hub, suspicious traffic, filtering analysis, distributed firewall, gateway firewall, IDS/IPS and malware prevention
- **Operations:** scheduled tasks, running tasks, backup jobs, restore requests
- **Administration:** organizations, profiles, action logs, tickets, and identity pages (auth sources, SCIM, OAuth clients, SAML service providers, legal holds)

The layout shell in `src/layouts/cloud-edge/` provides the collapsible sidebar, top bar, and breadcrumbs. Light and dark themes are supported.

## Tech stack

- Angular 21 (standalone components, signals, zoneless change detection)
- TypeScript 5.8
- Tailwind CSS and Font Awesome
- D3 7 for charts
- RxJS

The prototype was built with AI coding tools and reviewed by hand.

## Run locally

Prerequisites: Node.js and npm.

```bash
npm install
npm run dev       # ng serve on http://localhost:3000
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server on port 3000 |
| `npm run build` | Production build (`ng build`) |
| `npm run lint` | Type-check with `tsc --noEmit` |

No environment variables are required.

## Project structure

```
src/
  app.routes.ts        Route table
  layouts/cloud-edge/  Sidebar, top bar, and layout shell
  pages/               One folder per feature; mock data lives beside each feature
  components/          Shared components (modals, breadcrumbs, filters, icons)
index.tsx              Bootstrap (hash routing, zoneless change detection)
CE-DESIGN-SYSTEM.md    Design system: colors, typography, spacing, components, dark mode
```
