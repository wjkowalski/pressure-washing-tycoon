# Pressure Washing Tycoon

[Play the game](https://wjkowalski.github.io/pressure-washing-tycoon/)

Start outside Ortiz Bodega with a backpack of water, a round nozzle and a scraper. Wash the sidewalk and scrape off all five pieces of gum to earn your first $25. Spend it on an adjustable nozzle, a stronger sprayer or a hose. Work your way through 100 contracts to the Great Pyramid of Giza.

Each contract has its own footprint and area. Later contracts take more passes with the same nozzle. The game compresses real-world distances so even the largest sites fit on screen. Hold H to see the remaining dirt around curves, pools and planting beds. Older named saves keep the original surface for the job in progress.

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

Closer shots wash faster. The focused jet triples cleaning power in a small spot. Sweep the wide fan over light grime. Jet packs unlock after 70 completed contracts and glide down safely when empty.

On pedestrian routes, a passerby sometimes walks across the job. Pause the spray or aim clear while she passes. Three separate splashes cost one prestige point, down to a minimum of zero. Completed jobs and equipment stay unlocked.

## Saves and high scores

Use **Save / load** during a job or on the job board. Give a game a name to save a snapshot in this browser, including unfinished washing. Save under the same name to replace that snapshot. The game also remembers completed jobs, purchases and cash automatically. Clearing browser data removes local saves.

[Public high scores](https://wjkowalski.github.io/pressure-washing-tycoon/#scores) are ranked by prestige, then lifetime earnings. Each contract grants prestige once. Replays earn cash and buying equipment leaves lifetime earnings intact.

The **This browser** tab records personal bests automatically. After completing a job, open **High scores**, enter your public nickname and press **Submit**. No sign-in is required. The game sends your nickname, prestige and lifetime earnings to the score service. Saved games stay in your browser. The public board keeps the top 100 self-reported scores, with the best entry for each nickname. Nicknames are shared, so pick something distinctive.

## Advertising

From the job board, spend $10 of game cash on flyers to attract one extra client, or $25 on mailers to attract two. The offers last until you complete a new contract. Replaying an old job keeps them available. Advertising costs come out of your balance and leave lifetime earnings unchanged.

## Running locally

Serve this directory with a static web server such as `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local game](http://127.0.0.1:8000/). The game uses Canvas, Web Audio and JavaScript with no build step.

The contracts, clients, measurements and equipment are fictionalized for play. Real-world landmarks and organizations are included without affiliation or endorsement.
