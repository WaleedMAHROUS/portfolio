/* Short scan intro (about 6 s). Language chooser at the end. Returning visitors skip. */
(function(W){
  var T_SCAN=1450, N=4;
  W.runIntro=function(o){
    var el=document.getElementById('intro');if(!el){o.done();return}
    var cv=el.querySelector('canvas'),ctx=cv.getContext('2d'),H=el.querySelector('h2'),S=el.querySelector('.isub'),C=el.querySelector('.ichip'),
        bar=el.querySelector('.bar i'),lab=el.querySelector('.scanlab'),lang=el.querySelector('.lang'),skip=el.querySelector('.skip2');
    var data=o.data,start=performance.now(),ended=false,raf,dpr=Math.min(devicePixelRatio||1,2),w,h,reduced=o.reduced;
    function size(){w=innerWidth;h=innerHeight;cv.width=w*dpr;cv.height=h*dpr}
    size();addEventListener('resize',size);
    el.classList.remove('gone');document.body.classList.add('no-scroll');
    lang.style.display='none';
    function finish(l){
      if(ended)return;ended=true;cancelAnimationFrame(raf);removeEventListener('resize',size);
      el.classList.add('gone');document.body.classList.remove('no-scroll');o.done(l);
    }
    skip.onclick=function(){finish()};
    lang.querySelectorAll('button').forEach(function(b){b.onclick=function(){finish(b.dataset.l)}});
    var cur=-1;
    function setScan(i){
      cur=i;var s=data.scans[i];
      lab.textContent=(data.ui.scan+' '+(i+1)+' / '+N);
      H.textContent=s.name;S.textContent=s.sub;C.textContent=s.chip;
    }
    function frame(t){
      var e=t-start,total=T_SCAN*N,k=Math.min(1,e/total);
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
      // dot grid
      var gs=34,ph=(e*0.04)%gs;
      ctx.fillStyle='rgba(94,194,216,0.18)';
      for(var x=0;x<w;x+=gs)for(var y=0;y<h;y+=gs){ctx.fillRect(x,y,1.5,1.5)}
      // scan line
      var sc=Math.min(N-1,Math.floor(e/T_SCAN)),f=(e-sc*T_SCAN)/T_SCAN;
      if(e<total){
        if(sc!==cur)setScan(sc);
        var sy=h*(f<0.5?f*2:1-(f-0.5)*2)*0.9+h*0.05;
        var g=ctx.createLinearGradient(0,sy-60,0,sy+2);g.addColorStop(0,'rgba(242,178,51,0)');g.addColorStop(1,'rgba(242,178,51,0.35)');
        ctx.fillStyle=g;ctx.fillRect(0,sy-60,w,62);
        ctx.fillStyle='#f2b233';ctx.fillRect(0,sy,w,1.5);
        var fade=f<0.12?f/0.12:f>0.88?(1-f)/0.12:1;
        H.style.opacity=S.style.opacity=C.style.opacity=fade;
        bar.style.width=(k*100)+'%';
      }else if(!lang.dataset.shown){
        lang.dataset.shown=1;lang.style.display='flex';H.style.opacity=S.style.opacity=C.style.opacity=1;
        H.textContent=data.ui.chooseTitle;S.textContent='';C.textContent='';lab.textContent='';bar.style.width='100%';
        lang.querySelector('button').focus();
      }
      if(!ended)raf=requestAnimationFrame(frame);
    }
    if(reduced){total_skip();}else raf=requestAnimationFrame(frame);
    function total_skip(){
      // reduced motion: show the chooser straight away
      lang.style.display='flex';H.textContent=data.ui.chooseTitle;S.textContent=data.scans[0].sub;C.textContent='';lab.textContent='';bar.style.width='100%';
      lang.querySelector('button').focus();
    }
  };
})(window.W=window.W||{});
