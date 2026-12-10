# HEXICON

**Hexicon** is a fan-recreation of the word game Capitals by NimbleBit (with some added flavors). I'm not affiliated with NimbleBit in any capacity whatsoever.

## How to play

The goal of the game is to capture all of your opponent's land on a grid with hexagonal tiles. Each player starts with a tile, their capital. The tiles around it are neutral tiles with a letter on each of them for the players to spell words and capture land.

### Your turn

1. Select neutral tiles to spell a word. The tiles don't have to touch each other and can be picked in any order, but the word is read in the order you select them. Words must be at least two letters long.
2. Submit the word. If it is in the dictionary, the move is played.

### Capturing

- Selected tiles that touch your land are captured and become yours.
- Selected tiles that touch each other count as one group. If any tile in a group touches your land, the whole group is captured, even the tiles that don't touch your land themselves.
- Selected tiles that aren't connected to your land are not captured. They stay as neutral territory and get a new letter.
- Enemy tiles next to the tiles you capture also turn neutral.

### Capitals

- Capturing next to an enemy capital destroys said capital, and you get an extra turn.
- A player who lost their capital gets a new one at the start of their next turn, as long as they still have land.

### Passing

- Each turn has a time limit of 60, 90, or 120 seconds, and if it runs out your turn is passed.
- If both players pass in a row, or no word can be spelt from the letters left, the neutral tiles are redealt with new letters.

## Game Modes

Hexicon currently has three ways to play:

1. **Online**: two players can play together online by creating and joining an online game room.
2. **Local**: two players on a shared device can also play against each other.
3. **Bot**: play against a bot on different difficulty levels.

## Special Tiles

Both special tiles are optional and can be turned on separately:

1. **Bomb**: capturing the bomb blasts enemy tiles within two tiles of the bomb, turning them neutral.
2. **Wildcard**: a purple tile with a "?" that can substitute a missing letter in a word that you're trying to spell. It is used up when a player captures it.

## Some Design Decisions That I Want to Highlight

### Gameplay

#### I. Tile placement

The bomb and wildcard can swing games, so I put in some heuristics to keep games from relying too much on luck. The general idea is that when a special tile is placed, the game picks a random tile that's about equally far from both players' land. On top of that, each one has its own rules:

- **Bomb**: stays away from the capitals and from the player who moves next, and it also prefers tiles with a rare letter so it isn't easy to snatch up immediately.
- **Wildcard**: it is only placed when there isn't one on the board and the turn number is a multiple of 5. I picked an odd number so that the player who gets first dib on a newly appeared wildcard alternates. It also doesn't land on the bomb tile, and if no tile is fair enough, no wildcard is placed that turn.

#### II. Letter-planting

Every time letters are dealt, I plant a real word in the letter pool first, then fill the remaining tiles with random letters and shuffle them.

This makes sure that there's always at least one word that can be spelt on a freshly dealt grid.

### Bot

#### I. Bot logic

I wanted the bot to mimic the playstyle of a person, and not to play like a computer, so I devised a logic path for it to follow each turn:

1. Looks at only some of the neutral tiles, with a bias toward tiles near its land.
2. Works out which words those tiles can spell.
3. Remembers some of the words, with a bias toward more common ones.
4. Places the words on the grid.
5. Scores each placement and picks one. Higher scores are more likely to be picked, but it's not guaranteed, so the bot can still make mistakes.

Since it's heuristic-based and runs on tunable values, the hard bot uses the same logic as the easy bot. It just makes fewer mistakes and focuses more on how much a move is actually worth (it has weaker biases).

#### II. Heuristic over machine learning

I did think about training a neural network for the bot's logic but the heuristics already play well enough, so I stuck with them.

A trained model would need data and training, and I'd have to redo it every time the rules change, which happens quite often since I intend to add more special rules to spice things up. When I added the bomb tile and wildcard tile, I only had to add a bit of code for each one. I can also see and explain why the bot does what it does, and adjust certain values manually.

Using heuristics also means that it runs instantly in the browser with no cost of loading and running an expensive neural network model.

#### III. Bot that's easy to follow

After getting feedback from some playtesters (especially ones whose English isn't very strong), I found that it was hard for them to follow which word the bot chose and how it changed the grid.

The bot also played too fast, so they didn't have enough time to get ready for their own turn.

So now the bot waits a random few seconds (to mimic scanning and thinking about which words to play), then selects its tiles one by one and stops for a moment on the finished word before submitting it.

### UX and UI

#### I. Color-blind palette

In my design language, I use colors a lot to encode information. Because of that, Hexicon also uses colors to show information about the game state, but people don't all see colors the same way, and some are color-blind in one way or another.

So I adjusted the colors to be as easy to tell apart as I could. I also added a color-blind palette that should work with the main types of color blindness.

#### II. Audio design

The volume control follows how loud sounds seem to people (decibel scale) instead of raw values.

Every letter the player selects plays a higher note than the last note, so spelling a word sounds like it's building up to something (a pretty common technique in game design).

Capturing tiles, bomb tiles, wildcard tiles, and reaching the end of the game each have their own sound effect.

The sounds are all generated in the browser, so there are no audio files.

---

## Tech Stack

1. **Website**: Next.js 16 (App Router), React 19 and TypeScript, styled with Tailwind CSS 4. The light and dark themes use `next-themes`.
2. **Online rooms**: Cloudflare Workers and Durable Objects, built with PartyServer. The browser connects to a room through PartySocket.
3. **Game logic**: plain TypeScript in `src/game`.
4. **Sound**: generated in the browser with the Web Audio API.
5. **Dictionary**: Node scripts to build the word lists from the Re-Enable word list and a word frequency list.
6. **Tooling**: Wrangler for the room server, ESLint and Prettier.
7. **Design**: Inter and JetBrains Mono fonts and Material Symbols icons.

## Future Improvement Considerations

1. More special tiles.
2. A bot that plays the special tiles more deliberately.
3. Player statistics and a history of games.
4. Accessibility improvements.

These are exploratory and may or may not be implemented in the future.

---

## Feedback

If you have feedback, suggestions, or ideas then feel free to open an issue or reach out at:
phantanhoancuong@gmail.com

---

## Acknowledgements

| Source           | Used for                               | License              |
| ---------------- | -------------------------------------- | -------------------- |
| Re-Enable        | The list of valid words, by Jacob Drew | MIT                  |
| FrequencyWords   | Word frequencies, by Hermit Dave       | MIT and CC BY-SA 4.0 |
| Material Symbols | Icons, by Google                       | Apache 2.0           |
| Inter            | Font, by Rasmus Andersson              | OFL 1.1              |
| JetBrains Mono   | Font, by JetBrains                     | OFL 1.1              |

The full license texts are on the About page in the game.
