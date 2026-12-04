# Barricade Web

**[▶ Play online / 線上遊玩](https://boscobhky.github.io/barricade-web/)** · **[Hex 2-4 players 六角形](https://boscobhky.github.io/barricade-web/hex.html)** · **[n-gon 3-6 players 多邊形](https://boscobhky.github.io/barricade-web/poly.html)**

A Quoridor-style blockade board game that runs in the browser (no build step).

## Modes
- **Square 9x9 (index.html):** vs AI (Easy / Hard / Expert), peer-to-peer online 2-player via manual WebRTC code exchange, hint button and move review, Monte Carlo win-probability bar (can be turned off), custom background image/video and music (files stay on your device).
- **Hexagonal (hex.html):** 61-cell hex board, 2-4 players, hot-seat or vs AI.
- **n-gon (poly.html):** n players on an n-sided board, n = 3 (triangle), 4 (rhombus), 5 (pentagon), 6 (hexagon). Boards are cut from a hex-cell lattice, so the 4-gon is a rhombus rather than a square, and the pentagon is irregular (goal zones are sized so start distances are nearly equal). Hot-seat or vs AI.
- Online play for the hex and n-gon modes is not implemented yet.

## Rules (square)
- Each turn: move one step OR place a 2-cell wall (10 walls each).
- Walls cannot fully block a player's route to their goal row.
- Adjacent pawns can jump over each other (diagonal if a wall is behind).
- First to reach the opposite row wins.

## Run locally
Open `index.html` in a browser (online play and Web Workers need a web server, e.g. `python -m http.server`).

## License
Copyright (C) 2026 Bosco Hung Ka Yiu

This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version. It is distributed WITHOUT ANY WARRANTY. See the [LICENSE](LICENSE) file for the full text (SPDX: `AGPL-3.0-or-later`).

Versions published before this change (commits up to `be21d0f`) were released under the MIT License; copies obtained under MIT remain under MIT.
