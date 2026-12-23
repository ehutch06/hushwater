const fs=require('fs');
for(const [from,to] of [['dist/peerjs.min.js','peerjs.min.js'],['LICENSE','PeerJS-LICENSE.txt']])fs.copyFileSync('node_modules/peerjs/'+from,'app/'+to);
