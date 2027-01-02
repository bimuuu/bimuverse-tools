# Bimuverse Tools

A fan-made companion site for the [COBBLEVERSE](https://modrinth.com/modpack/cobbleverse) Minecraft modpack. Look up spawns, plan teams, prepare for trainers and raids, and find out how to get what you need. Available in English and Thai.

**[Open the site](https://bimuuu.github.io/bimuverse-tools/)**

[![Bimuverse Tools](public/og-image.png)](https://bimuuu.github.io/bimuverse-tools/)

## What you can do

Use the search button to find any Pokémon, move, ability, item, place, trainer or page from anywhere on the site.

### Explore

| Page | What it helps with |
| --- | --- |
| First day | See what you start with, pick a starter by how it does in the first four gyms, and follow the first steps |
| Journey | See which gym comes next, its level cap and its rewards |
| Keys & tools | Look up the keys of the modpack, and how to make and use Waystones, backpacks, the PokéNav and wireless storage |
| Biomes | Pick the biome you are in, and see what spawns there by day or night, on land, in water, underground or while fishing, with chances |
| Places | Pick an area or what you want, and see which structures have it, what is inside with chances, how to get there, and which Pokémon spawn there |
| Ride | Find a Pokémon to fly, run or swim on, compare speed and seats, and see which Aprijuice makes it faster |

### Catch

| Page | What it helps with |
| --- | --- |
| Spawns | Find where 1,025 Pokémon spawn, with their stats, moves and evolutions |
| My Pokédex | Tick the Pokémon you have, see how far you are in each region, which are missing and which you can get by evolving, and send the next ones to the hunt plan. Keep a shiny collection next to it |
| Hunt plan | Pick up to 12 Pokémon, or your whole team, and see the fewest biomes that have them all, with the time, food and ball for each |
| Catching | Compare every Poké Ball for a Pokémon: the chance per throw, how many to bring and what they cost |
| Fishing | See what bites in each kind of water, and which enchantments and bait bring the Pokémon you want |
| Fossils | Pick the fossils you have to see what they revive into, where to dig for the rest, and how to run the Resurrection Machine |
| Legendary | Follow the steps to get each legendary: structures, items and summoning |
| Alphas | Find where an Alpha Pokémon leads a herd and who comes with it, other ways to get one, how strong it gets, and what you win by beating it |
| Shiny | Compare the ways to get a shiny and the chance of each |

### Raise

| Page | What it helps with |
| --- | --- |
| Evolution | How each Pokémon evolves, where to get the items, and what an item can evolve |
| Breeding | Plan a pair for the IVs, nature, ability, egg moves or shiny you want |
| Upgrade | Pick a Pokémon you already have and see how to get the nature, IVs, ability, Tera type and Dynamax level of its set: what to use, how many, and where to get it |
| Training | See how many Pokémon to beat for an EV spread, where to find them, and what items or candies cost instead |
| Forms | See which Pokémon have a Mega, Primal, Gigantamax, fusion, item form or signature Z-Move, and how their stats change |
| Powers | Follow the steps to use Mega Evolution, Gigantamax, Z-Moves and Tera, from finding the items to the button in battle, and see what each Pokémon in your team needs |

### Battle

| Page | What it helps with |
| --- | --- |
| Builds | Get moves, items and EVs for a team of six, adjusted to the trainer you face, and see who to replace |
| Counters | Pick a Pokémon you can't beat, or one a Gym Leader has, and see who to send from your team, who else beats it, and which move to use |
| Trainers | Scout the teams of gym leaders, the Elite Four and champions in five modes |
| Raids | Check Raid Den bosses, their weaknesses and the loot by star level |
| Types | Look up type matchups for attack and defense |
| Basics | See what statuses, weather, terrain and hazards do in battle, and how to cure or clear them |
| Moves | Find a move by name or by what it does, see which Pokémon can learn it, and the easiest way to teach it |
| Abilities | Find an ability by name or by what it does, see which Pokémon have it, and how to get it, hidden abilities included |
| Held items | Find an item to hold by what it does, see how to get it, and which Pokémon suit it |

### Items

| Page | What it helps with |
| --- | --- |
| Item finder | Look up any item or TM, Minecraft items that matter for the modpack included, and see the easiest way to get it, with shop prices and chances |
| Drops | Find which Pokémon drop an item, and what they do in a Pasture Block |
| Food | Choose meals, Poké Snacks and bait that raise the chance of a spawn |
| Berries | See where to find each of the 70 berries, which two to cross for the rest, and how to grow them faster |
| Money | See what earns CobbleDollars, how much each way pays, and how long it takes to afford something |
| Cards | For the Cobblemon Cards add-on: see the chance of cards and packs, what is in a pack, and how to use binders, grading and card dust |

### Your own page

| Page | What it helps with |
| --- | --- |
| My page | Keep a team for each trainer and open it again, star Pokémon and items to find them again, see your next gym, team, hunt plan, basket and recent pages in one place, set your trainer mode, and copy it all to another device as a link |

Not sure how to find something? Press **?** at the top for common questions.

Most pages keep your selection in the address bar, so you can share a link to exactly what you are looking at.

## Where the data comes from

The data is based on COBBLEVERSE 1.8.1 for Minecraft 1.21.1. The Data sources page on the site lists every mod and datapack used, and marks the add-ons that are not part of COBBLEVERSE.

## Report a problem

Found something wrong, or have an idea? [Open an issue](https://github.com/bimuuu/bimuverse-tools/issues/new). For wrong data, please include the Pokémon or item, what the site shows, and what you see in the game.

## Run it locally

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/bimuuu/bimuverse-tools.git
cd bimuverse-tools
npm install
npm run dev
```

Then open the address shown in the terminal. `npm run build` checks the types and writes the finished site to `dist/`. `npm test` checks that shared links, backups and saved progress still work.

Built with React, TypeScript, Vite and Tailwind CSS. Every push to `main` is tested and then deployed to GitHub Pages.

| Folder | Contents |
| --- | --- |
| `src/pages`, `src/components` | Pages and the parts they are made of |
| `src/utils` | Calculations, such as damage, spawn chances and breeding |
| `src/i18n` | English and Thai texts |
| `src/data` | Data included in the site |
| `public/data` | Data loaded only when a page needs it |
| `tests` | Automated tests |

## Credits

- [COBBLEVERSE](https://modrinth.com/modpack/cobbleverse) by [LUMYVERSE](https://www.lumyverse.com)
- [Cobblemon](https://cobblemon.com) and the makers of the other mods and datapacks listed on the site
- [PokéAPI](https://pokeapi.co) for Pokémon pictures, types and evolution lines

This is an unofficial fan project. It is not affiliated with Mojang, Microsoft, Nintendo, Game Freak, The Pokémon Company, Cobblemon or LUMYVERSE. Pokémon and its names belong to their owners.
