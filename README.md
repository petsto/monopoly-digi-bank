<div align="center">

<a href="https://monopoly-digibank.vercel.app"><img src="docs/screenshots/banner.png" alt="Monopoly Bank: lose the paper money, keep the family drama" width="100%"></a>

**A digital bank for family Monopoly night.**<br>
Put one phone or tablet on the table and let it handle the money. No lost bills, no suspicious banker.

### [🎲 Play it now](https://monopoly-digibank.vercel.app)

No install, no account.

<br>

![Vue 3](https://img.shields.io/badge/Vue_3-42b883?style=flat-square&logo=vuedotjs&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite_8-646cff?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS_4-0ea5e9?style=flat-square&logo=tailwindcss&logoColor=white)
![6 languages](https://img.shields.io/badge/languages-6-E67E22?style=flat-square)

</div>

## Paying rent, but fun

<img src="docs/screenshots/demo.gif" alt="Dad pays Mia 10 coins: pick who pays, pick who gets paid, pick the amount, and the coins fly across the board" width="270" align="right">

Pick who pays, who gets paid, and how much. The coins fly across the board and both balances update.

- 💸 **Player to player.** Rent, trades and debts in a few taps.
- 🏦 **To and from the bank.** Collect for passing Start, pay your taxes.
- ⚠️ **Low balance warning.** Balances start to wobble at 3 coins or less.
- 💀 **Automatic bankruptcy.** Hit zero and you're out. Whoever you owed gets what you had left.
- 🏆 **A winner, always.** Play until one player is left, or end early and the richest player wins. Confetti included.
- 📜 **Transaction log.** Settles every "I already paid you!" with the last 50 payments.
- 🔊 **8-bit sound effects.** Coins, jackpots and a sad tune for the bankrupt. There is a mute button.
- 💾 **Safe to close.** The game is saved in your browser, so a refresh doesn't end it.

<br clear="both">

## See it in action

<table>
  <tr>
    <th width="25%">Create your player</th>
    <th width="25%">Send money</th>
    <th width="25%">Check the log</th>
    <th width="25%">Crown the winner</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/players.png" alt="Player editor with a name field, 12 colors and a grid of pixel-art avatars"></td>
    <td><img src="docs/screenshots/transfer.png" alt="Transfer screen: Dad pays Mia 5 coins"></td>
    <td><img src="docs/screenshots/history.png" alt="Transaction log listing payments and a bankruptcy"></td>
    <td><img src="docs/screenshots/winner.png" alt="Game over screen: Mia wins with 85 coins"></td>
  </tr>
</table>

## Pick a buddy

50 animated pixel-art characters and 12 colors. They blink, hop, cheer when they get paid and shiver when they have to pay. Can't decide? Hit **🎲 Surprise me**.

<div align="center">
  <img src="docs/screenshots/avatars.png" alt="All 50 pixel-art avatars, from robots and dragons to unicorns and cupcakes" width="760">
</div>

## How to play

1. **Set the starting coins.** 20 by default, or any amount you like.
2. **Add 2 to 4 players.** Each one picks a name, a color and a buddy.
3. **Play Monopoly as usual**, with the real board and dice. Use the app whenever money changes hands.
4. **Last one standing wins.**

> [!NOTE]
> The bank lives on one shared device. Games don't sync between phones.

## Speaks your language

🇬🇧 English · 🇧🇬 Български · 🇲🇰 Македонски · 🇷🇸 Srpski · 🇷🇴 Română · 🇩🇪 Deutsch

The app starts in your browser's language if it's on the list, and you can switch at any time, even mid-game.

**Want to add yours?** Copy [`src/i18n/locales/en.js`](src/i18n/locales/en.js), translate the values, and add one line to [`src/i18n/index.js`](src/i18n/index.js).

## Run it locally

You need Node.js 22.12+ or 24+.

```bash
git clone https://github.com/petsto/monopoly-digi-bank.git
cd monopoly-digi-bank
npm install
npm run dev
```

Then open [localhost:5173](http://localhost:5173). `npm run build` creates a production build in `dist/`, and `npm test` runs the tests.

### Under the hood

There is no backend, and the graphics and sounds are made entirely in code:

- **Avatars** are 32×32 grids of text, compiled to SVG ([`src/avatars`](src/avatars))
- **Sounds** are synthesised with the Web Audio API ([`useSound.js`](src/composables/useSound.js))
- **Smoke, coins and sparkles** are drawn on a tiny canvas and scaled up for chunky pixels ([`useEffects.js`](src/composables/useEffects.js))
- **Game state** is kept in `localStorage` ([`useGameState.js`](src/composables/useGameState.js))

---

<div align="center">
<sub>A fan-made companion for family game nights. Not affiliated with or endorsed by Hasbro. MONOPOLY is a trademark of Hasbro.</sub>
</div>
