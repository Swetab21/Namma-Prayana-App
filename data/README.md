# Reference data

Used from M1 onward. The app reads these files; it never asks the model to guess them.

| File | What it holds | Fields in each array entry |
| --- | --- | --- |
| `india-travel-times.json` | Typical travel times for a particular direction and mode | `from`, `to`, `mode` (strings), `minutes` (positive integer) |
| `india-seasons.json` | Month-by-month guidance for a destination | `destination`, `note` (strings), `month` (integer from 1 to 12) |

The reference files are pending. The planner leaves durations and seasonal notes empty when a file or matching entry is missing.
