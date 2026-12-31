# Side by Side

A driving simulator and racing game for up to 20 players. It is plain files with no build step. Races between friends run through the race server in `side-by-side-server`.

## Put it on Vercel

1. Install Node.js if you don't have it (nodejs.org).
2. Open a terminal in this folder, the one with `index.html` in it.
3. Run `npx vercel` and sign in. Accept the suggested answers. If it asks for a framework, choose **Other**, and leave the build command empty.
4. Run `npx vercel --prod`. It prints your link.

To update a copy you already have online, replace the files in the folder with these and run `npx vercel --prod` again. Then refresh the page on every phone. Everyone must be on the same version.

You can also put this folder in a GitHub repository and import that at vercel.com/new, with the same settings.

Open the link on both phones. If someone can't open it without signing in, turn off Deployment Protection in the project's settings on Vercel.

## Playing on your own

Pick a track, then tap **Play**. You choose how long the race is, how many cars you race (0 to 11) and how good they are. On **Easy** the other cars don't run away: they wait for you and get easier to pass near the end. None of this needs the internet once the page is open.

The first time someone plays, the game asks who is driving:

- **A little kid**: the car goes, turns and slows down by itself. You help it steer.
- **A big kid**: you drive, and the car helps in the turns.
- **A racing driver**: no help.

You can change it in **Settings**, under **How much help do you want?** The first three races also show what each button does.

## Race friends

1. One person taps **Make a room** and becomes the host. If the host leaves, someone else takes over and the room stays open.
2. The host taps **Invite a friend**, or the others type the code and tap **Join**. Up to 20 people can race.
3. The host picks the track, the length or laps, and how cars are chosen: everyone chooses, random cars, or one random car for all.
4. Everyone taps **I'm ready**. The host can tap **Start race** only when all players are ready. Someone who has lost connection doesn't count.
5. **Nudge** reminds people. A player's nudge asks the host to start. The host's nudge shows everyone who isn't ready a big **I'm ready** button. The host can also remove a player who never answers.

On a phone, **Restart** is behind the pause button as **Start again**. On a computer it's at the top of the screen. Alone, it restarts at once. For the host it restarts everyone. For everyone else it asks the host.

Going before green is allowed, but it costs you: your head start is added back to your time, plus 1 second.

**Fair race** (in Settings, under **More settings**) is on by default. Every car gets its standard setup, fresh tyres and the host's driving help. Each player keeps their own gearbox choice. The host can turn it off.

The drag strip gets wider as more people join, up to 20 lanes. The other tracks start in random order. On the lap tracks that is three to a row.

## Chat and voice

- In a room, type under **Chat**, or hold **Hold to talk** and speak. While driving, use the speech bubble and the microphone on the screen (**V** on a keyboard).
- The first time, the browser asks to use the microphone. Voice is phone-call quality and isn't recorded or kept.
- Turn it all off with **Chat and voice in rooms** in Settings. It starts off for **A little kid**.
- It needs the newest `side-by-side-server`.

## Driving

- **Fun** is the default. The car turns where you point it and never spins. Tap **Drift** while turning to slide, which fills your **Nitro**. Walls push you back onto the road. If you get stuck, the game puts you back. Cars far behind refill nitro faster. Nitro is off on the plain drag strip. Fun also adds a little push at low speed, so real cars' 0-100 times only match on Gentle.
- **Gentle, Real and Real, no aids** use the realistic handling.
- **Steering assistant**: Off, Light (follows the road when you let go) or Strong (steers itself, and you move left and right across the road). **Braking assistant** slows you for turns. Each player chooses their own, even in a fair race.
- **Touch steering**: slide, arrow buttons or tilting the phone. Works with the phone upright or sideways.
- **Automatic gas** (in Settings) drives forward by itself, so one hand can steer and brake.
- Holding **Nitro** also holds the gas.

- **Nitro** sits on the steering side: above the arrows or the slide pad, or in their place when you tilt.
- **Move the buttons** (in Settings, or behind the pause button) lets you drag each control and change its size. Everything snaps to a grid. Upright and sideways are saved separately, and so is each way of steering.
- **Autodrive** (the steering-wheel button, or **O** on a keyboard) drives your car for you: it steers, brakes, passes, avoids traffic and uses nitro and power-ups. Tap it again to take over. You can still steer or brake while it's on. It turns itself off at the finish. Phones stop web pages when you lock the screen or take a call, so keep the game open on the screen.
- After the finish the car brakes to a stop by itself, and cars that have finished can't be hit. **Drive around** on the results gives you the car back.
- After a crash the car mends itself, except on **Real, no aids**. Every race starts with an undamaged car.

## Cars and custom parts

- 27 different bodies, all designed for this game: supercars, hypercars, sports cars, muscle, saloons, hot hatches, SUVs, off-road, a 1960s classic, a rally car and track cars. Cars with real names use published power, weight and speed figures on the body that suits their type. They are not copies of how those cars look.
- **Custom parts** (Car tab): wheels, paint finish, rear wing, window tint, ride height, underglow, brake calipers and flame colour. They change the look only. Everyone in the room sees them.
- Power, gears, brakes and grip are in **Engine, brakes and gears**. With **Fair race** on, everyone gets the standard setup.

## Exhausts and sound

All sound is made by the game, with no recordings. Each kind of car has its own engine note and habits.

- Lifting off at high revs: pops, crackles or bangs. Changing down: a double bang. Changing up: one short brap.
- Rally and similar turbo cars bang quickly off the gas (anti-lag). Hold gas and brake at the line for launch-control flames.
- Lifting off a turbo: **pssshh** on most cars, **stututu** on rally cars, hot hatches and a few others.
- Big V8s mutter as they roll. Electric cars have no exhaust effects.

## Traffic, power-ups and sky

The host sets these in the Race tab. They also work alone.

- **Traffic**: off, one way or two way. In two-way traffic, cars come at you on the left. None on the drag strip or test ground.
- **Power-ups**: drive through one to carry it, up to three. Tap any of the three to use it, or hold it to throw it away. On a computer press **1**, **2** or **3**, or right-click one to throw it away.
  - **Surge** burst of speed, **Hunter** chases the car ahead, **Shockwave** throws back everyone close, **Storm** strikes the leader's road, **Trap** drops behind you, **Shield** blocks one hit, **Mend** repairs the car and fills nitro.
- **Sky**: automatic, sunny, sunset, cloudy, foggy or night. Rain is under **Weather**.
- **Drift boost**: the longer you hold a drift, the bigger the push when it ends. The bar and the sparks show how much you have.

## The start

When the host starts a race, everyone sees **Get ready**, then **3, 2, 1, GO** at the same moment.

## Losing connection

Close the page, lose signal or refresh, and you come back to the same place in the race with the same seat, for up to 4 minutes.

## Graphics

The game watches how smoothly it runs. If a phone can't keep up, it first cuts work you can't see, such as how often far cars think. Only if that isn't enough does **Auto** lower the sharpness. **High** turns everything on, for strong phones. **Low** is the lightest. The pause card shows how many pictures a second you're getting.

## Computer drivers

Alone, they race you as soon as you tap **Play**. In a room, the host adds them under **Computer drivers**, up to 20 cars in total.

- **Every driver decides for itself.** Several times a second it looks at the road, the other cars, the traffic, the power-ups and its place in the race, then picks where to go. Each has its own character: some squeeze through small gaps, some defend, some chase power-ups.
- They pass, block, brake, drift for nitro and use power-ups. They get exactly the same power, top speed and nitro as you would in the same car.
- **Easy, Medium and Hard** set how good they are. **Mixed** gives each one a random skill every race.
- **Boss** knows the track, drives on the limit, wastes nothing and defends first place. It never slows down for you. It has no extra speed, so it can be beaten, but only by driving better.
- They don't collect wins on the scoreboard.

## Tracks

- **Ten turns**: 100 km with ten turns, left and right, from 30° to 90°. It also comes in 20 km and 50 km. At full speed 100 km takes about 12 minutes.
- **Neon Harbour**: a 5 km night city lap with wide, fast corners.
- **One turn**: a straight, one smooth 30, 60 or 90 degree right turn, and another straight. 800 m to 10 km.
- **Drag strip**, **Copper Bay** and **Playground**.

## More numbers, watching and the scoreboard

- **More numbers** on the result card shows who reached 60 ft, 1/8 mile, 1/4 mile, 1/2 mile, 1 km, 1 mile, 3 km and so on first, with each car's time, speed and gap, and its times to 100, 200, 300, 400 and 500 km/h.
- Tap **Send a link to watch**, or have the other person type the code and tap **Watch that room instead**. Watchers can join in the middle of a race and see the places, scores and timing details.
- The scoreboard counts wins by name and keeps the last 12 races. It is stored on the host's phone, so let the same person make the room each time. Not finishing counts as last.

## Real car specs

Under **Car**, tap **Choose from 106 real cars**. You get that car's power, weight, driven wheels, 0-100 km/h time and top speed, on one of this game's own bodies.

- "Limited" means the maker limits the top speed. "Claimed" means nobody has proven it, such as the Jesko Absolut's 531 km/h.
- Power, torque, weight, 0-100 and top speed are published figures, rounded, with some gaps filled by estimates. The menu says so for those cars.
- Stopping distance, wheelspin and cornering feel are estimates for that kind of car, not measurements.
- 0-100 times were matched on Gentle. On the two Real settings you manage the wheelspin, so powerful rear-drive cars are slower off the line unless you feed the gas in.

The figures are in `physics/realcars.js`, one line per car, if you want to change them. If you do, `physics/realcal.js` no longer matches that car exactly.

## How the phones connect

Everyone connects to your race server, whose address is `SERVER` in `config.js`. It works from any network, and many rooms can run at once. If someone's connection drops, the game reconnects by itself and their seat is held for 45 seconds.

Tick **Show this room to everyone** to put a room in the Open rooms list. Otherwise only people with the code or link can join.

If `SERVER` is empty, the phones connect to each other instead, and the host's phone runs the room.

## Full screen on iPhone

Safari has no full-screen button for games. Tap Share, then **Add to Home Screen**, and open it from there.

## The code

- `physics/` has one file per system: tyre, suspension, steering, engine, transmission, differential, brakes, aids, aero, surface, deform (crashes), drift (measurement only), vehicle, presets (the original cars), realcars and realcal (real cars' figures) and tests.
- `game/` has the tracks, drawing, sound, controls, network (`net.js`, and `line.js` for the backup route), race timing, scoreboard, spectating and menus.
- `vendor/` has three.js and PeerJS, both under the MIT licence.

## Try it on a computer first

Run `npx serve` in this folder and open the address it prints. Opening `index.html` directly won't work, because browsers block modules from files.
