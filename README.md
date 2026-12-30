# Side by Side

A driving simulator and racing game for up to 20 players. It is plain files: no build step, no server and no database.

## Put it on Vercel

1. Install Node.js if you don't have it (nodejs.org).
2. Open a terminal in this folder, the one with `index.html` in it.
3. Run `npx vercel` and sign in. Accept the suggested answers. If it asks for a framework, choose **Other**, and leave the build command empty.
4. Run `npx vercel --prod`. It prints your link.

To update a copy you already have online, replace the files in the folder with these and run `npx vercel --prod` again. Then refresh the page on every phone. Everyone must be on the same version.

You can also put this folder in a GitHub repository and import that at vercel.com/new, with the same settings.

Open the link on both phones. If someone can't open it without signing in, turn off Deployment Protection in the project's settings on Vercel.

## Race friends

1. One person taps **Make a room**. That phone is the host. Use the fastest phone, on Wi-Fi, and keep the game open on it: if the host leaves, the room closes.
2. The host taps **Send the race link**, or the others type the code and tap **Join**. Up to 20 people can race.
3. The host picks the track, the length or laps, and how cars are chosen: everyone chooses, random cars, or one random car for all.
4. The host taps **Start race**. Nobody has to press Ready, it only shows who is.

**Restart** is at the top of the screen. Alone, it restarts at once. For the host it restarts everyone, after a second tap. For everyone else it asks the host.

Going before green is allowed, but it costs you: your head start is added back to your time, plus 1 second.

**Fair race** is on by default. Every car gets its standard setup, fresh tyres and the host's driving help. Each player keeps their own gearbox choice. The host can turn it off.

The drag strip gets wider as more people join, up to 20 lanes. The other tracks start in random order. On the lap tracks that is three to a row.

## Driving

- **Arcade** is the default. The car turns where you point it and never spins. Tap **Drift** (or stab the brake) while turning to slide, which fills your **Nitro**. Walls push you back onto the road. If you get stuck, the game puts you back. Cars far behind refill nitro faster. Nitro is off on the plain drag strip. Arcade also adds a little push at low speed, so real cars' 0-100 times only match on Easy.
- **Easy, Sport and Raw** use the realistic handling.
- **Steering assistant**: Off, Light (follows the road when you let go) or Strong (steers itself, and you move left and right across the road). **Braking assistant** slows you for turns. Each player chooses their own, even in a fair race.
- **Touch steering**: slide, arrow buttons or tilting the phone.

## Tracks

- **Neon Harbour**: a 5 km night city lap with wide, fast corners.
- **One-turn road**: a straight, one smooth 30, 60 or 90 degree right turn, and another straight. 800 m to 10 km.
- **Drag strip**, **Copper Bay circuit** and **Test ground**.

## Timing details, watching and the scoreboard

- **Timing details** on the result card shows who reached 60 ft, 1/8 mile, 1/4 mile, 1/2 mile, 1 km, 1 mile, 3 km and so on first, with each car's time, speed and gap, and its times to 100, 200, 300, 400 and 500 km/h.
- Tap **Send a link to watch**, or have the other person type the code and tap **Watch that room instead**. Watchers can join in the middle of a race and see the places, scores and timing details.
- The scoreboard counts wins by name and keeps the last 12 races. It is stored on the host's phone, so let the same person make the room each time. Not finishing counts as last.

## Real car specs

Under **Car**, tap **Choose from 106 real cars**. You get that car's power, weight, driven wheels, 0-100 km/h time and top speed, on one of this game's own bodies.

- "Limited" means the maker limits the top speed. "Claimed" means nobody has proven it, such as the Jesko Absolut's 531 km/h.
- Power, torque, weight, 0-100 and top speed are published figures, rounded, with some gaps filled by estimates. The menu says so for those cars.
- Stopping distance, wheelspin and cornering feel are estimates for that kind of car, not measurements.
- 0-100 times were matched on Easy. On Sport and Raw you manage the wheelspin, so powerful rear-drive cars are slower off the line unless you feed the gas in.

The figures are in `physics/realcars.js`, one line per car, if you want to change them. If you do, `physics/realcal.js` no longer matches that car exactly.

## How the phones connect

Race data goes straight to the host's phone and back (WebRTC). PeerJS's free public service introduces the devices, using the room code. Everyone needs internet for that step, even on the same Wi-Fi.

If a direct connection doesn't open within a few seconds, the game also tries a backup route through two free public message services (EMQX and HiveMQ). It is a little slower. Anyone who listens on those services could see the names, cars and positions sent that way. No other data is sent. You can remove them from `config.js`.

None of these free services promise to be up. Work and school networks may block all of them.

A full room of 20 needs roughly 3 to 4 megabits a second of upload from the host.

## Full screen on iPhone

Safari has no full-screen button for games. Tap Share, then **Add to Home Screen**, and open it from there.

## The code

- `physics/` has one file per system: tyre, suspension, steering, engine, transmission, differential, brakes, aids, aero, surface, deform (crashes), drift (measurement only), vehicle, presets (the original cars), realcars and realcal (real cars' figures) and tests.
- `game/` has the tracks, drawing, sound, controls, network (`net.js`, and `line.js` for the backup route), race timing, scoreboard, spectating and menus.
- `vendor/` has three.js and PeerJS, both under the MIT licence.

## Try it on a computer first

Run `npx serve` in this folder and open the address it prints. Opening `index.html` directly won't work, because browsers block modules from files.
