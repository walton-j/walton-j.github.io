---
title: "Reinforcement Learning for Dynamic Queue Control"
subtitle: "Learning when to increase service capacity—and when the extra operating cost is worth it."
description: "A research study of REINFORCE, actor–critic, and PPO for dynamic service-rate control in an M/M/1 queue, with published conference paper, presentation, and poster."
context: "Research with Gabriel Nicolosi. Presented at the IISE Annual Conference & Expo in May 2026."
status: "active"
featured: true
inlineDocuments: false
image: "/project-previews/queue-control.svg"
methods: ["Reinforcement Learning", "Queueing Control", "SMDP", "Simulation", "Relative Value Iteration"]
links:
  paper: "https://iise.secure-platform.com/annual2026/solicitations/102014/sessiongallery/schedule/items/95404/application/15941"
  slides: "/project-materials/rl-queue-control/iise-2026-slides.pdf"
  poster: "/project-materials/rl-queue-control/research-poster.pdf"
  bibtex: "/citations/2026-iise-15941.bib"
---
## When should a queue be served faster?

Faster service can shorten a queue, but it also carries an operating cost. This study uses a controlled M/M/1 queue to examine whether a reinforcement learning policy can learn that tradeoff from simulated experience.

![Conceptual decision cycle: observe queue state, choose a service rate, and collect the resulting system response for learning.](/project-previews/rl-service-control.svg)

## The system and its decisions

The model has one server, Poisson arrivals, and exponential service times. When a new service begins, the controller observes the queue and chooses a service rate from a finite set of available rates. Decisions occur at irregular intervals, so the problem is formulated as a semi-Markov decision process.

The learning objective accounts for congestion and service-related operating costs accumulated over simulated time. This gives the controller a reason to use capacity selectively as conditions change.

## What we compared

The experiments compare three policy-based reinforcement learning methods: **REINFORCE**, **actor–critic (A2C)**, and **proximal policy optimization (PPO)**.

Each method is evaluated with two state representations:

- The observed queue length.
- The observed queue length together with one-step queue history.

A threshold controller computed using relative value iteration on a truncated state space provides a model-based benchmark.

## How performance was evaluated

- **Convergence speed:** policy updates needed to reach a target reward level.
- **Sampling efficiency:** decision epochs needed to reach that target.
- **Policy quality:** reward rate of the final learned policy.
- **Queue-length pseudo-regret:** excess congestion relative to the threshold benchmark during learning.

## Findings from the conference presentation

In the reported experiments, adding one-step history changed learning behavior more than final policy quality. PPO offered a comparatively reliable balance of learning stability and sampling efficiency. A2C was more sensitive to the augmented state, while REINFORCE remained sample-intensive.

These findings describe the tested simulation settings. The M/M/1 model is a controlled testbed for investigating learning behavior before moving to more complex systems.

## Paper and related materials

The published conference paper is **Empirical Evaluation of Policy-Based Reinforcement Learning for Dynamic Service Control in an M/M/1 Queue**, by Joseph Walton and Gabriel Nicolosi. It appears in *IISE Annual Conference and Expo 2026*, pages 366–371, with DOI **10.21872/2026IISE_15941**.

[Read the paper on IISE](https://iise.secure-platform.com/annual2026/solicitations/102014/sessiongallery/schedule/items/95404/application/15941) and select **Final Paper**, or [view the publication entry](/publications/#rl-dynamic-service-control).

The related slide deck is titled *Empirical Evaluation of Policy-Gradient Reinforcement Learning for Dynamic Service Control in an M/M/1 Queue*. The research poster is titled *Reinforcement Learning for Dynamic Service Control*. [View the presentation slides](/project-materials/rl-queue-control/iise-2026-slides.pdf) or [view the research poster](/project-materials/rl-queue-control/research-poster.pdf).

## Presentations

- **IISE Annual Conference and Expo**, Arlington, TX, May 2026 — conference talk. [View slides](/project-materials/rl-queue-control/iise-2026-slides.pdf).
- **Miners Solving for Tomorrow Conference**, Rolla, MO, April 2026 — poster presentation. [View poster](/project-materials/rl-queue-control/research-poster.pdf).

## Where the work leads

This queueing testbed motivates extensions to service systems with breakdowns and shared repair resources, including the [machine-interference repair-control project](/projects/machine-repair-simulator/).
