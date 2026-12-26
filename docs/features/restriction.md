# Restriction

Two features in the **Gameplay** category that end a run early.

## Judgement Restriction

Fails the run at the first hit that breaks the selected rule.

| Rule | Failure condition |
|------|----------------|
| **Minimum Accuracy** | A hit below the accuracy that you set. |
| **Pure Perfect Only** (default) | Anything less than a Perfect. |
| **X-Perfect Only** | Anything less than an X-Perfect. Needs [X-Perfect](overlays.md#x-perfect). |
| **No Too Early** | A Too Early judgement. |
| **Custom Judgements** | Any judgement that you did not tick. |

!!! warning
    **Custom Judgements** with nothing ticked never fails a run.

You can change the message on the fail screen. `{judgement}` stands for the judgement that broke the rule.

To limit the rule to parts of a level, turn on **Restrict Only In Sections**, press **Add Section** and set **Start** and **End** as percentages of the level. Up to 16 sections are possible, and they can overlap. With this switch on and no section, no run fails.

## Death Limit

Ends a No Fail run when a limit is reached.

| Setting | Limit |
|---------|-------|
| **Limit Deaths (Miss + Overload)**, **Max Deaths** | Misses and overloads together. On by default, at 10. |
| **Limit Misses**, **Max Misses** | Misses only. |
| **Limit Overloads**, **Max Overloads** | Overloads only. |
