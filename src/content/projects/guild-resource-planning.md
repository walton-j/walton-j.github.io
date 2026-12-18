---
title: "Guild Resource Planning (WoW)"
subtitle: "My first optimization problem was preparing for raid night"
description: "Potion and prepot planning as a middle-school co-guildmaster, with an interactive reconstruction of safety-stock requirements, farming priorities, and shared-material production."
context: "A personal project from World of Warcraft: Mists of Pandaria, during Siege of Orgrimmar."
status: "archived"
featured: false
sortOrder: 201
image: "/project-previews/guild-planning.svg"
methods: ["Linear Programming", "Simplex", "Production Planning", "Material Requirements Planning", "Safety Stock", "Spreadsheets", "Simulation"]
links:
  demo: "/projects/guild-resource-planning/#guild-planner"
---
Before I knew operations research would become my field, I was a middle-school raid leader and co-guildmaster in *World of Warcraft*. During *Mists of Pandaria*, when *Siege of Orgrimmar* was popular, preparing the guild became its own project.

I carried a binder on the bus home from school. Once I got home, I went straight to the computer and opened my spreadsheets. Often, what interested me most was planning how to use our guild’s resources and prepare the team.

![A binder and spreadsheet alongside potion-production planning, representing the tools and questions behind my early guild resource planning.](/project-previews/guild-planning.svg)

## Potions, prepots, and production planning

I used simplex-based planning for potions and prepots: working out production decisions around the resources available to the guild. Alongside the spreadsheets, I modified simulations to explore team composition.

There were two linked problems: getting enough materials, and turning those materials into items. We defined the requirement with a factor of safety, then compared it with what we already had. Materials that would take longer to farm received priority. The production side then had to work within the stock available to the guild.

The setting was a game, but the questions kept my attention long after a play session: what did we have, what did the team need, and how could we use our resources well?

| Part of the guild problem | The optimization connection |
| --- | --- |
| Available materials | Resource constraints on production |
| Potions and prepots to prepare | Production quantities to choose |
| Preparing the raid team | Planning around a shared set of needs |
| Exploring team composition | Comparing alternatives through simulation |

## The binder on the bus

I described it this way in my Minerlink introduction:

> The warning signs began as a kid, being a raid leader during middle school on World of Warcraft: MoP (SoO if you're hip on it). My days after school were spent not playing the game, but setting up production planning spreadsheets and modifying simulations to optimize our team composition. In retrospect, it was evident that I would end up here.

“Here” turned out to be a Ph.D. program centered on optimization and operations research. At the time, I was following the part I enjoyed: organizing the information, comparing choices, and finding a plan that helped the team.

## Where that interest went

Years later, [reducing spoilage in a shared fridge](/projects/inventory-optimizer/) became an early opportunity to put those ideas to use in everyday life. The setting changed, but the interest in using data and models to help people make decisions stayed with me.
