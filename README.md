[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Revaaa28/makefun-black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Revaaa28/makefun-black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# The Drop List

A hand-checked Black Friday deal board, built as a static website for the
[black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01)
bounty on make.fun.

The board lists 102 Black Friday deals from 12 stores (Amazon, Walmart, Best
Buy, Target, Newegg, eBay, Costco, Kohl's, adidas, Wayfair, Macy's and Home
Depot). Every deal shows its sale
price, its usual price, the
computed discount, a link to the store, the time its price was checked
(Friday, Nov 27, 2026, about 6:30 PM ET, with further sweeps on Saturday,
Nov 28, about 6:35 AM ET and 9:00 AM ET) and where the price was read — plus an
honest rating: **NEW LOW** for the cheapest tracked price, **STRONG** for a
genuinely deep cut, **ROUTINE** for a fair price the store runs often, and
**INFLATED** when the comparison price is padded. Products sold at several
stores are lined up side by side so the cheapest is obvious.

The site is plain static files under `app/` — no build step and no network
requests — with search, category, store and discount filters, four sort orders
and a page for every deal. `main.ts` (Node 22, standard library only) hands it
in: it copies `app/` and `screenshots/` to the output directory and writes the
dossier with the vendored make.fun library in `vendor/`.

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# then serve out/app/ with any static file server
```
