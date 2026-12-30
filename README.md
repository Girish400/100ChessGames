# 100 Chess Games

[Open the trainer](https://girish400.github.io/100ChessGames/) or open index.html directly. The trainer works offline without a server or build.

Pick the winning side and a game. Right and left arrows step through one player's move at a time. Home and End jump to the start and finish. Click a move to revisit it. The board rotates to the winning side by default.

Solid arrows show the next move. Dashed arrows show selected lines of attack, defense or control after that move. Hide the arrows to practice prediction. The counters show moves played by each side.

The collection includes familiar traps and constructed practice games from named openings. The exercises illustrate checkmate, including mistakes by the losing side. They are not historical records or recommendations for best play. Notes are generated from the positions with short Stockfish 17.1 searches for comparisons and additional explanations for selected traps. Engine comparisons are approximate.

## Verification

The 100 game sequences in games.js were generated with Python chess and independently replayed with chess.js. To repeat the independent check with Node.js, run

```sh
npm install --no-save chess.js@1.4.0
node verify.cjs
```

The test checks distinct games, legal moves, notation, every displayed position, each analysis arrow, and checkmate before move 50 with 50 wins per side.
