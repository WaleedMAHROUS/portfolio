/* App: data loading, i18n, routing, rendering, theme, text size, audio, intro. */
(function(W){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S={lang:'en',shared:null,content:{},land:null,globe:null,audio:{},view:'globe',path:'whm',filter:'all'};
  var VIEWS=['globe','expertise','journey','credentials','tools','contact','cv'];
  var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
  var json=function(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.json()})};
  var C=function(){return S.content[S.lang]};
  var U=function(){return C().ui};

  function pickLang(){
    var q=(location.search.match(/[?&]lang=(ar|en)/)||[])[1];
    return q||store.get('wm_lang')||((navigator.language||'en').slice(0,2)==='ar'?'ar':'en');
  }
  function applyLang(l,noRender){
    S.lang=l;store.set('wm_lang',l);
    var d=document.documentElement,c=C();
    d.lang=l;d.dir=c.dir;document.title=c.meta.title;
    $('meta[name=description]').content=c.meta.description;
    $('meta[property="og:title"]').content=c.meta.title;$('meta[property="og:description"]').content=c.meta.description;
    $('meta[property="og:locale"]').content=l==='ar'?'ar_AR':'en_US';
    if(!noRender)renderAll();
    if(S.setSizeLabel)S.setSizeLabel();
  }
  function loadLang(l){
    if(S.content[l])return Promise.resolve();
    return json('data/content.'+l+'.json').then(function(c){S.content[l]=c});
  }

  /* ---------- rendering ---------- */
  function renderChrome(){
    var u=U();
    $('.skip').textContent=u.skipLink;
    var nav=$('#nav');nav.innerHTML=VIEWS.map(function(v){return '<a href="#'+v+'" data-v="'+v+'">'+esc(u.nav[v])+'</a>'}).join('');
    nav.setAttribute('aria-label',u.nav.globe);
    $('#langBtn').textContent=u.langBtn;$('#langBtn').setAttribute('aria-label',u.langAria);
    $('#fsm').setAttribute('aria-label',u.textSmaller);$('#fsp').setAttribute('aria-label',u.textLarger);
    $('#themeBtn').setAttribute('aria-label',u.theme);
    $('#footTxt').textContent=u.footer;$('#replay').textContent=u.replayIntro;
    $('#bn').textContent=C().hero.name;
    $('#brandMark').textContent=S.lang==='ar'?'و م':'WM';
  }
  function contactLinks(){
    var s=S.shared.contact,u=U(),q=encodeURIComponent,m=function(b){return 'subject='+q(u.msgSubject)+'&body='+q(b).replace(/%0A/g,'%0D%0A')};
    /* ready-to-send messages in the language the page is open in */
    return {wa:'https://wa.me/'+s.whatsapp+'?text='+q(u.msgBody),mailB:'mailto:'+s.emailBusiness+'?'+m(u.msgBodyBiz),mailP:'mailto:'+s.emailPersonal+'?'+m(u.msgBody)};
  }
  function renderGlobeView(){
    var c=C(),u=c.ui,sh=S.shared.contact,L=contactLinks();
    var cities=[['Asia/Tokyo',u.cityJp],['Asia/Riyadh',u.citySa]];
    $('#heroTxt').innerHTML=
      '<div class="hcard'+(S.revealed?'':' pre')+'" id="hcard">'+
      '<div class="hrow htop" style="--i:0"><span class="mono">'+esc(c.hero.kicker)+'</span><span class="clocks" aria-hidden="true">'+cities.map(function(x){return '<span><i></i>'+esc(x[1])+' <b data-tz="'+x[0]+'"></b></span>'}).join('')+'</span></div>'+
      '<button type="button" class="hmini">'+esc(u.showProfile)+'</button><div class="hrow hid" style="--i:1"><div class="avwrap"><i class="rip"></i><i class="rip"></i><img class="avatar" src="assets/img/waleed-suit-sm.webp" width="92" height="92" alt="'+esc(c.hero.photoAlt)+'"></div>'+
        '<div class="hname"><h1>'+esc(c.hero.name)+'</h1><span class="openchip"><i></i>'+esc(c.hero.openTo)+'</span></div></div>'+
      '<p class="headline hrow" style="--i:2">'+esc(c.hero.headline)+'</p>'+
      '<p class="sub hrow" style="--i:3">'+esc(c.hero.sub)+'</p>'+
      '<div class="hrow hact" style="--i:4"><span class="abtn" data-audio-slot></span>'+
        '<a class="btn primary" href="'+esc(S.shared.cvFiles[S.lang])+'" download>'+esc(u.downloadCv)+'</a><a class="btn" href="#contact">'+esc(u.nav.contact)+'</a></div>'+
      '<div class="hstats hrow" style="--i:5" role="list" aria-label="'+esc(u.kpiAria)+'">'+c.kpis.map(function(k){return '<div class="hs" role="listitem"><b data-n="'+esc(k.n)+'">'+esc(k.n)+'</b><span>'+esc(k.l)+'</span></div>'}).join('')+'</div>'+
      '<div class="hdoors hrow" style="--i:6"><div class="mono">'+esc(u.doorsTitle)+'</div><div class="hd-grid">'+c.doors.map(function(d){
        var href=d.go==='booking'?sh.booking:'#'+d.go.replace('/','-'),ext=d.go==='booking'?' target="_blank" rel="noopener"':'';
        return '<a class="hd" href="'+esc(href)+'"'+ext+'><b>'+esc(d.title)+'</b><span>'+esc(d.text)+'</span><i class="arr">&rarr;</i></a>'}).join('')+'</div></div>'+
      '<div class="hrow hroles" style="--i:7"><span class="mono">'+esc(u.rolesTitle)+'</span><div class="rmask"><ul class="roles" role="list">'+c.roles.map(function(r){return '<li>'+esc(r)+'</li>'}).join('')+'</ul><ul class="roles dup" aria-hidden="true">'+c.roles.map(function(r){return '<li>'+esc(r)+'</li>'}).join('')+'</ul></div></div>'+
      '</div>';
    tickClocks();
    $('#legend').innerHTML=['career','training','projects','trainees'].map(function(k){return '<span><i style="background:'+W.KCOL[k]+'"></i>'+esc(u.legend[k])+'</span>'}).join('');
    $('#gHint').textContent=u.hint;
    $('#zin').setAttribute('aria-label',u.zoomIn);$('#zout').setAttribute('aria-label',u.zoomOut);$('#zreset').setAttribute('aria-label',u.resetView);
    $('#globe').setAttribute('aria-label',u.globeLabel);
    var pl=$('#placelist');pl.setAttribute('aria-label',u.markerList);
    pl.innerHTML=S.shared.markers.map(function(m){var t=c.markers[m.id];return '<li><button type="button" data-m="'+m.id+'">'+esc(t.name+' - '+t.kind)+'</button></li>'}).join('');
    $('#flagrail').innerHTML=S.shared.markers.map(function(m){var t=c.markers[m.id];return '<button type="button" data-m="'+m.id+'" aria-pressed="false" aria-label="'+esc(t.name)+'" title="'+esc(t.name)+'">'+W.flag(m.f)+'</button>'}).join('');
    if(S.globe){var names={};S.shared.markers.forEach(function(m){names[m.id]=c.markers[m.id].name});S.globe.names=names;S.globe.kick()}
    closePanel();
  }
  function openPanel(id){
    var t=C().markers[id],u=U(),p=$('#mpanel');
    p.innerHTML='<button class="x" type="button" aria-label="'+esc(u.close)+'">&times;</button><h3>'+W.flag(S.shared.markers.filter(function(m){return m.id===id})[0].f)+esc(t.name)+'</h3><div class="mono">'+esc(t.kind)+'</div><p>'+esc(t.note)+'</p>'+(t.pts.length?'<ul>'+t.pts.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'');
    p.classList.add('open');$('.globe-view').classList.add('focus');
    $$('#flagrail button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===id)});
    $('.x',p).onclick=function(){closePanel();S.globe&&S.globe.reset()};
  }
  function closePanel(){$('#mpanel').classList.remove('open');$('.globe-view').classList.remove('focus');$$('#flagrail button').forEach(function(b){b.setAttribute('aria-pressed','false')})}

  function head(tag,title,sub){
    return '<div class="vhead"><div class="vt"><div class="mono">'+esc(tag)+'</div><h2>'+esc(title)+'</h2><p>'+esc(sub||'')+'</p></div>'+
      '<div class="vdock"><div class="avwrap sm"><i class="rip"></i><i class="rip"></i><img class="avatar" src="assets/img/waleed-suit-sm.webp" width="64" height="64" alt=""></div><span class="abtn" data-audio-slot></span></div></div>';
  }
  /* expandable card: clamps long text, click toggles the full text */
  function xcard(tag,html,cls,extra,nospot){
    return '<'+tag+' class="xcard '+(cls||'')+'" '+(nospot?'':'data-spot ')+(extra||'')+'><div class="xbody">'+html+'</div><button type="button" class="xmore" aria-expanded="false" aria-label="+"></button></'+tag+'>';
  }
  function wireX(root){
    $$('.xcard',root).forEach(function(c){
      var b=$('.xbody',c),m=$('.xmore',c);
      var chk=c._chk=function(){
        if(c.classList.contains('open')||c.classList.contains('noclip'))return;
        var o=b.scrollHeight>b.clientHeight+3;m.hidden=!o;c.classList.toggle('clip',o);
      };
      requestAnimationFrame(function(){requestAnimationFrame(chk)});
      c.onclick=function(e){
        if(e.target.closest('a'))return;
        if(m.hidden&&!c.classList.contains('open'))return;
        var o=c.classList.toggle('open');m.setAttribute('aria-expanded',o);m.hidden=false;
      };
    });
  }
  /* clamped cards: measure again whenever the text size or the window changes, so a cut-off card always shows its + */
  function recheckX(){requestAnimationFrame(function(){$$('.xcard').forEach(function(c){if(c._chk)c._chk()})})}
  var rzT=0;addEventListener('resize',function(){clearTimeout(rzT);rzT=setTimeout(recheckX,150)});
  function renderExpertise(){
    var c=C(),u=c.ui;
    var tabs=c.paths.map(function(p){return '<button class="tab" role="tab" id="tab-'+p.id+'" aria-controls="pp" aria-selected="'+(p.id===S.path)+'" data-p="'+p.id+'">'+esc(p.title)+'</button>'}).join('');
    $('#view-expertise').innerHTML='<div class="wrap">'+head(u.expertiseTag,u.expertiseTitle,u.expertiseSub)+'<div class="tabs" role="tablist" aria-label="'+esc(u.pathTabs)+'">'+tabs+'</div><div id="pp" role="tabpanel"></div></div>';
    paintPath();
    $$('#view-expertise .tab').forEach(function(b){b.onclick=function(){location.hash='#expertise-'+b.dataset.p}});
  }
  function paintPath(){
    var p=C().paths.filter(function(x){return x.id===S.path})[0]||C().paths[0];
    $$('#view-expertise .tab').forEach(function(b){b.setAttribute('aria-selected',b.dataset.p===p.id)});
    var el=$('#pp');if(!el)return;el.setAttribute('aria-labelledby','tab-'+p.id);
    el.innerHTML='<div class="path"><div class="path-card"><span class="badge">'+esc(p.badge)+'</span><h3>'+esc(p.title)+'</h3><p class="lead">'+esc(p.lead)+'</p><div class="pstats">'+p.stats.map(function(s){return '<div class="pstat"><b>'+esc(s.n)+'</b><span>'+esc(s.l)+'</span></div>'}).join('')+'</div></div><ul class="blist">'+p.bullets.map(function(b){return xcard('li',b,'','',1)}).join('')+'</ul></div>';
    wireX(el);
  }
  /* journey: a snake path with a plane that flies from step to step, next to the detail card */
  var JP={plane:null,pts:[],cum:[],total:0,cur:0,raf:0,idx:0,list:[]};
  function jFilter(){var c=C();return c.journey.filter(function(e){return S.filter==='all'||e.tags.indexOf(S.filter)>=0})}
  function renderJourney(){
    var c=C(),u=c.ui;
    var f=['all','whm','ehs','saf','vet'].map(function(k){return '<button class="chip" type="button" aria-pressed="'+(S.filter===k)+'" data-f="'+k+'">'+esc(u.filters[k])+'</button>'}).join('');
    $('#view-journey').innerHTML='<div class="wrap">'+head(u.journeyTag,u.journeyTitle,u.journeySub)+'<div class="filters" role="group">'+f+'</div>'+
      '<div class="jstage"><div class="jmap"><svg id="jsvg" viewBox="0 0 640 380" role="group" aria-label="'+esc(u.journeyTitle)+'"></svg></div><div class="jcard" id="jcard" aria-live="polite"></div></div></div>';
    $$('#view-journey .chip').forEach(function(b){b.onclick=function(){S.filter=b.dataset.f;$$('#view-journey .chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.f===S.filter)});JP.idx=0;buildJourney()}});
    JP.idx=Math.min(JP.idx,Math.max(0,jFilter().length-1));buildJourney();
  }
  function buildJourney(){
    var list=jFilter(),n=list.length,svg=$('#jsvg');JP.list=list;if(!svg)return;
    var cols=Math.min(3,Math.max(1,n)),rows=Math.ceil(n/cols),P=[];
    for(var i=0;i<n;i++){
      var r=Math.floor(i/cols),k=i%cols,x=(r%2===0?k:cols-1-k);
      var px=cols===1?320:80+x*(480/(cols-1));if(S.lang==='ar')px=640-px;   /* RTL: the path starts at the right and moves left */
      P.push([px,rows===1?190:70+r*(240/(rows-1))]);
    }
    var pts=[],cum=[],total=0,d='',nodeLen=[0];
    if(n>1){
      d='M'+P[0][0]+' '+P[0][1];pts.push(P[0]);cum.push(0);
      for(var s=0;s<n-1;s++){
        var p0=P[s-1]||P[s],p1=P[s],p2=P[s+1],p3=P[s+2]||P[s+1],
            c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];
        d+=' C'+c1[0].toFixed(1)+' '+c1[1].toFixed(1)+','+c2[0].toFixed(1)+' '+c2[1].toFixed(1)+','+p2[0]+' '+p2[1];
        for(var t=1;t<=24;t++){
          var tt=t/24,m=1-tt,x2=m*m*m*p1[0]+3*m*m*tt*c1[0]+3*m*tt*tt*c2[0]+tt*tt*tt*p2[0],y2=m*m*m*p1[1]+3*m*m*tt*c1[1]+3*m*tt*tt*c2[1]+tt*tt*tt*p2[1],last=pts[pts.length-1];
          total+=Math.hypot(x2-last[0],y2-last[1]);pts.push([x2,y2]);cum.push(total);
        }
        nodeLen.push(total);
      }
    }
    JP.pts=pts;JP.cum=cum;JP.total=total;JP.nodeLen=nodeLen;JP.P=P;
    var html='<path d="'+d+'" class="jline"/><path id="jdone" d="'+d+'" class="jdone" style="stroke-dasharray:0 99999"/>';
    list.forEach(function(e,i){
      var yl=P[i][1]+30;
      html+='<g class="jn" data-i="'+i+'" tabindex="0" role="button" aria-label="'+esc(e.date+': '+e.role)+'"><circle cx="'+P[i][0]+'" cy="'+P[i][1]+'" r="11"/><text class="jnum" x="'+P[i][0]+'" y="'+(P[i][1]+4)+'" text-anchor="middle">'+(i+1)+'</text><text class="jdate" x="'+P[i][0]+'" y="'+yl+'" text-anchor="middle">'+esc(e.date)+'</text></g>';
    });
    html+='<g id="jplane"><path d="M-14 0 Q-14 -4 -6 -4.5 L10 -4.5 Q16 -4 17 0 Q16 3 10 3.5 L-6 3.5 Q-14 3.5 -14 0Z" fill="#e8eef7"/><path d="M-12 -3 L-17 -11 L-10 -11 L-5 -4Z" fill="#f2b233"/><path d="M-2 2 L-8 11 L-2 11 L6 2Z" fill="#9fb0c8"/><rect x="-5" y="-1" width="11" height="3.3" rx="1.6" fill="#6fd08c"/></g>';
    svg.innerHTML=html;JP.plane=$('#jplane',svg);
    $$('.jn',svg).forEach(function(g){g.onclick=function(){jgo(+g.dataset.i,true)};g.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();jgo(+g.dataset.i,true)}}});
    JP.cur=n?nodeLen[Math.min(JP.idx,n-1)]:0;jPlaceAt(JP.cur);jCard(true);
  }
  function jPlaceAt(L){
    var pts=JP.pts,cum=JP.cum;if(!JP.plane||!pts.length){if(JP.plane&&JP.P&&JP.P[0])JP.plane.setAttribute('transform','translate('+JP.P[0][0]+','+(JP.P[0][1])+')');return}
    var i=1;while(i<cum.length-1&&cum[i]<L)i++;
    var a=pts[i-1],b=pts[i],seg=(cum[i]-cum[i-1])||1,t=Math.max(0,Math.min(1,(L-cum[i-1])/seg)),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
    var flip=Math.abs(ang)>90;   /* moving leftwards: keep the plane upright */
    JP.plane.setAttribute('transform','translate('+x.toFixed(1)+','+y.toFixed(1)+') rotate('+ang.toFixed(1)+')'+(flip?' scale(1,-1)':'')+' translate(0,-14)');
    var dn=$('#jdone');if(dn)dn.style.strokeDasharray=L.toFixed(1)+' 99999';
  }
  function jCard(noAnim){
    var e=JP.list[JP.idx],el=$('#jcard'),u=U();if(!el)return;
    if(!e){el.innerHTML='';return}
    el.innerHTML='<div class="jhead"><span class="mono">'+(JP.idx+1)+' / '+JP.list.length+'</span><span class="jbtns"><button type="button" class="ibtn" id="jprev" aria-label="'+esc(u.prev)+'">'+(S.lang==='ar'?'&rarr;':'&larr;')+'</button><button type="button" class="ibtn" id="jnext" aria-label="'+esc(u.next)+'">'+(S.lang==='ar'?'&larr;':'&rarr;')+'</button></span></div>'+
      '<div class="date">'+esc(e.date)+'</div><h3>'+esc(e.role)+'</h3><div class="org">'+esc(e.org)+'</div><p>'+esc(e.desc)+'</p>';
    if(!noAnim){el.classList.remove('swap');void el.offsetWidth;el.classList.add('swap')}
    $('#jprev').onclick=function(){jgo(JP.idx-1,true)};$('#jnext').onclick=function(){jgo(JP.idx+1,true)};
    $$('#jsvg .jn').forEach(function(g,i){g.classList.toggle('on',i===JP.idx);g.classList.toggle('past',i<JP.idx)});
  }
  function jgo(i,user){
    var n=JP.list.length;if(!n)return;i=Math.max(0,Math.min(n-1,i));if(user&&i===JP.idx&&!reduced)return;
    JP.idx=i;jCard();
    var from=JP.cur,to=JP.nodeLen[i],t0=performance.now(),dur=reduced?1:Math.min(1600,500+Math.abs(to-from)*3.2);
    cancelAnimationFrame(JP.raf);
    (function step(t){var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);JP.cur=from+(to-from)*e;jPlaceAt(JP.cur);if(k<1)JP.raf=requestAnimationFrame(step)})(t0);
  }
  function renderCreds(){
    var c=C(),u=c.ui;
    $('#view-credentials').innerHTML='<div class="wrap">'+head(u.credTag,u.credTitle,u.credSub)+'<div class="cgrid">'+c.credentials.map(function(g){return xcard('section','<h3>'+esc(g.title)+'</h3><ul>'+g.items.map(function(i){return '<li>'+esc(i)+'</li>'}).join('')+'</ul>','ccard noclip')}).join('')+'</div></div>';
    wireX($('#view-credentials'));
  }
  function renderTools(){
    var c=C(),u=c.ui;
    var cards=c.tools.map(function(t){
      var cfg=S.shared.tools.filter(function(x){return x.id===t.id})[0];
      return '<article class="tcard" data-spot><div class="tviz" data-id="'+t.id+'">'+W.viz(cfg.viz)+'</div><div class="tbody"><div class="tmeta"><span class="tag">'+esc(t.tag)+'</span>'+(t.free?'<span class="tag free">'+esc(u.free)+'</span>':'')+(t.beta?'<span class="tag beta">'+esc(u.beta)+'</span>':'')+'</div><h3>'+esc(t.title)+'</h3><p>'+esc(t.desc)+'</p><a class="btn" href="'+esc(cfg.url)+'" target="_blank" rel="noopener">'+esc(u.viewTool)+' &rarr;</a></div></article>'}).join('');
    $('#view-tools').innerHTML='<div class="wrap">'+head(u.toolsTag,u.toolsTitle,u.toolsSub)+'<div class="tgrid">'+cards+'</div><p class="note">'+esc(u.toolsNote)+'</p></div>';
    // upgrade to real preview images where present
    $$('#view-tools .tviz').forEach(function(el){
      var cfg=S.shared.tools.filter(function(x){return x.id===el.dataset.id})[0];if(!cfg||!cfg.img)return;
      var im=new Image();im.alt='';
      im.onload=function(){el.innerHTML='';el.appendChild(im);im.style.cssText='width:100%;height:100%;object-fit:cover'};
      im.src=cfg.img;
    });
  }
  var IC={
    wa:'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#25d366"/><path d="M16 7.5a8.4 8.4 0 0 0-7.2 12.7L7.6 24.4l4.3-1.1A8.4 8.4 0 1 0 16 7.5z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M12.7 12.2c-.3.9 0 2.1 1.2 3.6 1.3 1.6 2.9 2.6 4.1 2.8.8.1 1.5-.5 1.7-1.2l-1.6-.9-.8.7c-.9-.3-2.2-1.4-2.8-2.5l.6-.8-.8-1.6c-.7 0-1.4.3-1.6.9z" fill="#fff"/></svg>',
    mail:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#f2b233"/><rect x="6.5" y="9.5" width="19" height="13" rx="2" fill="none" stroke="#14202f" stroke-width="1.9"/><path d="M7.5 11l8.5 6.5 8.5-6.5" fill="none" stroke="#14202f" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    li:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#0a66c2"/><circle cx="10.2" cy="10.4" r="1.9" fill="#fff"/><rect x="8.5" y="13.4" width="3.4" height="9.6" fill="#fff"/><path d="M14.4 13.4h3.2v1.4c.6-1 1.8-1.7 3.3-1.7 2.9 0 3.7 1.9 3.7 4.5V23h-3.4v-4.7c0-1.3-.3-2.2-1.6-2.2-1.3 0-1.8.9-1.8 2.3V23h-3.4z" fill="#fff"/></svg>',
    yt:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#ff0000"/><rect x="5.5" y="9.5" width="21" height="13" rx="4" fill="#fff"/><path d="M13.5 12.6v6.8l6-3.4z" fill="#ff0000"/></svg>',
    sbs:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#1b1b1b"/><path d="M6 20c3-1 5-3 6.5-6 1-2 3-3.500 5.500-3.500 1 0 2 .4 2.800 1l3.200-.5-2.200 2.600c0 4-2.800 8-8 8.400-3 .2-5.500-.7-7.800-2z" fill="#fcd100"/><circle cx="20.500" cy="13" r=".9" fill="#1b1b1b"/></svg>'};
  function renderContact(){
    var c=C(),u=c.ui,sh=S.shared.contact,L=contactLinks();
    $('#view-contact').innerHTML='<div class="wrap">'+head(u.contactTag,u.contactTitle,u.contactText)+'<div class="cgrid2">'+
      '<a class="cbox big" data-spot href="'+esc(sh.booking)+'" target="_blank" rel="noopener"><div><small>StopBIRDSTRIKE</small><b style="direction:inherit">'+esc(u.book)+'</b></div><span class="btn primary">'+esc(u.bookShort)+'</span></a>'+
      '<a class="cbox" data-spot href="'+L.wa+'" target="_blank" rel="noopener"><span class="ci">'+IC.wa+'</span><span class="cx"><small>'+esc(u.whatsapp)+'</small><b>'+esc(sh.whatsappDisplay)+'</b></span></a>'+
      '<a class="cbox" data-spot href="'+L.mailB+'"><span class="ci">'+IC.mail+'</span><span class="cx"><small>'+esc(u.email)+' ('+esc(u.preferred)+')</small><b>'+esc(sh.emailBusiness)+'</b></span></a>'+
      '<a class="cbox" data-spot href="'+L.mailP+'"><span class="ci">'+IC.mail+'</span><span class="cx"><small>'+esc(u.email)+' ('+esc(u.personal)+')</small><b>'+esc(sh.emailPersonal)+'</b></span></a>'+
      '<a class="cbox" data-spot href="'+esc(sh.linkedin)+'" target="_blank" rel="noopener"><span class="ci">'+IC.li+'</span><span class="cx"><small>'+esc(u.linkedin)+'</small><b>linkedin.com/in/waleedmahrous</b></span></a>'+
      '<a class="cbox" data-spot href="'+esc(sh.sbsPage)+'" target="_blank" rel="noopener"><span class="ci">'+IC.sbs+'</span><span class="cx"><small>'+esc(u.sbsPage)+'</small><b>StopBIRDSTRIKE</b></span></a>'+
      '<a class="cbox" data-spot href="'+esc(sh.youtube)+'" target="_blank" rel="noopener"><span class="ci">'+IC.yt+'</span><span class="cx"><small>'+esc(u.youtube)+'</small><b>@Stop_BIRDSTRIKE</b></span></a>'+
      '</div></div>';
  }
  function renderCV(){
    var c=C(),u=c.ui,v=c.cv,sh=S.shared.contact;
    var jobs=v.experience.map(function(j){return '<div class="job"><b>'+esc(j.title)+'</b><div class="m">'+esc(j.org)+' | '+esc(j.place)+' | '+esc(j.dates)+'</div><ul>'+j.bullets.map(function(b){return '<li>'+esc(b)+'</li>'}).join('')+'</ul></div>'}).join('');
    var ul=function(a){return '<ul>'+a.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'};
    $('#view-cv').innerHTML='<div class="wrap">'+head(u.cvTag,u.cvTitle,u.cvSub)+
      '<div class="cv-actions"><a class="btn primary" data-spot href="'+esc(S.shared.cvFiles.en)+'" download>'+esc(u.downloadCvEn)+'</a><a class="btn primary" data-spot href="'+esc(S.shared.cvFiles.ar)+'" download>'+esc(u.downloadCvAr)+'</a><button class="btn" data-spot type="button" id="printBtn">'+esc(u.print)+'</button></div>'+
      '<article class="cv"><h2>'+esc(c.hero.name)+'</h2><div class="cvh">'+esc(v.headline)+'</div><div class="cvs">'+esc(v.sub)+'</div>'+
      '<div class="cv-contact">'+esc(sh.whatsappDisplay)+' | '+esc(sh.emailBusiness)+' | '+esc(sh.emailPersonal)+' | linkedin.com/in/waleedmahrous</div>'+
      '<p style="margin-top:14px">'+esc(v.summary)+'</p><h3>'+esc(v.competenciesTitle)+'</h3>'+ul(v.competencies)+
      '<h3>'+esc(v.experienceTitle)+'</h3>'+jobs+'<h3>'+esc(v.educationTitle)+'</h3>'+ul(v.education)+
      '<h3>'+esc(v.coursesTitle)+'</h3>'+ul(v.courses)+'<h3>'+esc(v.recognitionTitle)+'</h3>'+ul(v.recognition)+'<h3>'+esc(v.languagesTitle)+'</h3><p>'+esc(v.languages)+'</p></article></div>';
    $('#printBtn').onclick=function(){window.print()};
  }
  function renderAll(){
    renderChrome();renderGlobeView();renderExpertise();renderJourney();renderCreds();renderTools();renderContact();renderCV();
    showView(S.view,true);updateAudio();setFab();
  }

  /* ---------- routing ---------- */
  function route(){
    var h=(location.hash||'#globe').replace(/^#\/?/,'').split(/[\/-]/),v=h[0];
    if(VIEWS.indexOf(v)<0)v='globe';
    if(v==='expertise'){var ids=C().paths.map(function(p){return p.id});S.path=ids.indexOf(h[1])>=0?h[1]:S.path}
    S.view=v;showView(v);
  }
  function showView(v,keep){S.view=v;if(au&&auView!==v)stopAudio();
    $$('.view').forEach(function(x){x.classList.toggle('active',x.id==='view-'+v)});
    $$('#nav a').forEach(function(a){if(a.dataset.v===v){a.setAttribute('aria-current','page');if(a.scrollIntoView)try{a.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}}else a.removeAttribute('aria-current')});
    if(v==='expertise')paintPath();
    if(S.globe){if(v==='globe'){S.globe.start();S.globe.resize()}else S.globe.stop()}
    if(!keep){window.scrollTo(0,0);var h=$('#view-'+v+' h1, #view-'+v+' h2');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}}
    updateAudio();recheckX();
  }

  /* ---------- audio (hidden until files are listed in data/audio.json) ---------- */
  var au=null,auKey=null,auView=null,muted=false,vol=parseFloat(store.get('wm_vol')),actx=null,an=null,anBuf=null,lvRaf=0;
  if(isNaN(vol))vol=1;
  var ICON_ON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
      ICON_OFF='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  function setFab(){
    var f=$('#vfab'),b=$('#vmute');if(!f)return;
    f.classList.toggle('on',!!au&&!au.paused);
    b.innerHTML=muted?ICON_OFF:ICON_ON;b.setAttribute('aria-label',muted?U().unmute:U().mute);b.setAttribute('title',muted?U().unmute:U().mute);
  }
  function paintBtns(){
    $$('.listen').forEach(function(b){
      var on=!!au&&!au.paused&&b.dataset.src===auKey;
      b.classList.toggle('playing',on);$('.lt',b).textContent=on?U().stop:U().listen;$('.lic',b).innerHTML=on?'&#9632;':'&#9658;';
    });
    document.documentElement.classList.toggle('speaking',!!au&&!au.paused);
  }
  /* voice level drives the avatar ring and the globe glow: real audio analysis when the page was just touched, a soft simulation otherwise */
  function levelLoop(t){
    var card=$('#hcard'),lv=0;
    if(au&&!au.paused){
      if(an){an.getByteFrequencyData(anBuf);var sum=0;for(var i=2;i<22;i++)sum+=anBuf[i];lv=Math.min(1,sum/20/150)}
      else lv=.3+.25*Math.abs(Math.sin(t/230))+.2*Math.abs(Math.sin(t/97));
      if(muted)lv*=.25;
      lvRaf=requestAnimationFrame(levelLoop);
    }else lvRaf=0;
    spotTick();W.voiceLevel=lv;document.documentElement.style.setProperty('--lvl',lv.toFixed(3));
  }
  function wire(el){
    var ua=navigator.userActivation,AC=window.AudioContext||window.webkitAudioContext;
    if(!AC||!ua||!ua.isActive)return;
    try{
      actx=actx||new AC();if(actx.state==='suspended')actx.resume();
      var src=actx.createMediaElementSource(el);an=actx.createAnalyser();an.fftSize=64;anBuf=new Uint8Array(an.frequencyBinCount);
      src.connect(an);an.connect(actx.destination);
    }catch(e){an=null}
  }
  /* voice-synced spotlight: data/cues.json holds the time at which each card, tab or journey stop is spoken (see tools/make_cues.py) */
  var spotIdx=-1;
  function cueList(){var c=S.cues&&S.cues[S.lang]&&S.cues[S.lang][auView];return c&&c.cues||null}
  function setSpot(to){
    var v=S.view;
    $$('.spot').forEach(function(e){e.classList.remove('spot')});
    if(v==='expertise'){
      if(typeof to==='string'&&to!==S.path){S.path=to;paintPath();try{history.replaceState(null,'','#expertise-'+to)}catch(e){}}
      var t=$('#view-expertise .tab[aria-selected="true"]'),pc=$('#view-expertise .path-card');if(t)t.classList.add('spot');if(pc)pc.classList.add('spot');
    }else if(v==='journey'){
      if(to==='filters'){var f=$('#view-journey .filters');if(f)f.classList.add('spot');return}
      var all=C().journey,pos=-1,k;
      for(k=0;k<JP.list.length;k++){var oi=all.indexOf(JP.list[k]);if(oi<=to)pos=k;if(oi>=to)break}
      if(pos>=0&&pos!==JP.idx)jgo(pos);
    }else{
      var els=$$('#view-'+v+' [data-spot]').filter(function(e){return e.offsetParent!==null}),list=[].concat(to);
      list.forEach(function(i,n){var e=els[i];if(!e)return;e.classList.add('spot');if(n===0&&e.scrollIntoView)e.scrollIntoView({block:'nearest',behavior:reduced?'auto':'smooth'})});
    }
  }
  function spotTick(){
    if(!au||S.view==='globe'||auView!==S.view)return;
    var cues=cueList();if(!cues||!cues.length)return;
    var t=au.currentTime+0.08,i=-1;for(var k=0;k<cues.length;k++){if(cues[k].t<=t)i=k;else break}
    if(i!==spotIdx){spotIdx=i;if(i>=0)setSpot(cues[i].to)}
  }
  function spotClear(){spotIdx=-1;$$('.spot').forEach(function(e){e.classList.remove('spot')})}
  function stopAudio(){if(au){au.pause();au=null;auKey=null}spotClear();paintBtns();setFab()}
  function playSrc(src,view){
    if(au)au.pause();
    an=null;au=new Audio(src);au.volume=vol;au.muted=muted;auKey=src;auView=view;var me=au;
    wire(me);spotClear();me.ontimeupdate=spotTick;
    me.onplay=function(){paintBtns();setFab();if(!lvRaf)lvRaf=requestAnimationFrame(levelLoop)};
    me.onpause=function(){paintBtns();setFab()};
    me.onended=function(){if(au===me){au=null;auKey=null}spotClear();paintBtns();setFab()};
    var p=me.play();
    if(p&&p.catch)p.catch(function(){if(au===me){au=null;auKey=null}paintBtns();setFab()});
    paintBtns();setFab();return p;
  }
  function updateAudio(){
    var slot=$('#view-'+S.view+' [data-audio-slot]'),src=S.audio[S.lang]&&S.audio[S.lang][S.view],u=U();
    $$('[data-audio-slot]').forEach(function(s){s.className='';s.innerHTML=''});
    if(!slot||!src)return;
    slot.className='abtn on';
    slot.innerHTML='<span class="player"><button type="button" class="listen" data-src="'+esc(src)+'"><span class="lic">&#9658;</span><span class="lt">'+esc(u.listen)+'</span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></button>'+
      '<label class="vol"><span class="sr">'+esc(u.volume)+'</span>'+ICON_ON.replace('width="22" height="22"','width="18" height="18"')+'<input type="range" min="0" max="100" value="'+Math.round(vol*100)+'" aria-label="'+esc(u.volume)+'" style="--v:'+Math.round(vol*100)+'%"></label></span>';
    var b=$('.listen',slot),r=$('input',slot);
    b.onclick=function(){
      if(au&&auKey===src&&!au.paused){au.pause();return}
      if(au&&auKey===src&&au.paused&&au.currentTime>0&&!au.ended){au.play();return}
      playSrc(src,S.view);
    };
    r.oninput=function(){
      vol=r.value/100;store.set('wm_vol',vol);if(au)au.volume=vol;
      $$('.vol input').forEach(function(x){x.value=r.value;x.style.setProperty('--v',r.value+'%')});
    };
    paintBtns();setFab();
  }
  function playWelcome(l){
    var src=S.audio[l]&&S.audio[l].globe;if(!src)return;
    muted=false;return playSrc(src,'globe');
  }
  /* returning visit or deep link: no gesture yet, so try at once and, if the browser refuses, start on the very first touch, click or key */
  var armed=false;
  function autoWelcome(){
    if(S.view!=='globe'||au)return;
    var l=S.lang,p=playWelcome(l);
    if(p&&p.catch)p.then(function(){},function(){armWelcome(l)});
  }
  function armWelcome(l){
    if(armed)return;armed=true;
    var evs=['pointerdown','pointerup','touchend','click','keydown'];
    function off(){armed=false;evs.forEach(function(e){document.removeEventListener(e,go,true)})}
    function go(e){
      if(S.view!=='globe'){off();return}
      var t=e.target&&e.target.closest?e.target:null;
      if(t&&t.closest('.listen,.vol,#vmute,#vfab')){off();return}      /* the visitor is using the audio controls themselves */
      if(t&&t.closest('#nav,.tabs,#langBtn,#replay,.skip,.topbar a'))return;   /* navigation: wait for a different gesture */
      off();if(!au)playWelcome(l);
    }
    evs.forEach(function(e){document.addEventListener(e,go,true)});
  }
  /* hero extras: clocks, count-up, first reveal */
  function tickClocks(){
    $$('.clocks b').forEach(function(b){
      try{b.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:b.dataset.tz}).format(new Date())}catch(e){b.textContent=''}
    });
  }
  setInterval(tickClocks,20000);
  function countUp(){
    if(reduced)return;
    $$('.hs b').forEach(function(b,i){
      var m=(b.dataset.n||'').match(/^([\d,]+)(.*)$/);if(!m)return;
      var end=parseInt(m[1].replace(/,/g,''),10),big=m[1].indexOf(',')>=0,t0=performance.now()+300+i*90;
      (function step(t){
        var k=Math.max(0,Math.min(1,(t-t0)/1400)),e=1-Math.pow(1-k,3),v=Math.round(end*e);
        b.textContent=(big?v.toLocaleString('en-US'):v)+m[2];
        if(k<1)requestAnimationFrame(step);
      })(performance.now());
    });
  }
  function revealHero(){
    if(S.revealed)return;S.revealed=true;
    var card=$('#hcard');if(card){card.classList.remove('pre');card.classList.add('play')}
    countUp();if(S.globe)S.globe.flyIn();
  }

  /* ---------- theme, size, language ---------- */
  function applyTheme(t){document.documentElement.setAttribute('data-theme',t);$('meta[name=theme-color]').content=t==='light'?'#f4f1ea':'#0a1220';if(S.globe)S.globe.kick()}
  function initTheme(){
    var t=store.get('wm_theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');applyTheme(t);
    $('#themeBtn').onclick=function(){var n=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';store.set('wm_theme',n);applyTheme(n)};
  }
  /* 100% = the size Waleed approved (0.81 of 16 px). Two steps smaller, two larger. */
  var PCT=[80,90,100,112,125],BASE=0.81;
  function initSize(){
    var idx=PCT.indexOf(parseInt(store.get('wm_pct2'),10));if(idx<0)idx=2;
    var set=function(i){
      idx=Math.max(0,Math.min(PCT.length-1,i));
      document.documentElement.style.setProperty('--fs',(BASE*PCT[idx]/100).toFixed(3));store.set('wm_pct2',PCT[idx]);
      document.documentElement.classList.toggle('fs-big',PCT[idx]>=112);
      var l=$('#fspct');l.textContent=PCT[idx]+'%';l.setAttribute('aria-label',U().textSize+' ('+PCT[idx]+'%)');l.title=U().textSize;
      $('#fsm').disabled=idx===0;$('#fsp').disabled=idx===PCT.length-1;
      if(S.globe)S.globe.resize();
      recheckX();
    };
    set(idx);S.setSizeLabel=function(){set(idx)};
    $('#fsm').onclick=function(){set(idx-1)};$('#fsp').onclick=function(){set(idx+1)};$('#fspct').onclick=function(){set(2)};
  }

  /* ---------- boot ---------- */
  function boot(){
    var l=pickLang();
    Promise.all([json('data/shared.json'),json('data/land.json'),loadLang(l),json('data/audio.json').catch(function(){return {}}),json('data/cues.json').catch(function(){return {}})]).then(function(r){
      S.shared=r[0];S.land=r[1];S.audio=r[3]||{};S.cues=r[4]||{};S.lang=l;
      initTheme();initSize();
      applyLang(l,true);
      var markers=S.shared.markers;
      S.globe=new W.Globe($('#globe'),{land:S.land,markers:markers,arcs:S.shared.arcs,reduced:reduced,onPick:function(id){openPanel(id)}});
      $('#zin').onclick=function(){S.globe.setZoom(S.globe.zoom*1.25);S.globe.kick()};
      $('#zout').onclick=function(){S.globe.setZoom(S.globe.zoom/1.25);S.globe.kick()};
      $('#zreset').onclick=function(){S.globe.reset();closePanel()};
      $('#flagrail').addEventListener('click',function(e){var b=e.target.closest('button');if(b)S.globe.select(b.dataset.m,true)});
      $('#heroTxt').addEventListener('click',function(e){var v=$('.globe-view');if(v.classList.contains('focus')&&e.target.closest('.hcard')){closePanel();S.globe.reset()}});
      addEventListener('keydown',function(e){if(e.key==='Escape'&&$('.globe-view').classList.contains('focus')){closePanel();S.globe.reset()}});
      $('#placelist').addEventListener('click',function(e){var b=e.target.closest('button');if(b)S.globe.select(b.dataset.m,true)});
      renderAll();
      addEventListener('hashchange',route);route();
      $('#langBtn').onclick=function(){stopAudio();var n=S.lang==='ar'?'en':'ar';loadLang(n).then(function(){applyLang(n)})};
      $('#replay').onclick=function(){try{sessionStorage.removeItem('wm_seen')}catch(e){}S.revealed=false;stopAudio();renderGlobeView();updateAudio();startIntro(true)};
      // other language preload (idle)
      (window.requestIdleCallback||setTimeout)(function(){loadLang(l==='ar'?'en':'ar')});
      if(seenSession()||location.hash.length>2&&location.hash!=='#globe'&&location.hash!=='#/globe'){$('#intro').classList.add('gone');revealHero();autoWelcome()}
      else startIntro(false);
    }).catch(function(e){
      document.body.insertAdjacentHTML('afterbegin','<p style="padding:20px">Could not load data files. If you opened this file directly, serve the folder over http (for example <code>python3 -m http.server</code>). '+esc(e.message)+'</p>');
      var i=$('#intro');if(i)i.classList.add('gone');
    });
  }
  function seenSession(){try{return sessionStorage.getItem('wm_seen')==='1'}catch(e){return false}}
  function startIntro(replay){
    var c=C();
    W.runIntro({lang:S.lang,data:{scans:c.intro.scans,ui:{scan:c.ui.scan,chooseTitle:'Choose your language  |  اختر لغتك'}},reduced:reduced,done:function(l){
      try{sessionStorage.setItem('wm_seen','1')}catch(e){}
      if(l)playWelcome(l);
      if(l&&l!==S.lang)loadLang(l).then(function(){applyLang(l);revealHero()});else revealHero();
      if(S.globe)S.globe.kick();
    }});
  }
  W.audioEl=function(){return au};   /* test hook */
  W.boot=boot;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})(window.W=window.W||{});
