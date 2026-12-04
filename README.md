# Barricade Web

**[▶ Play online / 線上遊玩](https://boscobhky.github.io/barricade-web/)** · **[Hex multiplayer 六角形多人版](https://boscobhky.github.io/barricade-web/hex.html)**

A Quoridor-style blockade board game that runs in the browser (no build step).

## Modes
- **Square 9x9 (index.html):** vs AI (Easy / Hard / Expert), peer-to-peer online 2-player via manual WebRTC code exchange, hint button and move review, Monte Carlo win-probability bar (can be turned off), custom background image/video and music (files stay on your device).
- **Hexagonal (hex.html):** 61-cell hex board, 2-4 players, hot-seat or vs AI. Walls block two cell edges meeting at a corner. Online play for hex is not implemented yet.

## Rules (square)
- Each turn: move one step OR place a 2-cell wall (10 walls each).
- Walls cannot fully block a player's route to their goal row.
- Adjacent pawns can jump over each other (diagonal if a wall is behind).
- First to reach the opposite row wins.

## Run locally
Open `index.html` in a browser (online play and Web Workers need a web server, e.g. `python -m http.server`).

## License
MIT
