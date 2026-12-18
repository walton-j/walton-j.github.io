---
title: "Inventory Optimizer"
subtitle: "An early chance to make optimization useful at home"
description: "A perishable-inventory prototype inspired by an early fridge-spoilage paper: balance buying, storage, shortages, and expiry with a readable Python model."
context: "An early practical application, starting with a personal fridge-spoilage project in 2022."
status: "prototype"
featured: false
sortOrder: 200
inlineDocuments: false
image: "/project-previews/inventory.svg"
methods: ["Perishable Inventory", "Dynamic Programming", "FIFO", "Decision Support"]
links:
  pdf: "/project-materials/inventory/fridge-spoilage-paper.pdf"
  demo: "/projects/inventory-optimizer/"
---
Reducing fridge spoilage was one of the first times I used optimization and process-improvement ideas to help with an everyday problem. It started with a shared fridge: how could we buy what we needed and use it before it spoiled?

An earlier version of this inventory work used the HTML of nutritional labels as a data source. That step has since been removed. The current example focuses on replenishment, inventory age, and spoilage.

This new example picks up that idea with a small, transparent replenishment model. Instead of tracking only how much is in the fridge, it also tracks how old the stock is. The original paper is the inspiration; the interactive model below is a separate teaching prototype.

My first introduction to optimization came earlier, through [planning my World of Warcraft guild’s resources](/projects/guild-resource-planning/).
