Anfrage
cd /tmp/claude-0/-home-claude/0e9f7318-7fa7-5d88-ac36-3ef4526170f6/scratchpad/uf27 && cat > test.js <<'EOF'
const FB=require('./sim.js');
function run(seed,diff,human){
  const rng=FB.mulberry(seed);
  const s=new FB.Sim({home:{data:FB.TEAMS[0],kit:FB.TEAMS[0].kit},away:{data:FB.TEAMS[1],kit:FB.TEAMS[1].kit},difficulty:diff,humanSide:human?0:-1,rng,halfLen:150});
  s.begin();
  const ev={};let bad=0,steps=0;const phases={};
  for(let i=0;i<60*340&&s.phase!=='fulltime';i++){
    if(human){ // simple scripted human: run toward goal, shoot sometimes
      s.input.mx=1;s.input.mz=Math.sin(i/90)*0.5;s.input.sprint=true;
      if(i%200===50)s.btn('shoot',true); if(i%200===80)s.btn('shoot',false);
      if(i%330===10)s.btn('pass',true); if(i%330===14)s.btn('pass',false);
      if(i%500===100)s.btn('switch',true);
    }
    s.update(1/60);
    if(s.phase==='halftime'&&s.phaseT>0.5)s.startSecondHalf();
    for(const e of s.events)ev[e.type]=(ev[e.type]||0)+1; s.events.length=0;
    phases[s.phase]=(phases[s.phase]||0)+1;
    const b=s.ball; if(![b.x,b.y,b.z,b.vx,b.vy,b.vz].every(Number.isFinite))bad++;
    for(const p of s.players) if(![p.x,p.z,p.vx,p.vz,p.face].every(Number.isFinite))bad++;
    steps++;
  }
  return {seed,diff,score:s.score,phase:s.phase,clock:s.clockStr(),bad,steps,ev,poss:s.possPct(),stats:s.teams.map(t=>t.stats),phases};
}
for(const [seed,d,h] of [[1,'normal',false],[2,'hard',false],[3,'normal',true],[4,'legend',true]]){
  const r=run(seed,d,h);console.log(JSON.stringify(r));
}
EOF
node test.js
