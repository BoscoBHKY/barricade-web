# Barricade Web

**[▶ Play online / 線上遊玩](https://boscobhky.github.io/barricade-web/)**

A Quoridor-style blockade board game that runs in the browser (no build step), with an AI opponent.

## Rules
- 9x9 board. Each turn: move one step OR place a 2-cell wall (10 walls each).
- Walls cannot fully block a player's route to their goal row.
- Adjacent pawns can jump over each other (diagonal if a wall is behind).
- First to reach the opposite row wins.

## Run locally
Open `index.html` in a browser.

## AI
Easy: 1-ply evaluation with noise. Hard: 2-ply minimax on (opponent path length - own path length).

## License
MIT
