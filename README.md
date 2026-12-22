# Mohammed Saif, portfolio

A portfolio for recruiters: who he is, what he has built and where he has worked, readable in under a minute.

Built with Next.js 14, TypeScript, GSAP and Lenis. No other runtime dependencies.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

Deploys to Vercel with no settings.

## Change the content

Everything lives in `src/lib/data.ts`: headline, facts, experience, projects, skills, education and links.

- **New role:** add it to the top of `experience`. Leave out `end` while you hold it; it is then marked as present. Lengths and the timeline bars are worked out from the dates. The one-line summary above the list is in `Experience.tsx`.
- **Projects:** each has a description, highlights and tech. `link` is optional; delete it and the Website row disappears.
- **Résumé:** `/resume` is a one-page A4 résumé built from the same data. After an edit, open it, print, choose "Save as PDF", and replace `public/Mohammed-Saif-Resume.pdf`. To use your own PDF, replace that file. To hide the buttons, delete `resume` from `data.ts`.

## Where things are

| File | What it does |
| --- | --- |
| `components/SmoothScroll.tsx` | Runs Lenis on GSAP's clock |
| `components/PageMotion.tsx` | Shared movement any element can opt into, see below |
| `lib/motion.ts` | The shared movements themselves: speed and easing live here |
| `components/LitText.tsx` | Raised lettering lit by a lamp: a small WebGL 2 shader built from the heading itself |
| `components/sections/Projects.tsx` | Full-screen panels that stack |
| `components/sections/Experience.tsx` | Roles, and the date line that sweeps through them |
| `components/sections/Skills.tsx` | Letters that change weight around the cursor |
| `components/sections/Contact.tsx` | Contact form (Web3Forms) |
| `app/globals.css` | Colours, type, buttons |

## Animate something new

Add one of these attributes in the markup; there is nothing else to wire up.

- `data-chars`: a heading whose letters rise in turn
- `data-lines`: a paragraph whose lines rise in turn (plain text only, no links inside)
- `data-rule`, with `className="rule"`: a hairline that draws itself
- `data-magnet`: a button that leans toward the cursor

There are no image files. If you change `name` in `data.ts`, the lit lettering redraws itself.

Visitors who ask their device for reduced motion get the same page, still.

Mona Sans is by GitHub, under the SIL Open Font License.
