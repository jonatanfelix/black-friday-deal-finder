# black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/jonatanfelix/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/jonatanfelix/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static Black Friday and Cyber Monday deal finder: every listing was read from
a named store or deals source, carries its sale price, its usual price, the
discount that follows from the two, when the price was checked and where. Search
and filters over category, store and discount; each deal carries a verdict —
new low, strong, routine or inflated — with the evidence for it.

## Run it

```sh
node serve.ts          # serves app/ on http://localhost:8080
node main.ts           # writes app/, screenshots/ and dossier.json to /output
                       # (MAKEFUN_OUTPUT_DIR overrides the output directory)
```

Node 22.18 or later; no dependencies, no build step, nothing fetched at runtime.

---
