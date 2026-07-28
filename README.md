# Knapsack Problem in Optimization Theory

Interactive educational webapp for presenting the 0/1 Knapsack Problem in an Optimization Theory class.

Prepared by **Ghanshyam Ghimire**  
B.Tech AI, 4th Semester  
Kathmandu University, School of Engineering

## Purpose

This project explains the Knapsack Problem using both mathematical rigor and visual intuition. It is designed for classroom presentation, so the app focuses on:

- Clear 0/1 decision making: take an item or leave it
- Capacity constraint visualization
- Dynamic programming recurrence
- Step-by-step V table construction
- Interactive input solver for custom examples

## Main Formula

The webapp presents the dynamic programming state:

```txt
V[i][w] = best value using the first i items with capacity w
```

Base cases:

```txt
V[0][w] = 0
V[i][0] = 0
```

Recurrence:

```txt
V[i][w] = max(
  V[i-1][w],
  v_i + V[i-1][w - w_i]
)
```

If the item does not fit:

```txt
if w_i > w:
  V[i][w] = V[i-1][w]
```

## Features

- Minimal academic visual design
- SVG knapsack and item illustrations
- Formula explanation with hover/click highlighting
- Capacity fill visualization
- Fractional vs 0/1 knapsack comparison
- Step-by-step dynamic programming table
- Custom solver with user-defined weights, values, and capacity
- Solution backtracking path highlighted in the final V table
- Greedy failure example
- AI relevance section

## Project Structure

```txt
.
├── index.html                # Vite entry HTML
├── package.json              # npm scripts and dependencies
├── package-lock.json         # locked dependency versions
├── src/
│   ├── main.jsx              # React app and knapsack logic
│   └── styles.css            # full visual styling
└── knapsack-problem.html     # old standalone HTML backup/reference
```

## Run Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

```txt
http://127.0.0.1:5173/
```

## Build

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Presentation Flow

1. Start with the bag, items, weights, values, and capacity.
2. Explain that each item has only two choices: take or leave.
3. Introduce the DP state `V[i][w]`.
4. Present the recurrence as:

```txt
current best = max(not taking item, taking item)
```

5. Walk through the V table section step by step.
6. Use the custom solver to demonstrate another example live.
7. End with why greedy fails and where the same pattern appears in AI.

## Tech Stack

- React
- Vite
- Plain CSS
- Inline SVG graphics

No heavy visualization libraries are used. The goal is clarity, speed, and easy editing.
