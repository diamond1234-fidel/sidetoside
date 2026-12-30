// How the two phones find each other. The default is PeerJS's free public service and a public STUN server.
// If a race over mobile data won't connect, add a TURN relay from any provider to iceServers:
//   {urls:'turn:your-relay:3478', username:'…', credential:'…'}
export const PEER={debug:0,config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]}};
