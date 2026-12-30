// The address of your race server (see the side-by-side-server folder), for example:
//   export const SERVER='https://side-by-side-server.onrender.com';
// Leave it empty to connect the phones to each other without a server, as described further down.
export const SERVER='https://sidebackend.vercel.app';

// How the phones find each other. The default is PeerJS's free public service, a public STUN server, and PeerJS's
// free public relays for people on mobile data or strict Wi-Fi. The relays come with no promise that they are up.
// If a race over mobile data won't connect, add a TURN relay from any provider to iceServers:
//   {urls:'turn:your-relay:3478', username:'…', credential:'…'}
export const PEER={debug:0,config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]}};

// The backup way in, when two devices can't reach each other directly: free public message services, with no promise
// that they are up. Anyone who listens there could see the names and car positions sent this way, and nothing else is sent.
export const RELAYS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
