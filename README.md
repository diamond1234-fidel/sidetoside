# Side by Side

A driving simulator and two-player racing game. It is plain files: no build step, no server and no database.

## Put it on Vercel

1. Install Node.js if you don't have it (nodejs.org).
2. Open a terminal in this folder, the one with `index.html` in it.
3. Run `npx vercel` and sign in. Accept the suggested answers. If it asks for a framework, choose **Other**, and leave the build command empty.
4. Run `npx vercel --prod`. It prints your link.

To update a copy you already have online, replace the files in the folder with these and run `npx vercel --prod` again. Then refresh the page on every phone. Everyone must be on the same version.

You can also put this folder in a GitHub repository and import that at vercel.com/new, with the same settings.

Open the link on both phones. If someone can't open it without signing in, turn off Deployment Protection in the project's settings on Vercel.

## Race a friend

1. Put both phones on the same Wi-Fi. It isn't required, but it's the fastest and most reliable.
2. One of you taps **Make a room**, then **Send the race link**. The other opens the link, or types the code and taps **Join**.
3. Whoever made the room picks the track, length or laps. The friend taps **I'm ready**, then the host taps **Start race**.

Both cars are locked until green, so nobody can jump the start. Hold Gas and you go the moment it turns green.

**Fair race** is on by default. Both cars get their standard setup, fresh tyres and the host's driving help, whatever each phone was set to. Each player keeps their own gearbox choice. For the same speed, also pick the same car. The host can turn it off.

Keep the game open on both phones. Switching apps or locking the phone can drop the connection.

## Watching and the scoreboard

- Tap **Send a link to watch**, or have the other person type the code and tap **Watch that room instead**. Up to seven people can watch while two race.
- Watchers see both cars live and can change camera and who they follow. They can join in the middle of a race. The host must keep the game open on screen while someone joins.
- The scoreboard counts wins by name and keeps the last 12 races. It is stored on the host's phone, so let the same person make the room each time. Leaving a race before the finish counts as a loss.

## Real car specs

Under **Car**, tap **Choose from 55 real cars**. You get that car's power, weight, driven wheels, 0-100 km/h time and top speed, on one of this game's own bodies.

- "Limited" means the maker limits the top speed. "Claimed" means nobody has proven it, such as the Jesko Absolut's 531 km/h.
- Power, torque, weight, 0-100 and top speed are published figures, rounded, with some gaps filled by estimates. The menu says so for those cars.
- Stopping distance, wheelspin and cornering feel are estimates for that kind of car, not measurements.
- 0-100 times were matched on Easy. On Sport and Raw you manage the wheelspin, so powerful rear-drive cars are slower off the line unless you feed the gas in.

The figures are in `physics/realcars.js`, one line per car, if you want to change them. If you do, `physics/realcal.js` no longer matches that car exactly.

## How the phones connect

Race data goes straight from phone to phone (WebRTC). PeerJS's free public service introduces them, using the room code, and Google's public STUN server helps them find a path. Both phones need internet for that step, even on the same Wi-Fi. Some mobile networks and guest Wi-Fi block direct connections. The game then tries PeerJS's free public relays, which aren't guaranteed to be up. If it still fails, share a home Wi-Fi or hotspot, or put your own TURN relay in `config.js`.

## Full screen on iPhone

Safari has no full-screen button for games. Tap Share, then **Add to Home Screen**, and open it from there.

## The code

- `physics/` has one file per system: tyre, suspension, steering, engine, transmission, differential, brakes, aids, aero, surface, deform (crashes), drift (measurement only), vehicle, presets (the original cars), realcars and realcal (real cars' figures) and tests.
- `game/` has the tracks, drawing, sound, controls, network, race timing, scoreboard, spectating and menus.
- `vendor/` has three.js and PeerJS, both under the MIT licence.

## Try it on a computer first

Run `npx serve` in this folder and open the address it prints. Opening `index.html` directly won't work, because browsers block modules from files.
