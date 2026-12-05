/* Orthographic canvas globe: shaded land dots, graticule, atmosphere, great-circle arcs, markers. */
(function(W){
  var D2R=Math.PI/180;
  var KCOL={career:'#f2b233',training:'#5ec2d8',projects:'#b79cff',trainees:'#6fd39a'};
  var BZ=0.86;   /* default zoom: the globe starts a little smaller than before */
  function Globe(canvas,opts){
    var self=this;
    this.c=canvas;this.ctx=canvas.getContext('2d');
    this.land=opts.land;this.markers=opts.markers;this.arcs=opts.arcs;this.onPick=opts.onPick;
    this.lon0=38*D2R;this.lat0=22*D2R;this.zoom=BZ;this.vx=0;this.vy=0;
    this.names={};this.selected=null;this.hover=null;this.auto=!opts.reduced;this.reduced=!!opts.reduced;
    this.t=0;this.dragging=false;this.ptrs={};this.pinch0=0;this.zoom0=BZ;this.running=false;this.moved=0;
    this.anim=null;this.dpr=Math.min(window.devicePixelRatio||1,2);
    this.byId={};this.markers.forEach(function(m){self.byId[m.id]=m});
    this.resize=this.resize.bind(this);window.addEventListener('resize',this.resize);
    if(window.ResizeObserver)new ResizeObserver(this.resize).observe(canvas.parentNode);
    var c=canvas;
    c.addEventListener('pointerdown',function(e){self.down(e)});
    c.addEventListener('pointermove',function(e){self.move(e)});
    c.addEventListener('pointerup',function(e){self.up(e)});
    c.addEventListener('pointercancel',function(e){self.up(e,true)});
    c.addEventListener('wheel',function(e){e.preventDefault();self.setZoom(self.zoom*(e.deltaY<0?1.12:0.89));self.auto=false},{passive:false});
    this.resize();
  }
  var P=Globe.prototype;
  P.resize=function(){
    var r=this.c.parentNode.getBoundingClientRect();
    this.w=Math.max(200,r.width);this.h=Math.max(200,r.height);
    this.c.width=Math.round(this.w*this.dpr);this.c.height=Math.round(this.h*this.dpr);
    this.draw();
  };
  P.R=function(){return Math.min(this.w,this.h)*0.4*this.zoom};
  P.setZoom=function(z){this.zoom=Math.max(0.55,Math.min(4,z))};
  P.proj=function(lon,lat,r){
    r=r||1;var la=lat*D2R,lo=lon*D2R,cl=Math.cos(la);
    var X=cl*Math.sin(lo)*r,Y=Math.sin(la)*r,Z=cl*Math.cos(lo)*r;
    var c0=Math.cos(this.lon0),s0=Math.sin(this.lon0),cp=Math.cos(this.lat0),sp=Math.sin(this.lat0);
    var x1=X*c0-Z*s0,z1=X*s0+Z*c0;
    return [x1,Y*cp-z1*sp,Y*sp+z1*cp];
  };
  P.scr=function(p){var R=this.R();return [this.w/2+p[0]*R,this.h/2-p[1]*R]};
  P.theme=function(){
    var s=getComputedStyle(document.documentElement);
    return {ocean:s.getPropertyValue('--globe-ocean').trim()||'#0b1730',land:s.getPropertyValue('--globe-land').trim()||'#7f93b3',glow:s.getPropertyValue('--globe-glow').trim()||'94,194,216',
      text:s.getPropertyValue('--text').trim()||'#fff',bg:s.getPropertyValue('--bg').trim()||'#000',light:document.documentElement.getAttribute('data-theme')==='light'};
  };
  P.hex=function(h){
    h=h.replace('#','');if(h.length===3)h=h.split('').map(function(x){return x+x}).join('');
    return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)];
  };
  P.draw=function(){
    var ctx=this.ctx,w=this.w,h=this.h,R=this.R(),cx=w/2,cy=h/2,th=this.theme();
    ctx.setTransform(this.dpr,0,0,this.dpr,0,0);ctx.clearRect(0,0,w,h);
    // atmosphere
    var g=ctx.createRadialGradient(cx,cy,R*0.96,cx,cy,R*(1.28+(W.voiceLevel||0)*0.1));
    var vl=W.voiceLevel||0;g.addColorStop(0,'rgba('+th.glow+','+(0.38+vl*0.42).toFixed(3)+')');g.addColorStop(1,'rgba('+th.glow+',0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R*1.4,0,6.2832);ctx.fill();
    // ocean
    var og=ctx.createRadialGradient(cx-R*0.35,cy-R*0.4,R*0.1,cx,cy,R);
    og.addColorStop(0,th.light?'#f5f9fd':'#17305a');og.addColorStop(1,th.ocean);
    ctx.fillStyle=og;ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.fill();
    ctx.strokeStyle='rgba('+th.glow+',0.5)';ctx.lineWidth=1.2;ctx.stroke();
    // graticule
    ctx.strokeStyle='rgba('+th.glow+',0.13)';ctx.lineWidth=1;ctx.beginPath();
    var lo,la,i,p,s,pen;
    for(lo=-180;lo<180;lo+=30){pen=false;for(la=-90;la<=90;la+=4){p=this.proj(lo,la);if(p[2]>0){s=this.scr(p);pen?ctx.lineTo(s[0],s[1]):ctx.moveTo(s[0],s[1]);pen=true}else pen=false}}
    for(la=-60;la<=60;la+=30){pen=false;for(lo=-180;lo<=180;lo+=4){p=this.proj(lo,la);if(p[2]>0){s=this.scr(p);pen?ctx.lineTo(s[0],s[1]):ctx.moveTo(s[0],s[1]);pen=true}else pen=false}}
    ctx.stroke();
    // land dots with lighting (4 brightness buckets)
    var d=this.land.d,q=this.land.q,n=d.length,lc=this.hex(th.land),buckets=[[],[],[],[]],night=[],sun=this.sun();
    var c0=Math.cos(this.lon0),s0=Math.sin(this.lon0),cp=Math.cos(this.lat0),sp=Math.sin(this.lat0);
    for(i=0;i<n;i+=2){
      var lon=d[i]/q*D2R,lat=d[i+1]/q*D2R,cl=Math.cos(lat);
      var X=cl*Math.sin(lon),Y=Math.sin(lat),Z=cl*Math.cos(lon);
      var x1=X*c0-Z*s0,z1=X*s0+Z*c0,y2=Y*cp-z1*sp,z2=Y*sp+z1*cp;
      if(z2<=0.02)continue;
      if(X*sun[0]+Y*sun[1]+Z*sun[2]<-0.06){night.push(cx+x1*R,cy-y2*R);continue}
      var lit=-0.45*x1+0.5*y2+0.74*z2;
      var b=lit>0.75?3:lit>0.5?2:lit>0.25?1:0;
      buckets[b].push(cx+x1*R,cy-y2*R);
    }
    var sz=Math.max(1.3,R/150),alphas=[0.35,0.55,0.8,1];
    for(i=0;i<4;i++){
      var br=0.55+i*0.2,arr=buckets[i];
      ctx.fillStyle='rgba('+Math.min(255,lc[0]*br|0)+','+Math.min(255,lc[1]*br|0)+','+Math.min(255,lc[2]*br|0)+','+alphas[i]+')';
      for(var k=0;k<arr.length;k+=2)ctx.fillRect(arr[k]-sz/2,arr[k+1]-sz/2,sz,sz);
    }
    // night side: land dots glow like faint city lights, plus the day and night line
    ctx.fillStyle=th.light?'rgba(120,80,10,0.55)':'rgba(242,178,51,0.5)';
    for(i=0;i<night.length;i+=2)ctx.fillRect(night[i]-sz/2,night[i+1]-sz/2,sz*0.9,sz*0.9);
    var su=[sun[0],sun[1],sun[2]],ua=Math.abs(su[1])<0.9?[0,1,0]:[1,0,0];
    var bx=[ua[1]*su[2]-ua[2]*su[1],ua[2]*su[0]-ua[0]*su[2],ua[0]*su[1]-ua[1]*su[0]],bl=Math.hypot(bx[0],bx[1],bx[2]);bx=[bx[0]/bl,bx[1]/bl,bx[2]/bl];
    var by=[su[1]*bx[2]-su[2]*bx[1],su[2]*bx[0]-su[0]*bx[2],su[0]*bx[1]-su[1]*bx[0]];
    ctx.strokeStyle='rgba('+th.glow+',0.28)';ctx.lineWidth=1;ctx.setLineDash([3,5]);ctx.beginPath();
    var pen2=false;
    for(var aa=0;aa<=360;aa+=5){var ar=aa*D2R,tv=this.rot([bx[0]*Math.cos(ar)+by[0]*Math.sin(ar),bx[1]*Math.cos(ar)+by[1]*Math.sin(ar),bx[2]*Math.cos(ar)+by[2]*Math.sin(ar)]);
      if(tv[2]>0){var sx2=cx+tv[0]*R,sy2=cy-tv[1]*R;pen2?ctx.lineTo(sx2,sy2):ctx.moveTo(sx2,sy2);pen2=true}else pen2=false}
    ctx.stroke();ctx.setLineDash([]);
    // arcs
    var self=this;this.arcs.forEach(function(a,ai){self.drawArc(ctx,a,ai)});
    // markers
    this._lab=[];this.markers.forEach(function(m){self.drawMarker(ctx,m,th)});this.placeLabels(ctx,th);
  };
  P.arcPts=function(a,b,steps){
    var A=this.byId[a],B=this.byId[b];if(!A||!B)return [];
    var u=this.vec(A.lon,A.lat),v=this.vec(B.lon,B.lat);
    var dot=Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1]+u[2]*v[2])),om=Math.acos(dot),out=[];
    var so=Math.sin(om)||1e-6,lift=0.05+om*0.16;
    for(var i=0;i<=steps;i++){
      var t=i/steps,s1=Math.sin((1-t)*om)/so,s2=Math.sin(t*om)/so,r=1+lift*Math.sin(Math.PI*t);
      out.push([(u[0]*s1+v[0]*s2)*r,(u[1]*s1+v[1]*s2)*r,(u[2]*s1+v[2]*s2)*r]);
    }
    return out;
  };
  P.vec=function(lon,lat){var la=lat*D2R,lo=lon*D2R,cl=Math.cos(la);return [cl*Math.sin(lo),Math.sin(la),cl*Math.cos(lo)]};
  P.rot=function(v){
    var c0=Math.cos(this.lon0),s0=Math.sin(this.lon0),cp=Math.cos(this.lat0),sp=Math.sin(this.lat0);
    var x1=v[0]*c0-v[2]*s0,z1=v[0]*s0+v[2]*c0;return [x1,v[1]*cp-z1*sp,v[1]*sp+z1*cp];
  };
  P.drawArc=function(ctx,a,ai){
    var pts=this.arcPts(a[0],a[1],48),R=this.R(),cx=this.w/2,cy=this.h/2,self=this,sel=this.selected;
    var hot=sel&&(sel===a[0]||sel===a[1]);
    ctx.lineWidth=hot?2:1.2;ctx.lineCap='round';
    var prev=null,proj=pts.map(function(p){return self.rot(p)});
    var frac=this.born?Math.max(0,Math.min(1,(this.t-this.born-1100-ai*260)/1500)):1;if(this.born&&frac>=1&&this.t-this.born>6000)this.born=null;
    for(var i=1;i<proj.length;i++){
      var p0=proj[i-1],p1=proj[i];
      var vis=(p0[2]>-0.02||Math.hypot(p0[0],p0[1])>1)&&(p1[2]>-0.02||Math.hypot(p1[0],p1[1])>1);
      var front=p0[2]>0&&p1[2]>0;
      if(!(front||(vis&&p0[2]>-0.3)))continue;
      if(!front&&Math.hypot(p0[0],p0[1])<1)continue;
      var t=i/proj.length;if(t>frac)break;
      ctx.strokeStyle='rgba(242,178,51,'+(hot?0.95:0.16+0.2*Math.sin(Math.PI*t))+')';
      ctx.beginPath();ctx.moveTo(cx+p0[0]*R,cy-p0[1]*R);ctx.lineTo(cx+p1[0]*R,cy-p1[1]*R);ctx.stroke();
    }
    // travelling pulse
    if(frac<1)return;
    var tt=((this.t*0.00022+ai*0.173)%1),idx=Math.min(proj.length-1,Math.floor(tt*(proj.length-1))),pp=proj[idx];
    if(pp&&pp[2]>0){ctx.fillStyle='#fff3c9';ctx.beginPath();ctx.arc(cx+pp[0]*R,cy-pp[1]*R,2.2,0,6.2832);ctx.fill()}
  };
  P.drawMarker=function(ctx,m,th){
    var p=this.proj(m.lon,m.lat);m._vis=p[2]>0.05;if(!m._vis)return;
    var s=this.scr(p),col=KCOL[m.k]||'#f2b233',sel=this.selected===m.id,hov=this.hover===m.id;
    var pop=this.born?Math.max(0,Math.min(1,(this.t-this.born-900)/700)):1;if(pop<=0)return;ctx.globalAlpha=pop;
    m._x=s[0];m._y=s[1];
    var ph=this.reduced?0.5:((this.t*0.0012+m.lon*0.05)%1);
    ctx.strokeStyle=col;ctx.globalAlpha=(1-ph)*0.8*pop;ctx.lineWidth=1.5;
    ctx.beginPath();ctx.arc(s[0],s[1],5+ph*15,0,6.2832);ctx.stroke();ctx.globalAlpha=pop;
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(s[0],s[1],sel||hov?6.5:4.6,0,6.2832);ctx.fill();
    ctx.strokeStyle=th.light?'#fff':'#08101d';ctx.lineWidth=1.5;ctx.stroke();
    var name=this.names[m.id];
    if(name&&pop>=1)(this._lab=this._lab||[]).push({m:m,x:s[0],y:s[1],name:name,sel:sel,hov:hov,pri:sel?100:hov?90:m.k==='career'?50:m.id==='sa'?45:m.id==='sd'?20:10});
    ctx.globalAlpha=1;
  };
  /* label placement without collisions: try right, left, above, below; hide labels that cannot fit (they show on hover or select) */
  P.placeLabels=function(ctx,th){
    var L=this._lab||[];this._lab=[];if(!L.length)return;
    var narrow=this.w<560,sz=narrow?11:12;
    ctx.font=(document.documentElement.lang==='ar'?'"Plex Sans Arabic"':'"Plex Sans"')+',sans-serif';
    var placed=[],dots=L.map(function(l){return [l.x-8,l.y-8,l.x+8,l.y+8]}),self=this;
    L.sort(function(a,b){return b.pri-a.pri});
    function hit(r){
      for(var i=0;i<placed.length;i++){var q=placed[i];if(r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1])return true}
      for(var j=0;j<dots.length;j++){var d=dots[j];if(r[0]<d[2]&&r[2]>d[0]&&r[1]<d[3]&&r[3]>d[1])return true}
      return false;
    }
    L.forEach(function(l){
      ctx.font=(l.sel||l.hov?'600 ':'500 ')+sz+'px '+(document.documentElement.lang==='ar'?'"Plex Sans Arabic"':'"Plex Sans"')+',sans-serif';
      var tw=ctx.measureText(l.name).width+4,h=sz+9,x=l.x,y=l.y,
          opts=[[x+10,y-h/2],[x-10-tw,y-h/2],[x-tw/2,y-h-8],[x-tw/2,y+9]],pick=null;
      for(var i=0;i<opts.length;i++){
        var o=opts[i],r=[o[0]-2,o[1],o[0]+tw+2,o[1]+h];
        if(r[0]<4||r[2]>self.w-4||r[1]<4||r[3]>self.h-4)continue;
        if(!hit(r)){pick=o;placed.push(r);break}
      }
      if(!pick&&(l.sel||l.hov)){pick=opts[0];placed.push([pick[0],pick[1],pick[0]+tw,pick[1]+h])}
      if(!pick)return;
      ctx.lineWidth=3;ctx.strokeStyle=th.light?'rgba(244,241,234,.95)':'rgba(8,16,29,.9)';ctx.strokeText(l.name,pick[0],pick[1]+h-8);
      ctx.fillStyle=th.text;ctx.fillText(l.name,pick[0],pick[1]+h-8);
    });
  };
  P.hit=function(x,y){
    var best=null,bd=22*22;
    this.markers.forEach(function(m){if(!m._vis)return;var dx=m._x-x,dy=m._y-y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=m.id}});
    return best;
  };
  P.pos=function(e){var r=this.c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  P.down=function(e){
    this.c.setPointerCapture&&this.c.setPointerCapture(e.pointerId);
    var p=this.pos(e);this.ptrs[e.pointerId]=p;this.moved=0;this.auto=false;this.anim=null;
    var ids=Object.keys(this.ptrs);
    if(ids.length===2){var a=this.ptrs[ids[0]],b=this.ptrs[ids[1]];this.pinch0=Math.hypot(a[0]-b[0],a[1]-b[1]);this.zoom0=this.zoom}
    this.dragging=true;this.vx=this.vy=0;this.start=p;
  };
  P.move=function(e){
    var p=this.pos(e);
    if(!this.ptrs[e.pointerId]){var hid=this.hit(p[0],p[1]);if(hid!==this.hover){this.hover=hid;this.c.style.cursor=hid?'pointer':'';this.kick()}return}
    var old=this.ptrs[e.pointerId];this.ptrs[e.pointerId]=p;
    var ids=Object.keys(this.ptrs);
    if(ids.length===2){
      var a=this.ptrs[ids[0]],b=this.ptrs[ids[1]],dd=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(this.pinch0)this.setZoom(this.zoom0*dd/this.pinch0);this.moved+=5;this.kick();return;
    }
    var dx=p[0]-old[0],dy=p[1]-old[1];this.moved+=Math.abs(dx)+Math.abs(dy);
    var k=1/(this.R())*0.95;
    this.lon0-=dx*k;this.lat0+=dy*k;this.lat0=Math.max(-1.25,Math.min(1.25,this.lat0));
    this.vx=-dx*k;this.vy=dy*k;this.kick();
  };
  P.up=function(e,cancel){
    var was=this.ptrs[e.pointerId];delete this.ptrs[e.pointerId];this.pinch0=0;
    if(Object.keys(this.ptrs).length===0){
      this.dragging=false;
      if(!cancel&&this.moved<7&&was){var h=this.hit(was[0],was[1]);if(h){this.select(h,true)}}
    }
    this.kick();
  };
  P.select=function(id,fromUser){
    this.selected=id;this.goTo(id);
    if(this.onPick)this.onPick(id,fromUser);this.kick();
  };
  P.clear=function(){this.selected=null;this.kick()};
  P.goTo=function(id){
    var m=this.byId[id];if(!m)return;
    var tl=m.lon*D2R,tp=Math.max(-1.0,Math.min(1.0,m.lat*D2R*0.8));
    this.anim={t0:performance.now(),dur:this.reduced?1:800,l0:this.lon0,p0:this.lat0,l1:tl,p1:tp,z0:this.zoom,z1:Math.max(this.zoom,1.25)};
    var d=((tl-this.lon0+Math.PI*3)%(Math.PI*2))-Math.PI;this.anim.l1=this.lon0+d;
    this.kick();
  };
  P.reset=function(){
    this.anim={t0:performance.now(),dur:this.reduced?1:700,l0:this.lon0,p0:this.lat0,l1:38*D2R,p1:22*D2R,z0:this.zoom,z1:BZ};
    var d=((this.anim.l1-this.lon0+Math.PI*3)%(Math.PI*2))-Math.PI;this.anim.l1=this.lon0+d;
    this.selected=null;this.auto=!this.reduced;this.kick();
  };
  /* cinematic entrance: the Earth spins in from far away, arcs draw themselves, markers pop in */
  P.flyIn=function(){
    var now=performance.now();this.born=this.reduced?null:now;
    if(this.reduced){this.kick();return}
    this.zoom=0.62;this.lon0=38*D2R+Math.PI*0.95;this.lat0=0.5;
    this.anim={t0:now,dur:3600,l0:this.lon0,p0:0.5,l1:38*D2R,p1:22*D2R,z0:0.62,z1:BZ};
    this.kick();
  };
  P.born=null;
  P.sun=function(){
    var n=new Date(),doy=(n-Date.UTC(n.getUTCFullYear(),0,0))/864e5,dec=-23.44*D2R*Math.cos(2*Math.PI/365*(doy+10)),
        lo=(12-(n.getUTCHours()+n.getUTCMinutes()/60))*15*D2R,cd=Math.cos(dec);
    return [cd*Math.sin(lo),Math.sin(dec),cd*Math.cos(lo)];
  };
  P.kick=function(){if(!this.running){this.running=true;this.last=performance.now();var s=this;requestAnimationFrame(function f(t){s.frame(t,f)})}};
  P.start=function(){this.visible=true;this.kick()};
  P.stop=function(){this.visible=false};
  P.frame=function(t,f){
    var dt=Math.min(50,t-this.last);this.last=t;this.t=t;
    if(this.anim){
      var k=Math.min(1,(t-this.anim.t0)/this.anim.dur),e=1-Math.pow(1-k,3),a=this.anim;
      this.lon0=a.l0+(a.l1-a.l0)*e;this.lat0=a.p0+(a.p1-a.p0)*e;this.zoom=a.z0+(a.z1-a.z0)*e;if(k>=1)this.anim=null;
    }else if(!this.dragging){
      if(Math.abs(this.vx)>1e-5||Math.abs(this.vy)>1e-5){
        this.lon0+=this.vx;this.lat0=Math.max(-1.25,Math.min(1.25,this.lat0+this.vy));this.vx*=0.94;this.vy*=0.94;
      }else if(this.auto&&!this.reduced){if(!this.selected)this.lon0+=dt*0.000022}
    }
    this.draw();
    var needs=this.visible&&(!this.reduced||this.anim||this.dragging||Math.abs(this.vx)>1e-5);
    if(this.visible&&!this.reduced)needs=true;
    if(needs&&!document.hidden){var s=this;requestAnimationFrame(function(tt){s.frame(tt,f)})}else this.running=false;
  };
  W.Globe=Globe;W.KCOL=KCOL;
})(window.W=window.W||{});
