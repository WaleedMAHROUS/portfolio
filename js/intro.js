/* Loading intro (about 7 s): a plane on SAF flies airport to airport along a runway that fills like a progress bar,
   while a detection dog trots underneath. Four stages with text, then a language chooser. Returning visitors skip. */
(function(W){
  var T_STAGE=4300,N=4,X0=14,X1=626,RW=X1-X0;
  function airport(x){
    return '<g transform="translate('+x+',170)"><rect x="0" y="-22" width="62" height="22" rx="3" fill="#16294a" stroke="#2c4166"/>'+
      [6,16,26,36,46].map(function(a){return '<rect x="'+a+'" y="-15" width="6" height="5" rx="1" fill="#f2b233" opacity=".85"/>'}).join('')+
      '<rect x="64" y="-50" width="8" height="50" fill="#1b2f52" stroke="#2c4166"/><rect x="59" y="-60" width="18" height="11" rx="2" fill="#1f3a63" stroke="#2c4166"/>'+
      '<rect x="62" y="-57" width="12" height="3" fill="#f2b233"/><circle class="beacon" cx="68" cy="-64" r="2.4" fill="#ff6b6b"/></g>';
  }
  var SCENE='<svg viewBox="0 0 640 244" role="presentation" focusable="false">'+
    '<g opacity=".9">'+airport(X0)+airport(X1-72).replace('<g ','<g opacity=".8" ')+'</g>'+
    '<rect x="'+X0+'" y="170" width="'+RW+'" height="14" rx="3" fill="#12203a" stroke="#22365a"/>'+
    '<rect id="rfill" x="'+X0+'" y="170" width="0" height="14" rx="3" fill="#f2b233" opacity=".9"/>'+
    '<line x1="'+X0+'" y1="177" x2="'+X1+'" y2="177" stroke="#0a1220" stroke-width="1.5" stroke-dasharray="10 9" opacity=".7"/>'+
    '<g id="lights"></g><g id="trail"></g>'+
    '<g id="plane"><path d="M-28 -6 L-37 -23 L-24 -23 L-13 -7Z" fill="#f2b233"/><path d="M-30 0 Q-30 -8 -16 -9 L24 -9 Q37 -8 39 0 Q37 5 24 7 L-16 7 Q-30 7 -30 0Z" fill="#e8eef7"/>'+
    '<path d="M-4 3 L-17 23 L-6 23 L16 3Z" fill="#9fb0c8"/><ellipse cx="4" cy="14" rx="8" ry="3.6" fill="#5ec2d8"/>'+
    [-10,-4,2,8,14,20].map(function(a){return '<circle cx="'+a+'" cy="-3.6" r="1.4" fill="#5ec2d8"/>'}).join('')+
    '<rect x="-14" y="0" width="22" height="6" rx="3" fill="#6fd08c"/><text x="-3" y="5" text-anchor="middle" font-size="5.2" font-weight="700" fill="#0b3d2e" font-family="monospace">SAF</text></g>'+
    '<g id="dog"><g id="dbody"><line id="dtail" x1="-22" y1="-21" x2="-33" y2="-31" stroke="#d9a35b" stroke-width="4" stroke-linecap="round"/>'+
    '<line class="leg" id="l1" x1="-16" y1="-12" x2="-16" y2="0" stroke="#b87a35" stroke-width="4" stroke-linecap="round"/>'+
    '<line class="leg" id="l2" x1="8" y1="-12" x2="8" y2="0" stroke="#b87a35" stroke-width="4" stroke-linecap="round"/>'+
    '<rect x="-24" y="-26" width="38" height="16" rx="8" fill="#d9a35b"/>'+
    '<line class="leg" id="l3" x1="-11" y1="-12" x2="-11" y2="0" stroke="#d9a35b" stroke-width="4" stroke-linecap="round"/>'+
    '<line class="leg" id="l4" x1="12" y1="-12" x2="12" y2="0" stroke="#d9a35b" stroke-width="4" stroke-linecap="round"/>'+
    '<g id="dhead" transform="translate(15,-26)"><circle r="8.5" fill="#d9a35b"/><rect x="5" y="-3" width="12" height="7" rx="3.5" fill="#e8c28a"/><circle cx="16" cy="-0.5" r="2" fill="#1b1b1b"/>'+
    '<circle cx="2.5" cy="-3" r="1.4" fill="#1b1b1b"/><path d="M-3 -6 Q-9 -2 -6 6 Q-1 3 0 -4Z" fill="#a8742f"/></g>'+
    '<rect x="-3" y="-24" width="10" height="4" rx="2" fill="#f2b233"/></g></g></svg>';
  W.runIntro=function(o){
    var el=document.getElementById('intro');if(!el){o.done();return}
    var cv=el.querySelector('canvas'),ctx=cv.getContext('2d'),H=el.querySelector('h2'),S=el.querySelector('.isub'),C=el.querySelector('.ichip'),
        lab=el.querySelector('.scanlab'),pct=el.querySelector('.pct'),sc=el.querySelector('.scene'),lang=el.querySelector('.lang'),skip=el.querySelector('.skip2');
    var data=o.data,start=performance.now(),ended=false,raf,dpr=Math.min(devicePixelRatio||1,2),w,h,reduced=o.reduced;
    sc.innerHTML=SCENE;
    var $=function(id){return sc.querySelector('#'+id)},plane=$('plane'),dog=$('dog'),dhead=$('dhead'),dtail=$('dtail'),dbody=$('dbody'),rf=$('rfill'),tr=$('trail'),lt=$('lights');
    var legs=[$('l1'),$('l2'),$('l3'),$('l4')],lights=[],dots=[],ns='http://www.w3.org/2000/svg';
    for(var i=0;i<26;i++){var c=document.createElementNS(ns,'circle');c.setAttribute('cx',X0+10+i*(RW-20)/25);c.setAttribute('cy',191);c.setAttribute('r',1.9);c.setAttribute('fill','#2c4166');lt.appendChild(c);lights.push(c)}
    for(var j=0;j<22;j++){var d=document.createElementNS(ns,'circle');d.setAttribute('r',2.2);d.setAttribute('fill','#6fd08c');d.setAttribute('opacity',0);tr.appendChild(d);dots.push({el:d,x:0,y:0,t:-9e9})}
    var di=0,lastDrop=0;
    function size(){w=innerWidth;h=innerHeight;cv.width=w*dpr;cv.height=h*dpr}
    size();addEventListener('resize',size);
    el.classList.remove('gone');document.body.classList.add('no-scroll');
    lang.style.display='none';
    function finish(l){
      if(ended)return;ended=true;cancelAnimationFrame(raf);removeEventListener('resize',size);
      el.classList.add('gone');document.body.classList.remove('no-scroll');o.done(l);
    }
    skip.onclick=function(){finish(o.lang)};   /* the Skip click is a user gesture, so the welcome voice can start in the current language */
    lang.querySelectorAll('button').forEach(function(b){b.onclick=function(){finish(b.dataset.l)}});
    var cur=-1;
    function setStage(i){cur=i;var s=data.scans[i];lab.textContent=data.ui.scan+' '+(i+1)+' / '+N;H.textContent=s.name;S.textContent=s.sub;C.textContent=s.chip}
    function pos(k){return {x:62+k*(RW-120),y:162-98*Math.pow(Math.sin(Math.PI*k),.75)}}
    function scene(k,e,moving){
      var p=pos(k),q=pos(Math.min(1,k+.012)),a=Math.atan2(q.y-p.y,Math.max(.1,q.x-p.x))*180/Math.PI;a=Math.max(-24,Math.min(24,a));if(!moving)a=0;
      plane.setAttribute('transform','translate('+p.x.toFixed(1)+','+p.y.toFixed(1)+') rotate('+a.toFixed(1)+')');
      rf.setAttribute('width',(k*RW).toFixed(1));
      for(var i=0;i<lights.length;i++)lights[i].setAttribute('fill',(X0+10+i*(RW-20)/25)<X0+k*RW?'#f2b233':'#2c4166');
      if(moving&&e-lastDrop>70&&p.y<158){lastDrop=e;var d=dots[di++%dots.length];d.x=p.x-34;d.y=p.y+2;d.t=e;d.el.setAttribute('cx',d.x);d.el.setAttribute('cy',d.y)}
      for(var n=0;n<dots.length;n++){var t=(e-dots[n].t)/1100;if(t>=0&&t<1){dots[n].el.setAttribute('opacity',(1-t)*.8);dots[n].el.setAttribute('cy',dots[n].y+t*16)}else dots[n].el.setAttribute('opacity',0)}
      // dog: trots below the runway, sniffs, looks up when the plane passes overhead
      var dx=34+k*(RW-120),ph=e*.014,m=moving?1:0,bob=Math.sin(ph*2)*1.4*m,over=Math.abs(dx-p.x)<70&&p.y<150;
      dog.setAttribute('transform','translate('+dx.toFixed(1)+',238)');
      dbody.setAttribute('transform','translate(0,'+bob.toFixed(1)+')');
      var ha=over?-26:16+10*Math.sin(ph*2)*m;dhead.setAttribute('transform','translate(15,-26) rotate('+ha.toFixed(1)+')');
      dtail.setAttribute('x2',-33);dtail.setAttribute('y2',-31+Math.sin(e*.02)*4);
      for(var g=0;g<4;g++){var s=Math.sin(ph+(g%2?Math.PI:0)+(g>1?.6:0))*6*m,x=+legs[g].getAttribute('x1');legs[g].setAttribute('x2',x+s);legs[g].setAttribute('y2',-Math.max(0,Math.cos(ph+(g%2?Math.PI:0)+(g>1?.6:0)))*3*m)}
    }
    function frame(t){
      var e=Math.max(0,t-start),total=T_STAGE*N,k=Math.min(1,e/total);
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
      var gs=34;ctx.fillStyle='rgba(94,194,216,0.14)';
      for(var x=0;x<w;x+=gs)for(var y=0;y<h;y+=gs){ctx.fillRect(x,y,1.5,1.5)}
      var moving=e<total;
      scene(k,e,moving);
      if(moving){
        var st=Math.min(N-1,Math.floor(e/T_STAGE)),f=(e-st*T_STAGE)/T_STAGE;
        if(st!==cur)setStage(st);
        var fade=f<0.12?f/0.12:f>0.88?(1-f)/0.12:1;H.style.opacity=S.style.opacity=C.style.opacity=fade;
        pct.textContent=Math.round(k*100)+'%';
      }else if(!lang.dataset.shown){
        lang.dataset.shown=1;lang.style.display='flex';skip.style.display='none';H.style.opacity=S.style.opacity=C.style.opacity=1;
        H.textContent=data.ui.chooseTitle;S.textContent='';C.textContent='';lab.textContent='';pct.textContent='100%';
        lang.querySelector('button').focus();
      }
      if(!ended)raf=requestAnimationFrame(frame);
    }
    if(reduced){total_skip();}else raf=requestAnimationFrame(frame);
    function total_skip(){
      scene(1,0,false);lang.style.display='flex';H.textContent=data.ui.chooseTitle;S.textContent=data.scans[0].sub;C.textContent='';lab.textContent='';pct.textContent='100%';
      lang.querySelector('button').focus();
    }
  };
})(window.W=window.W||{});
