# Happy Birthday, Gabby!

A lightweight, Minion-themed interactive birthday website built with pure HTML, CSS, and JavaScript (no build step required).

## Features
- **Make a Wish (Main Screen)**: Peeking birthday Minion mascot, custom-illustrated 2-tier Minion birthday cake, and 5 interactive candles (tap individually, blow all out, or blow using your microphone) with confetti celebration.
- **Birthday Letter**: Banana-yellow folded envelope with a blue wax seal that opens to reveal a customizable letter.
- **Growing 3D ASCII Sunflowers (`sunflowers.py`)**: Real-time 3D ASCII sunflower bouquet growing from scratch inside a dark terminal card, followed by a random Minion pop-up (Bob, Stuart, or Kevin) presenting the bouquet.
- **Flip Notes**: Interactive 3D flip cards for reasons you appreciate her and inside jokes.
- **Passive Background Music**: Plays your own `.mp3` or a built-in gentle Web Audio API birthday chime automatically.

## How to Personalize
1. Open `config.js` in any text editor.
2. Edit `recipientName`, `birthdayDate`, `letter`, `flowers`, `flipCards`, and `music`.
3. To use your own song, create an `assets/` folder, add your `.mp3` file, and set `music.audioSrc` in `config.js`.

## How to Run Locally
- **Quick Preview**: Double-click `index.html`.
- **With Local Server (recommended for mic & audio)**:
  ```powershell
  python -m http.server 8000
  ```
  Then open `http://localhost:8000`.
