# Side by Side

A driving simulator and two-player racing game. It is plain files: no build step, no server and no database.

## Put it on Vercel

1. Install Node.js if you don't have it (nodejs.org).
2. Open a terminal in this folder, the one with `index.html` in it.
3. Run `npx vercel` and sign in. Accept the suggested answers. If it asks for a framework, choose **Other**, and leave the build command empty.
4. Run `npx vercel --prod`. It prints your link.

You can also put this folder in a GitHub repository and import that at vercel.com/new, with the same settings.

Open the link on both phones. If someone can't open it without signing in, turn off Deployment Protection in the project's settings on Vercel.

## Race a friend

1. Put both phones on the same Wi-Fi. It isn't required, but it's the fastest and most reliable.
2. One of you taps **Make a room**, then **Send the link**. The other opens the link, or types the code and taps **Join**.
3. Whoever made the room picks the track, length or laps. The friend taps **I'm ready**, then the host taps **Start race**.

On the drag strip, hold Brake and Gas together, then let go of Brake on green.

Keep the game open on both phones. Switching apps or locking the phone can drop the connection.

## How the phones connect

Race data goes straight from phone to phone (WebRTC). PeerJS's free public service introduces them, using the room code, and Google's public STUN server helps them find a path. Both phones need internet for that step, even on the same Wi-Fi. Some mobile networks and guest Wi-Fi block direct connections. If that happens, share a home Wi-Fi or hotspot, or add a TURN relay in `config.js`.

## Full screen on iPhone

Safari has no full-screen button for games. Tap Share, then **Add to Home Screen**, and open it from there.

## The code

- `physics/` has one file per system: tyre, suspension, steering, engine, transmission, differential, brakes, aids, aero, surface, deform (crashes), drift (measurement only), vehicle, presets (the cars) and tests.
- `game/` has the tracks, drawing, sound, controls, network, race timing and menus.
- `vendor/` has three.js and PeerJS, both under the MIT licence.

## Try it on a computer first

Run `npx serve` in this folder and open the address it prints. Opening `index.html` directly won't work, because browsers block modules from files.
