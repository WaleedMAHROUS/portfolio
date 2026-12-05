/* Simplified flag icons (inline SVG strings). */
(function(W){
  var h=function(c){return c.map(function(x,i){return '<rect y="'+(i*20/c.length)+'" width="30" height="'+(20/c.length+.2)+'" fill="'+x+'"/>'}).join('')};
  var v=function(c){return c.map(function(x,i){return '<rect x="'+(i*30/c.length)+'" width="'+(30/c.length+.2)+'" height="20" fill="'+x+'"/>'}).join('')};
  var F={
    jp:'<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>',
    eg:h(['#ce1126','#fff','#000'])+'<circle cx="15" cy="10" r="1.8" fill="#c09300"/>',
    sd:h(['#d21034','#fff','#000'])+'<path d="M0 0L12 10L0 20Z" fill="#007229"/>',
    sa:'<rect width="30" height="20" fill="#006c35"/><rect x="7" y="13" width="16" height="1.6" rx=".8" fill="#fff"/><rect x="9" y="7" width="12" height="1.4" rx=".7" fill="#fff" opacity=".9"/>',
    td:v(['#002664','#fecb00','#c60c30']),
    ng:v(['#008751','#fff','#008751']),
    gh:h(['#ce1126','#fcd116','#006b3f'])+'<path d="M15 6.6l1.2 3.4h3.5l-2.8 2 1 3.3-2.9-2-2.9 2 1-3.3-2.8-2h3.5z" fill="#000"/>',
    my:h(['#cc0001','#fff','#cc0001','#fff','#cc0001','#fff','#cc0001'])+'<rect width="15" height="11.4" fill="#010066"/><circle cx="6.4" cy="5.7" r="3" fill="#fc0"/><circle cx="7.4" cy="5.7" r="2.5" fill="#010066"/>',
    "in":h(['#ff9933','#fff','#138808'])+'<circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".9"/>',
    bd:'<rect width="30" height="20" fill="#006a4e"/><circle cx="13.5" cy="10" r="5.6" fill="#f42a41"/>'
  };
  W.flag=function(id){return '<svg class="flag" viewBox="0 0 30 20" role="img" aria-hidden="true">'+(F[id]||'')+'</svg>'};
})(window.W=window.W||{});
