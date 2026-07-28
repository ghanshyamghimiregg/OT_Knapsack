# Presentation Notes

## One-line definition

The 0/1 Knapsack Problem asks us to select the most valuable subset of items without exceeding a fixed weight capacity.

## Simple explanation

For every item, we ask:

```txt
Should I leave it, or should I take it?
```

Dynamic programming stores the best answer to this question for every smaller capacity.

## Recurrence to say aloud

```txt
V[i][w] = max(
  value if I do not take item i,
  value if I take item i
)
```

More formally:

```txt
V[i][w] = max(
  V[i-1][w],
  v_i + V[i-1][w - w_i]
)
```

## Key intuition

- `V[i-1][w]`: ignore the current item.
- `v_i + V[i-1][w-w_i]`: take the current item and solve the remaining capacity.
- The table avoids recalculating the same subproblems again and again.

## Important point

The table is useful because it remembers solved subproblems. Instead of recalculating every possible subset from scratch, dynamic programming builds the answer systematically.
