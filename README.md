# Pressure Washing Tycoon

[Play the game](https://wjkowalski.github.io/pressure-washing-tycoon/)

Start outside Ortiz Bodega with a backpack of water, a round nozzle and a scraper. Wash the sidewalk and scrape off all five pieces of gum to earn your first $25. Spend it on an adjustable nozzle, a stronger sprayer or a hose. Work your way through 100 contracts to the Great Pyramid of Giza.

## Controls

| Input | Action |
| --- | --- |
| Hold the mouse button or Space | Spray or scrape |
| W, A, S, D | Walk |
| V | Stand over the point you aim at and look down. Press again to look ahead. |
| Mouse wheel or trackpad, 0 | Zoom, return to the full view |
| Hold H | Highlight remaining work |
| E | Switch between washer and scraper on jobs with gum |
| R | Refill the backpack or connect the hose |
| N | Cycle between round, focused jet and wide fan after buying the adjustable nozzle |
| L | Toggle continuous spray after the second power sprayer purchase |
| F | Take off or land with the jet pack. W and S control height. |

Closer shots wash faster. The focused jet triples cleaning power in a small spot. Sweep the wide fan over light grime. Jet packs unlock at 70 prestige and glide down safely when empty.

## Saves and high scores

Use **Save / load** during a job or on the job board. Give a game a name to save a snapshot in this browser, including unfinished washing. Save under the same name to replace that snapshot. The game also remembers completed jobs, purchases and cash automatically. Clearing browser data removes local saves.

[Public high scores](https://wjkowalski.github.io/pressure-washing-tycoon/#scores) are ranked by prestige, then lifetime earnings. Each contract grants prestige once. Replays earn cash and buying equipment leaves lifetime earnings intact.

The **This browser** tab records personal bests automatically. To propose a public score, finish a job, open **High scores**, choose a public nickname and click **Copy entry**. Follow the GitHub link and paste the entry first in the submissions array in [scores.js](scores.js). Submit your change for review. The public board shows the best entry for each nickname after publication. Scores are self-reported. Only the nickname, prestige and earnings go into the score entry. Your GitHub account is visible on public contributions.

## Running locally

Serve this directory with a static web server such as `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local game](http://127.0.0.1:8000/). The game uses Canvas, Web Audio and JavaScript with no build step.

The contracts, clients, measurements and equipment are fictionalized for play. Real-world landmarks and organizations are included without affiliation or endorsement.
