// DamageNumbers is built from @aige/runtime damage-numbers.ts with Node stripTypeScriptTypes.
class DamageNumbers {
    live = [];
    serial = 0;
    host;
    constructor(host){
        this.host = host;
    }
    push(hit) {
        if (!hit || !Array.isArray(hit.pos) || hit.pos.length !== 3 || !hit.pos.every(Number.isFinite) || !Number.isFinite(hit.amount) || hit.amount <= 0) return;
        const [x, y, z] = hit.pos;
        const node = this.host.ownerDocument.createElement('span');
        node.className = 'aige-damage';
        node.setAttribute('aria-hidden', 'true');
        node.textContent = (hit.incoming ? '−' : '') + hit.amount + (hit.crit ? '!' : '');
        node.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;user-select:none;white-space:nowrap;display:none;' + 'font:italic 900 ' + (hit.crit ? '27' : '21') + 'px/1 Arial,sans-serif;letter-spacing:-.04em;' + 'text-shadow:0 2px 2px #081623,0 0 4px #07111f;-webkit-text-stroke:2.6px #16202d;paint-order:stroke fill';
        node.style.color = hit.incoming ? '#ff897c' : hit.crit ? '#ffce54' : '#fff6da';
        if (typeof hit.color === 'string') node.style.color = hit.color;
        if (this.live.length >= 48) this.live.shift().node.remove();
        this.host.appendChild(node);
        this.live.push({
            node,
            age: 0,
            x,
            y: y + (Number.isFinite(hit.height) ? hit.height : 1.6),
            z,
            clearance: Number.isFinite(hit.clearance) ? Math.max(0, hit.clearance) : 0,
            lane: [
                1,
                -1,
                2,
                -2,
                0
            ][this.serial++ % 5]
        });
    }
    advance(seconds) {
        if (!(seconds > 0)) return;
        for(let i = this.live.length - 1; i >= 0; --i){
            const item = this.live[i];
            item.age += seconds;
            if (item.age >= .82) {
                item.node.remove();
                this.live.splice(i, 1);
            }
        }
    }
    draw(project) {
        if (!this.live.length) return;
        const w = this.host.clientWidth, h = this.host.clientHeight;
        const placed = [];
        for(let i = this.live.length - 1; i >= 0; --i){
            const { node, age, x, y, z, lane, clearance } = this.live[i];
            const p = project(x, y, z);
            if (!p || !(p[0] >= 0 && p[0] <= w && p[1] >= 0 && p[1] <= h)) {
                node.style.display = 'none';
                continue;
            }
            const t = age / .82;
            const scale = 1 + .32 * Math.sin(Math.min(1, t * 4) * Math.PI);
            const half = Math.min(w / 2, Math.max(16, (node.textContent?.length ?? 1) * 8 + 5) * scale);
            const left = Math.max(half, Math.min(w - half, p[0] + lane * (25 + 15 * t)));
            const target = p[1] - clearance - 16 - 12 * Math.abs(lane) - 60 * t * (2 - t);
            let top = Math.max(18, target);
            const step = target < 42 ? 31 : -31;
            for(let attempt = 0; attempt < 6; attempt++){
                if (!placed.some((r)=>Math.abs(r.x - left) < r.half + half && Math.abs(r.y - top) < 30)) break;
                if (top + step < 18 || top + step > h - 18) break;
                top += step;
            }
            placed.push({
                x: left,
                y: top,
                half
            });
            node.style.display = '';
            node.style.transform = 'translate(' + left.toFixed(1) + 'px,' + top.toFixed(1) + 'px) translate(-50%,-50%) scale(' + scale.toFixed(2) + ')';
            node.style.opacity = String(Math.min(1, (1 - t) * 3.5));
        }
    }
    clear() {
        for (const item of this.live)item.node.remove();
        this.live.length = this.serial = 0;
    }
}


const BattleReadout = (() => {
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none';
  document.getElementById('overlay').after(host);
  const numbers = new DamageNumbers(host);
  const height = a => a.training ? 1.53 : [1.82,1.77,2.54,3.66][a.kind] ?? 1.82;
  const stunStart = new WeakMap();
  function stars(enemy,offset) {
    if (!(enemy.hp > 0 && enemy.stun > 0) || !enemy.root.visible) return '';
    let start=stunStart.get(enemy);
    if (!start || enemy.stun>start.left+.001 || t-start.time>start.duration) {
      start={time:t,duration:enemy.stun};
      stunStart.set(enemy,start);
    }
    start.left=enemy.stun;
    const progress=Math.min(1,enemy.stun/start.duration);
    const zoom=1+.22*Math.sin(Math.min(1,(t-start.time)*5)*Math.PI);
    let svg = '<svg aria-label="眩晕" width="60" height="26" viewBox="-30 -13 60 26" style="display:block;overflow:visible;opacity:'+Math.min(1,enemy.stun*6).toFixed(2)+';transform:scale('+zoom.toFixed(2)+');filter:drop-shadow(0 1px 2px #41210a)"><ellipse rx="21" ry="5" stroke="#513316" stroke-width="3" fill="none"/><ellipse rx="21" ry="5" pathLength="100" stroke-dasharray="'+(100*progress).toFixed(1)+' 100" stroke="#fff1a5" stroke-linecap="round" stroke-width="2" fill="none"/>';
    for(let i=0;i<3;i++){
      const a=t*5+i*Math.PI*2/3;
      const x=(21*Math.cos(a)).toFixed(1), y=(5*Math.sin(a)).toFixed(1);
      svg+='<path transform="translate('+x+' '+y+') scale('+(1+.20*Math.sin(a)).toFixed(2)+') rotate('+Math.round(20*Math.sin(a*2))+')" fill="'+(i?'#ffd04d':'#fff3ae')+'" stroke="#653510" stroke-width=".9" d="M0 -7 2 -2 7 -2 3 1 4 6 0 3 -4 6 -3 1 -7 -2 -2 -2Z"/>';
    }
    return tag(enemy.p,height(enemy),svg+'</svg>','rail-stun','margin-top:-'+(offset+8)+'px');
  }
  return {
    height,stars,
    hide(value) { host.hidden=value; },
    hit(enemy,amount,weak) {
      numbers.push({pos:[enemy.p.x,0,enemy.p.z],height:height(enemy),amount,crit:weak,clearance:enemy.stun>0?34:6});
    },
    taken(p,amount) { numbers.push({pos:[p.x,0,p.z],height:1.85,amount,incoming:true}); },
    advance(dt) { numbers.advance(dt); },
    draw() { numbers.draw((x,y,z)=>viewProject({x,z},y)); },
    clear() { numbers.clear(); }
  };
})();
