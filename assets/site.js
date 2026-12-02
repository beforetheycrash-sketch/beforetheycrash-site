/* GoatCounter privacy-friendly visit counter (no cookies) */
(function(){try{if(/^(localhost|127\.)/.test(location.hostname))return;var g=document.createElement('script');g.async=true;g.src='https://gc.zgo.at/count.js';g.setAttribute('data-goatcounter','https://beforetheycrash.goatcounter.com/count');document.head.appendChild(g)}catch(e){}})();
(function(){
  var d=document,root=d.documentElement;root.classList.remove('no-js');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---- intro (home only, once per session, skippable) ---- */
  var intro=d.getElementById('intro');
  if(intro){
    if(root.classList.contains('js-intro')){
      d.body.style.overflow='hidden';
      requestAnimationFrame(function(){intro.classList.add('play')});
      var done=false;
      var end=function(){if(done)return;done=true;try{sessionStorage.setItem('btcIntro','1')}catch(e){}
        intro.classList.add('out');setTimeout(function(){root.classList.remove('js-intro');intro.remove();d.body.style.overflow='';},760)};
      var hold=/[?&]holdintro/.test(location.search);
      if(!hold)setTimeout(end,3300);
      d.getElementById('skip').addEventListener('click',end);
      intro.addEventListener('click',function(e){if(e.target.id!=='skip')end()});
    } else {intro.remove()}
  }
  /* ---- floating medical symbols ---- */
  var fl=d.querySelector('.floaters');
  if(fl&&!reduce){var sy=['✚','♥','✚','⚕','♥','✚','●'];for(var i=0;i<16;i++){var s=d.createElement('span');s.textContent=sy[i%sy.length];
    s.style.left=(Math.random()*100)+'vw';s.style.fontSize=(12+Math.random()*26)+'px';s.style.animationDuration=(14+Math.random()*18)+'s';s.style.animationDelay=(-Math.random()*30)+'s';fl.appendChild(s)}}
  /* ---- scroll reveal ---- */
  var rv=d.querySelectorAll('.rv');
  if('IntersectionObserver' in window&&!reduce){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el,i){el.style.transitionDelay=((el.dataset.i||0)*70)+'ms';io.observe(el)})} else rv.forEach(function(el){el.classList.add('in')});
  /* ---- dock CTA after hero ---- */
  var dock=d.querySelector('.dock'),hero=d.querySelector('.hero');
  if(dock&&hero&&'IntersectionObserver' in window){new IntersectionObserver(function(es){dock.classList.toggle('show',!es[0].isIntersecting)}).observe(hero)}
  /* ---- burst + ripple micro-interactions ---- */
  function burst(x,y,c){if(reduce)return;var g=['✚','♥','✦','✚'];for(var i=0;i<10;i++){var b=d.createElement('span');b.className='burst';b.textContent=g[i%4];
    var a=Math.random()*Math.PI*2,r=50+Math.random()*60;b.style.left=x+'px';b.style.top=y+'px';b.style.color=c||'#22e3d6';
    b.style.setProperty('--x',Math.cos(a)*r+'px');b.style.setProperty('--y',Math.sin(a)*r+'px');b.style.setProperty('--r',(Math.random()*360)+'deg');d.body.appendChild(b);setTimeout(function(n){n.remove()}.bind(null,b),850)}}
  d.addEventListener('pointerdown',function(e){var t=e.target.closest('.btn,.fbtn,.buy,.pill,.soc');if(!t||reduce)return;var r=t.getBoundingClientRect(),s=d.createElement('span'),z=Math.max(r.width,r.height);
    s.className='ripple';s.style.width=s.style.height=z+'px';s.style.left=(e.clientX-r.left-z/2)+'px';s.style.top=(e.clientY-r.top-z/2)+'px';
    if(getComputedStyle(t).position==='static')t.style.position='relative';t.appendChild(s);setTimeout(function(){s.remove()},650);
    if(t.matches('.fbtn,.dl,.hot,.soc'))burst(e.clientX,e.clientY,t.classList.contains('soc-ig')?'#e1306c':t.classList.contains('soc-tt')?'#25F4EE':(getComputedStyle(t).getPropertyValue('--h')||'#ff4d5e'))});
  /* ---- smooth page transitions fallback (when no cross-doc view transitions) ---- */
  if(!('onpagereveal' in window)&&!reduce){d.addEventListener('click',function(e){var a=e.target.closest('a[data-tr]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();d.body.classList.add('leaving');setTimeout(function(){location.href=a.href},260)})}
  window.addEventListener('pageshow',function(){d.body.classList.remove('leaving')});
  /* ---- 3D tilt on covers (desktop pointer) ---- */
  if(!reduce&&matchMedia('(hover:hover)').matches){d.querySelectorAll('.book:not(.soon) .stage').forEach(function(st){var c=st.querySelector('.cover');
    st.addEventListener('pointermove',function(e){var r=st.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='rotateY('+(-24+x*14)+'deg) rotateX('+(-y*10)+'deg) translateX(-14%) scale(.9)'});
    st.addEventListener('pointerleave',function(){c.style.transform=''})})}
  /* ---- book preview: hover fans pages (CSS); tap/click opens sheet ---- */
  var sheet=d.getElementById('sheet');
  if(sheet){var body=sheet.querySelector('.sheet-body'),last;
    function open(b){last=b;var t=d.getElementById('tpl-'+b.dataset.v);body.innerHTML='';body.appendChild(t.content.cloneNode(true));sheet.classList.add('on');sheet.setAttribute('aria-hidden','false');d.body.style.overflow='hidden';sheet.querySelector('.close').focus()}
    function close(){sheet.classList.remove('on');sheet.setAttribute('aria-hidden','true');d.body.style.overflow='';d.querySelectorAll('.book.open').forEach(function(x){x.classList.remove('open')});if(last)last.querySelector('.stage').focus()}
    d.querySelectorAll('.book:not(.soon) .stage').forEach(function(st){st.addEventListener('click',function(){var b=st.closest('.book');
      if(matchMedia('(hover:hover)').matches){open(b)}else{ if(b.classList.contains('open')){open(b)}else{d.querySelectorAll('.book.open').forEach(function(x){x.classList.remove('open')});b.classList.add('open');setTimeout(function(){if(b.classList.contains('open'))open(b)},700)} }})});
    sheet.addEventListener('click',function(e){if(e.target===sheet||e.target.closest('.close'))close()});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&sheet.classList.contains('on'))close()});
  }

  /* ---- volume unlock progress (free/index.html) ---- */
  (function(){
    var root=d.getElementById('vol-progress');
    if(!root) return;
    var LS='btc.downloadedSlugs';
    function read(){
      try{var a=JSON.parse(localStorage.getItem(LS)||'[]');return Array.isArray(a)?a.filter(function(s){return typeof s==='string'&&s;}):[]}
      catch(e){return []}
    }
    function write(list){
      var seen={},out=[];
      list.forEach(function(s){if(s&&!seen[s]){seen[s]=1;out.push(s)}});
      try{localStorage.setItem(LS,JSON.stringify(out))}catch(e){}
      return out;
    }
    function catalog(){
      try{return JSON.parse(root.getAttribute('data-vol-progress')||'[]')}catch(e){return []}
    }
    function render(){
      var vols=catalog();
      if(!vols.length) return;
      var have={};
      read().forEach(function(s){have[s]=1});
      var unlocked=[], next=null;
      vols.forEach(function(v){
        var ok=v.slugs.some(function(s){return have[s]});
        if(ok) unlocked.push(v.v);
        else if(!next) next=v;
      });
      var n=vols.length, u=unlocked.length;
      var bar=root.querySelector('.vol-progress-bar');
      var fill=root.querySelector('[data-vol-fill]');
      var text=root.querySelector('[data-vol-text]');
      if(fill) fill.style.width=(n?(u/n)*100:0)+'%';
      if(bar){
        bar.setAttribute('aria-valuenow', String(u));
        bar.setAttribute('aria-valuemax', String(n));
      }
      if(text){
        text.textContent='';
        if(u===0){
          text.appendChild(d.createTextNode('Start unlocking volumes: '));
          var a0=d.createElement('a');
          var first=next||vols[0];
          a0.href='#card-'+first.next;
          a0.setAttribute('data-tr','');
          a0.textContent='download your first free card';
          text.appendChild(a0);
        } else if(u>=n){
          text.textContent='You’ve unlocked all '+n+' volumes with free cards — nice work.';
        } else {
          text.appendChild(d.createTextNode('You’ve unlocked '+u+' of '+n+' volumes · '));
          var a1=d.createElement('a');
          a1.href='#card-'+next.next;
          a1.setAttribute('data-tr','');
          a1.textContent='grab a card from Vol '+next.v+' next →';
          text.appendChild(a1);
        }
      }
      root.hidden=false;
    }
    window.BTCProgress={
      render:render,
      record:function(slugOrList){
        var extra=Array.isArray(slugOrList)?slugOrList:[slugOrList];
        write(read().concat(extra));
        render();
      },
      setSlugs:function(list){
        write(Array.isArray(list)?list:[]);
        render();
      }
    };
    render();
    d.addEventListener('btc:pdf-downloaded',function(e){
      var s=e&&e.detail&&e.detail.slug;
      if(s) window.BTCProgress.record(s);
    });
  })();

  /* ---- social-proof rotation (only if multiple real quotes are present) ---- */
  (function(){
    var box=d.querySelector('[data-proof-rotate]');
    if(!box||reduce) return;
    var lines=[].slice.call(box.querySelectorAll('[data-proof-line]'));
    if(lines.length<2) return;
    var i=0;
    setInterval(function(){
      lines[i].hidden=true;
      i=(i+1)%lines.length;
      lines[i].hidden=false;
    },7000);
  })();


  /* ---- first-visit sample card (free/index.html) ---- */
  (function(){
    var el=d.querySelector('[data-sample-card]');
    if(!el) return;
    var KEY='btc.sampleSeen';
    var flag;
    try{flag=localStorage.getItem(KEY)}catch(e){return}
    if(flag) return;
    el.hidden=false;
    try{localStorage.setItem(KEY,'1')}catch(e){}
    var btn=el.querySelector('[data-sample-dismiss]');
    if(btn) btn.addEventListener('click',function(){
      el.hidden=true;
      try{localStorage.setItem(KEY,'1')}catch(e){}
    });
  })();

})();
