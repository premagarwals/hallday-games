# Garuda Arcade — Patel Hall Day B113

A LAN party multiplayer game web app. One server hosts four games simultaneously. Players join from their phones by scanning a QR code or visiting the server's IP address. The host screen (laptop/TV) runs the game view; phones are the controllers.

Hosted by Prem Agarwal, Tusharanshu Pandey, and Aryan Kumar Singh.

---

## Architecture

- **Server**: Node.js + Express + Socket.IO (single process, four namespaces)
- **Client**: React + Vite (SPA, served as static files from the server in production)
- **Realtime**: Socket.IO namespaces — `/bomb-defuse`, `/one-car`, `/snake`, `/direction-chaos`
- **Game logic**: Entirely server-side via `setInterval` ticks. Clients only send inputs and render state.

---

## Production Setup (LAN)

### Requirements

- Node.js 18 or later
- All devices on the same Wi-Fi network

### Steps

```bash
# 1. Install dependencies
npm run install:all

# 2. Build the client
cd client && npm run build && cd ..

# 3. Start the server
cd server && npm start
```

The server starts on port `3000` and binds to `0.0.0.0` (all interfaces). It prints the LAN IP on startup:

```
Hallday running on 192.168.x.x:3000
```

### Opening the games

Open each game URL on the host device (laptop/TV connected to a big screen). Players scan the QR or type the URL on their phones.

| Game             | Host URL                              |
|------------------|---------------------------------------|
| Bomb Defuse      | `http://<LAN-IP>:3000/bomb-defuse`    |
| One Car Many Drivers | `http://<LAN-IP>:3000/one-car`    |
| Snake vs Runners | `http://<LAN-IP>:3000/snake`          |
| Direction Chaos  | `http://<LAN-IP>:3000/direction-chaos`|
| Invite / Landing | `http://<LAN-IP>:3000/`               |

The host opens the URL first — the first person to join a room becomes the host and sees the game view. All subsequent players see the phone controller view.

---

## Development Setup

Run the server and Vite dev server separately. The Vite config proxies `/api`, `/socket.io`, and `/uploads` to `localhost:3000`.

```bash
# Terminal 1 — server (all four games on port 3000)
cd server && npm run dev

# Terminal 2 — client dev server (port 5173)
cd client && npm run dev
```

Access the client at `http://localhost:5173`.

---

## How a Game Session Works

1. Host opens the game URL — joins as host, sees the game/host view.
2. Players join from phones — enter a nickname, see the waiting room.
3. Everyone taps "Ready". Game auto-starts when all active players are ready.
4. Game runs with server-side tick loop. State is broadcast via `game_state_update`.
5. On game end, `game_result` is emitted with scores. All players see the result screen.
6. Host or any player can trigger "Play Again" to reset to the waiting room.

If a player joins mid-game, they see a "Game In Progress" screen and wait for the next round.

---

## Games

### Bomb Defuse

**Players**: 1 or more
**Time**: 5 stages, 15 seconds each
**How it works**: Each player gets their own random puzzle to solve before the stage timer runs out. All players must solve their puzzle to advance the stage. Failing to solve in time ends the game immediately.

Puzzle types scale in difficulty across stages:
- Stage 1: single-digit addition, color identification
- Stage 2: two-digit arithmetic, 4-item color patterns
- Stage 3: multiplication, pattern recall, memory sequences
- Stage 4: multi-step math, longer patterns and memory
- Stage 5: compound expressions, 8-item sequences

Each puzzle is independently generated per player — no two players get the same puzzle even if there are only two people.

**Lose conditions**: Timer reaches 0 on any stage.

---

### One Car Many Drivers

**Players**: 2 or more (minimum: one car role + one obstacle role)
**Time**: 60 seconds
**How it works**: A car moves on a 7x14 grid. Multiple players share control of the car with asymmetric inputs. Obstacle players move blocks from the top of the grid to block the car's path.

**Roles**:
- **Driver** (2-player mode): full D-pad, all four directions
- **UpRight** (3+ players): controls only UP and RIGHT
- **DownLeft** (3+ players): controls only DOWN and LEFT
- **Obstacle**: moves a block left, right, or down (cannot go up); maximum 2 obstacles on screen at once. Obstacles drift down automatically over time and respawn at the top when they go off-screen.

**Lose condition**: Car collides with an obstacle.

---

### Snake vs Runners

**Players**: 2 or more (one snake, rest are runners)
**Time**: 20 seconds
**How it works**: One player is the snake on a 20x20 grid. The rest are runners — colored squares that move independently. The snake must catch all runners before time runs out. There is no food; the snake only grows by eating runners (grows 3 cells per catch). Runners win if any of them survive when the timer expires.

**Snake controls**: D-pad, standard four directions.
**Runner controls**: D-pad. Eaten runners see an "EATEN" screen and cannot move.

**Win condition (snake)**: All runners eaten before time runs out.
**Win condition (runners)**: At least one runner is alive when time expires.
**Lose condition (snake)**: Hits a wall or its own body.

---

### Direction Chaos

**Players**: 1 or more
**Time**: 20 seconds
**How it works**: Players navigate a 10x10 randomly generated maze from position (1,1) to the exit at (7,7). The catch: the direction controls are scrambled — pressing UP might actually move the player RIGHT, etc. The scramble map is shown to the Map Reader role but not the Navigator.

**Roles**:
- **Navigator**: moves the player with the D-pad (directions are scrambled)
- **Map Reader**: sees the maze and the current scramble map; cannot move
- **Scrambler**: can swap two directions in the scramble map (12-second cooldown)
- **Timer Watcher**: sees a large countdown display and the scramble reference

**Lose conditions**:
- Timer reaches 0
- Navigator hits a wall more than 3 times (wall crash limit)

---

## Project Structure

```
hallday/
  server/
    index.js              — Express + Socket.IO server, binds all four game namespaces
    gameManager.js        — Room lifecycle: join, ready, tick loop, input routing, scores
    games/
      bombDefuse.js
      oneCarManyDrivers.js
      snakeGame.js
      directionChaos.js
    photoHandler.js       — Photo upload endpoint (used in result screen)
  client/
    src/
      App.jsx             — React Router routes for all four games + landing page
      socket.js           — createSocket() factory
      components/
        InvitePage.jsx    — Landing / invitation page
        GamePage.jsx      — Wrapper: socket lifecycle, fail overlay, taunt overlay, PHD watermark
        WaitingRoom.jsx
        NicknameScreen.jsx
        ResultScreen.jsx
        SoundManager.jsx  — Web Audio API sound effects (no audio files)
      games/
        BombDefuse/
        OneCarManyDrivers/
        SnakeGame/
        DirectionChaos/
          HostView.jsx    — Big screen display
          PlayerView.jsx  — Phone controller UI
      styles/
        globals.css       — Design system: neon colors, fonts, animations
```
