/* Can everything be reached, and does everything answer? */
const ENTRY = { town: [728, 272], woods: [640, 246], shore: [60, 96], clinic: [200, 212], shelter: [200, 212], shop: [144, 178], loft: [152, 182], home_hester: [128, 164], home_ada: [128, 164], home_linus: [128, 164], home_ottoline: [128, 164], home_sol: [128, 164] };
module.exports = async (B, ok) => {
  await B.eval(require('./helpers') + 'T.auto(); LW.S.set.season="2"; LW.S.flags={key:1,first:1,letter:1}; LW.S.lives.met=1; LW.S.lives.calls={thimble:1,barley:1,nutmeg:1,quaver:1};');
  for (const m in ENTRY) for (const season of ['town', 'woods', 'shore'].includes(m) ? [0, 1, 2, 3] : [2]) {
    const r = await B.eval(`LW.S.set.season='${season}'; T.go('${m}',${ENTRY[m]}); T.alone(); const bad=[]; let n=0; const seen=new Set();
      const ids={has:k=>k!=='sit'&&k!=='hidehedge'};
      for(const o of LW.world.objs){ if(!o.id||!ids.has(o.id))continue; n++; const cells=T.cells.filter(c=>Math.hypot(c[0]-o.x,c[1]-o.y)<70); if(!T.stand(t=>t.o===o,cells)) bad.push(o.id+'@'+o.x+','+o.y+(o.n!==undefined?'#'+o.n:'')); }
      const key=new Set(T.cells.map(c=>(c[0]>>3)+','+(c[1]>>3))), can=(x,y,d=1)=>{const i=x>>3,j=y>>3;for(let a=-d;a<=d;a++)for(let b=-d;b<=d;b++)if(key.has((i+a)+','+(j+b)))return true;return false};
      const M=LW.MAPS['${m}']; for(const s of (M.spots&&M.spots.items)||[]){const q=LW.world.near(s[0],s[1]); if(!q||!can(q[0],q[1])) bad.push('spot '+s);}
      for(const d of M.doors) if(!can(d.side?(d.side==='left'?14:M.w-14):d.x+d.w/2, d.y+(d.side?d.h/2:M.outdoor||d.up?14:-4),2)) bad.push('door '+d.to);
      for(const s of M.seats||[]) if(!can(s[0],s[1]+12,2)) bad.push('seat '+s);
      for(const id in LW.PEOPLE_PLAN) for(const e of LW.PEOPLE_PLAN[id]) if(e[1]==='${m}'&&!can(e[2],e[3])) bad.push('plan '+id+' '+e.slice(2,4));
      return {n,cells:T.cells.length,bad};`);
    ok(`${m} (season ${season}): ${r.n} things and every spot can be reached`, !r.bad.length, r.bad.join('; '));
  }
  /* doors, walked through with the keyboard */
  await B.eval(`LW.S.set.season='2'; T.auto(false)`);
  for (const [from, x, y, key, to] of [['town', 527, 246, 'ArrowUp', 'clinic'], ['clinic', 200, 232, 'ArrowDown', 'town'], ['clinic', 37, 90, 'ArrowUp', 'loft'], ['loft', 152, 190, 'ArrowDown', 'clinic'], ['town', 117, 246, 'ArrowUp', 'shelter'], ['shelter', 200, 232, 'ArrowDown', 'town'], ['town', 834, 246, 'ArrowUp', 'shop'], ['shop', 144, 192, 'ArrowDown', 'town'], ['town', 891, 486, 'ArrowUp', 'home_sol'], ['home_sol', 128, 176, 'ArrowDown', 'town'], ['town', 24, 262, 'ArrowLeft', 'woods'], ['woods', 700, 248, 'ArrowRight', 'town'], ['town', 1014, 262, 'ArrowRight', 'shore'], ['shore', 24, 92, 'ArrowLeft', 'town']]) {
    await B.eval(`LW.main.arrive('${from}',${x},${y},'down');T.alone()`); await B.down(key); let there = true; try { await B.until(`LW.world.id==='${to}'`, 4000); } catch (e) { there = false; } await B.up(key); await B.until('!LW.ui.locked');
    const at = await B.eval(`return [LW.world.id,Math.round(LW.player.x),Math.round(LW.player.y),LW.world.hit(LW.player.x-5,LW.player.y-4,10,5)]`); ok(`door: ${from} to ${to}`, there && !at[3], at.join()); await B.wait(150);
    ok(`  and it does not bounce back`, await B.eval(`return LW.world.id==='${to}'&&!LW.ui.locked`));
  }
  /* no walls can be crossed: run at random for a while in each place */
  await B.eval('T.auto()'); for (const m in ENTRY) { const r = await B.eval(`T.go('${m}',${ENTRY[m]}); T.alone(); const key=new Set(T.cells.map(c=>(c[0]>>3)+','+(c[1]>>3))),W=LW.world,p=LW.player,read=LW.input.read,M=W.map,d=M.doors; M.doors=[]; let out=0,far=0,a=0; const sx=p.x,sy=p.y; LW.input.read=()=>{}; for(let i=0;i<20000;i++){ if(i%25===0)a=Math.floor(Math.random()*8)*Math.PI/4; LW.input.x=Math.cos(a);LW.input.y=Math.sin(a);LW.input.run=true; p.update(.033,false); if(!M.outdoor&&(p.y>d[0].y+1||d[1]&&p.y<d[1].y+d[1].h)){p.x=sx;p.y=sy;} if(W.hit(p.x-5,p.y-4,10,5)||p.x<4||p.y<4||p.x>M.w-4||p.y>M.h+2)out++; far=Math.max(far,Math.hypot(p.x-sx,p.y-sy)); } LW.input.read=read; LW.input.clear(); M.doors=d; return [out,Math.round(far)];`); ok(`${m}: 20000 random steps, never inside a wall`, r[0] === 0, r.join()); }
  /* walking by tapping: random journeys must arrive */
  for (const m of ['town', 'woods', 'shore', 'clinic', 'shelter']) { const r = await B.eval(`T.go('${m}',${ENTRY[m]}); T.alone(); const p=LW.player,read=LW.input.read,d=LW.world.map.doors; LW.world.map.doors=[]; LW.input.read=()=>{}; LW.input.x=LW.input.y=0; let lost=0; const bad=[]; for(let i=0;i<60;i++){ const c=LW.pick(T.cells); p.goal=LW.world.path(p.x,p.y,c[0],c[1]); let n=0; while(p.goal&&n++<3000)p.update(.03,false); if(Math.hypot(p.x-c[0],p.y-c[1])>9){lost++;bad.push([p.x|0,p.y|0,c[0],c[1]].join())} } LW.input.read=read; LW.world.map.doors=d; return [lost,bad.slice(0,5).join(' ')];`); ok(`${m}: 60 tapped walks arrive`, r[0] === 0, r.join()); }
  /* every kind of thing answers when looked at */
  for (const m in ENTRY) { const r = await B.eval(`LW.S.coins=50; T.choose=['Only a minute','Leave it','Not yet','Not now']; T.go('${m}',${ENTRY[m]}); T.alone(); LW.input.touch=false; const res=[],seen={}; for(const o of LW.world.objs.slice()){ if(!o.id||seen[o.id]>1)continue; const cells=T.cells.filter(c=>Math.hypot(c[0]-o.x,c[1]-o.y)<70); if(!T.stand(t=>t.o===o,cells))continue; seen[o.id]=(seen[o.id]||0)+1; LW.inter.target=null; const act=LW.act(); await LW.wait(90); const w=LW.ui.stack[0]; const said=!!(w||LW.ui.dlg||LW.player.sit); while(LW.ui.stack.length){LW.ui.stack[LW.ui.stack.length-1].close();await LW.wait(30);} await act; await T.idle(); LW.player.stand(); res.push(o.id+(LW.world.id==='${m}'?'':' moved')); if(LW.world.id!=='${m}'){T.go('${m}',${ENTRY[m]});T.alone();} } return res;`); ok(`${m}: everything answers (${r.length})`, r.length > 0 && !r.some(x => /moved/.test(x)), [...new Set(r)].join(' ')); }
};
