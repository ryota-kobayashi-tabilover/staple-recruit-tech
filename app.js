/* ============================================================
   Staple Digital LP — v8 interactions
   ============================================================ */
(function(){
  "use strict";
  document.documentElement.classList.add('js');   /* enables reveal animations; no-JS shows content */
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- HERO marquee vocab ---------- */
  var L1=["HOTEL","RYOKAN","CAFE","COFFEE","BAKERY","PIZZA","WINE","DIM SUM","ICE CREAM","ALL-DAY BREAKFAST","SENTO","SAUNA","LIBRARY","WORKSPACE","GROCERY","CRAFT","FIREWOOD","MARATHON","FILM FESTIVAL","BON-FES"];
  var L2=["SETODA","NIHONBASHI","HAKODATE","NAGATOYUMOTO","AKIYA","OKAYAMA","MINAKAMI","NAGASAKI"];

  /* ---------- HERO slides ----------
     背景画像は styles.css の .slide.sN で定義（1ファイル化時に確実に埋め込まれる）。
     JS は index クラスを付けてラベルを入れるだけ。 ---------- */
  var slideDefs=[
    ["s0","NAGATOYUMOTO"],
    ["s1","NIHONBASHI — SOIL"],
    ["s2","NIHONBASHI — PIZZA TIME"],
    ["s3","NIHONBASHI — PICNIC"],
    ["s4","THE CRAFT"],
    ["s5","NAGATOYUMOTO — BON-FES"],
    ["s6","SETODA — LEMON MARATHON"]
  ]
  var slidesEl=document.getElementById('slides');
  var slides=slideDefs.map(function(d){
    var el=document.createElement('div');
    el.className='slide '+d[0];
    el.innerHTML='<span class="ph">'+d[1]+'</span>';
    slidesEl.appendChild(el);
    return el;
  });
  var si=0;
  function showSlide(i){slides.forEach(function(s,k){s.classList.toggle('on',k===i);});}
  showSlide(0);
  if(!reduce) setInterval(function(){si=(si+1)%slides.length;showSlide(si);},4400);

  /* ---------- marquee fill ---------- */
  /* 各バンドは html を2つ並べ -50% でループ。1セット(=半分)が画面幅を超えないと
     右端で途切れて見えるため、項目の少ない band2 はセットを repeat で十分長くする。 */
  function fill(id,html,reps){var n=document.getElementById(id); if(!n) return; var half=html.repeat(reps||1); n.innerHTML=half+half;}
  var bandHtml1=L1.map(function(w){return '<span class="w">'+w+'</span><span class="sep">●</span>';}).join('');
  var bandHtml2=L2.map(function(w){return '<span class="w">'+w+'</span><span class="sep">●</span>';}).join('');
  fill('t1',bandHtml1,2); fill('t2',bandHtml2,4);
  fill('ts',bandHtml1,2);   /* statement variant single band */

  /* ---------- typewriter "WHAT COMES NEXT" ---------- */
  (function(){
    var btn=document.getElementById('nextBtn'), txt=document.getElementById('nextTxt');
    if(!btn) return;
    var NEXT="WHAT COMES NEXT";
    if(reduce){ txt.textContent=NEXT; btn.classList.add('armed'); }
    else{
      var caret=document.createElement('span'); caret.className='tcaret';
      btn.insertBefore(caret,btn.querySelector('.ar'));
      var k=0;
      setTimeout(function tick(){
        if(k<NEXT.length){k++;txt.textContent=NEXT.slice(0,k);setTimeout(tick,80);}
        else{caret.remove();btn.classList.add('armed');}
      },1600);
    }
    btn.addEventListener('click',goNext);
  })();
  function goNext(){var t=document.getElementById('lead'); if(t) t.scrollIntoView({behavior:reduce?'auto':'smooth'});}
  var hsCue=document.getElementById('hsCue'); if(hsCue) hsCue.addEventListener('click',goNext);

  /* ---------- HERO variant switcher (review tool — 公開時に削除) ---------- */
  (function(){
    var sw=document.getElementById('reviewSwitch'); if(!sw) return;
    var saved=localStorage.getItem('sd_hero')||'film';
    function apply(v){
      document.body.setAttribute('data-hero',v);
      sw.querySelectorAll('button[data-hero]').forEach(function(b){b.classList.toggle('on',b.dataset.hero===v);});
      localStorage.setItem('sd_hero',v);
    }
    sw.querySelectorAll('button[data-hero]').forEach(function(b){
      b.addEventListener('click',function(){apply(b.dataset.hero);});
    });
    var x=sw.querySelector('.rs-x'); if(x) x.addEventListener('click',function(){sw.style.display='none';});
    apply(saved);
  })();

  /* ---------- reveal engine: IntersectionObserver (robust on reload / in-view at load) ---------- */
  var hasGsap=function(){return typeof gsap!=='undefined';};

  /* one-shot "in view" helper — scroll-event based (robust across environments) */
  var _pending=[], _ticking=false;
  function _check(){
    _ticking=false;
    var vh=window.innerHeight||document.documentElement.clientHeight;
    for(var i=_pending.length-1;i>=0;i--){
      var p=_pending[i], r=p.el.getBoundingClientRect();
      if(r.top < vh*p.ratio && r.bottom > 0){ _pending.splice(i,1); p.cb(); }
    }
  }
  function _onScroll(){ if(!_ticking){ _ticking=true; requestAnimationFrame(_check); } }
  function onView(el,cb,ratio){
    if(!el) return;
    _pending.push({el:el, cb:cb, ratio:(typeof ratio==='number'?ratio:0.88)});
  }

  /* tween helper that degrades to instant if GSAP missing */
  function grow(sel,opts){
    var nodes=document.querySelectorAll(sel);
    if(hasGsap()) gsap.to(sel,opts);
    else nodes.forEach(function(n){n.setAttribute('opacity','1');n.style.opacity=1;});
  }

  function buildInfographics(){
    /* LOCAL — 20 dots (8 existing warm-black, 12 grow orange) */
    (function(){
      var svg=document.querySelector('#igLocal svg'); if(!svg) return;
      for(var i=0;i<20;i++){
        var c=document.createElementNS('http://www.w3.org/2000/svg','circle');
        var col=i%10,row=Math.floor(i/10);
        c.setAttribute('cx',14+col*23.5);c.setAttribute('cy',14+row*24);c.setAttribute('r',8);
        c.setAttribute('fill',i<8?'#31261D':'#DB8A06');
        if(i>=8){c.classList.add('grow');c.setAttribute('opacity','0');}
        svg.appendChild(c);
      }
      onView(document.getElementById('igLocal'),function(){grow('#igLocal .grow',{opacity:1,duration:.4,stagger:.1,ease:'power1.out'});});
    })();

    /* ROOMS — 27 cubes (4 existing, 23 grow) */
    (function(){
      var svg=document.querySelector('#igRooms svg'); if(!svg) return;
      for(var i=0;i<27;i++){
        var r=document.createElementNS('http://www.w3.org/2000/svg','rect');
        var col=i%9,row=Math.floor(i/9);
        r.setAttribute('x',6+col*26);r.setAttribute('y',6+row*20);
        r.setAttribute('width',18);r.setAttribute('height',14);
        r.setAttribute('fill',i<4?'#31261D':'#DB8A06');
        if(i>=4){r.classList.add('grow');r.setAttribute('opacity','0');}
        svg.appendChild(r);
      }
      onView(document.getElementById('igRooms'),function(){grow('#igRooms .grow',{opacity:1,duration:.3,stagger:.05,ease:'power1.out'});});
    })();

    /* REVENUE — line draw (CSS transition fallback) */
    (function(){
      var line=document.getElementById('revLine'), dot=document.getElementById('revDot'); if(!line) return;
      var len=line.getTotalLength();
      line.style.strokeDasharray=len; line.style.strokeDashoffset=len;
      onView(document.getElementById('igRev'),function(){
        if(hasGsap()){
          gsap.to(line,{strokeDashoffset:0,duration:1.6,ease:'power2.out'});
          gsap.to(dot,{opacity:1,duration:.4,delay:1.5});
        }else{
          line.style.transition='stroke-dashoffset 1.6s ease'; line.style.strokeDashoffset=0;
          if(dot) dot.setAttribute('opacity','1');
        }
      });
    })();

    /* CAPACITY — rain soaks into soil (slow, organic = generational capital) */
    (function(){
      var svg=document.getElementById('rainSvg'); if(!svg) return;
      var NS='http://www.w3.org/2000/svg';
      var xs=[30,62,95,128,160,184];
      function startRain(){
        if(!hasGsap()) return;
        xs.forEach(function(x,i){
          var drop=document.createElementNS(NS,'line');
          drop.setAttribute('x1',x);drop.setAttribute('x2',x);
          drop.setAttribute('y1',-14);drop.setAttribute('y2',-4);
          drop.setAttribute('stroke','#DB8A06');drop.setAttribute('stroke-width','2.5');
          drop.setAttribute('stroke-linecap','round');
          svg.appendChild(drop);
          var ripple=document.createElementNS(NS,'ellipse');
          ripple.setAttribute('cx',x);ripple.setAttribute('cy',96);
          ripple.setAttribute('rx',0);ripple.setAttribute('ry',0);
          ripple.setAttribute('fill','none');ripple.setAttribute('stroke','#E4A946');
          ripple.setAttribute('stroke-width','1.5');ripple.setAttribute('opacity','0');
          svg.appendChild(ripple);
          var dur=1.1+Math.random()*.4, delay=i*.45+Math.random()*.6;
          var tl=gsap.timeline({repeat:-1,delay:delay,repeatDelay:1.2+Math.random()*1.4});
          tl.fromTo(drop,{attr:{y1:-14,y2:-4},opacity:0},{attr:{y1:86,y2:94},opacity:1,duration:dur,ease:'power2.in'})
            .to(drop,{opacity:0,duration:.12},'>-0.05')
            .fromTo(ripple,{attr:{rx:0,ry:0},opacity:.9},{attr:{rx:14,ry:4},opacity:0,duration:.9,ease:'power1.out'},'<');
        });
      }
      if(reduce){
        [62,128].forEach(function(x){
          var d=document.createElementNS(NS,'line');
          d.setAttribute('x1',x);d.setAttribute('x2',x);d.setAttribute('y1',40);d.setAttribute('y2',50);
          d.setAttribute('stroke','#DB8A06');d.setAttribute('stroke-width','2.5');d.setAttribute('stroke-linecap','round');
          svg.appendChild(d);
        });
      }else{
        onView(document.getElementById('igCap'),startRain);
      }
    })();

    /* AGE bars */
    var ageSvg=document.getElementById('ageSvg');
    if(ageSvg) onView(ageSvg,function(){
      document.querySelectorAll('#ageSvg .bar').forEach(function(b,i){
        var h=parseFloat(b.dataset.h);
        if(hasGsap()) gsap.to(b,{attr:{y:190-h,height:h},duration:1.1,delay:i*.12,ease:'power2.out'});
        else{b.setAttribute('y',190-h);b.setAttribute('height',h);}
      });
      grow('#ageSvg .bv',{opacity:1,duration:.6,delay:1,stagger:.08});
    });
  }

  function initReveals(){
    /* generic reveals */
    document.querySelectorAll('.rv').forEach(function(el){ onView(el,function(){el.classList.add('on');}); });
    document.querySelectorAll('.m-line').forEach(function(el){ onView(el,function(){el.classList.add('on');}); });
    document.querySelectorAll('.step').forEach(function(el){ onView(el,function(){el.classList.add('on');}); });

    /* counters */
    document.querySelectorAll('.cnt').forEach(function(el){
      var to=parseFloat(el.dataset.to), dec=parseInt(el.dataset.dec||'0');
      onView(el,function(){
        if(hasGsap()){var o={v:0};gsap.to(o,{v:to,duration:1.6,ease:'power2.out',onUpdate:function(){el.textContent=o.v.toFixed(dec);}});}
        else{
          var start=performance.now(),dur=1500;
          (function step(t){var p=Math.min(1,(t-start)/dur);el.textContent=(to*(1-Math.pow(1-p,2))).toFixed(dec);if(p<1)requestAnimationFrame(step);})(start);
        }
      },'0px');
    });

    /* ring of functions */
    var fns=[].slice.call(document.querySelectorAll('#ringStage .fn'));
    if(fns.length) onView(document.getElementById('ringStage'),function(){
      if(hasGsap()){
        gsap.timeline()
          .to(fns.slice(0,5),{opacity:1,scale:1,duration:.5,stagger:.26,ease:'back.out(1.6)'})
          .to(fns[5],{opacity:1,scale:1,duration:.6,ease:'back.out(1.4)',onComplete:function(){fns[5].classList.add('pulse');}},'+=.45');
      }else{
        fns.forEach(function(f){f.style.opacity=1;f.style.transform='none';});
        fns[5].classList.add('pulse');
      }
    },'0px 0px -20% 0px');
  }

  /* ---------- フローティングCTA：HERO通過後に表示、CONTACT到達で非表示 ---------- */
  function initFloatCta(){
    var cta=document.getElementById('floatCta');
    var contact=document.getElementById('contact');
    if(!cta) return;
    function upd(){
      var y=window.scrollY||document.documentElement.scrollTop;
      var vh=window.innerHeight||document.documentElement.clientHeight;
      var pastHero=y>vh*0.6;
      var contactNear=false;
      if(contact){ var r=contact.getBoundingClientRect(); contactNear=r.top < vh*0.85; }
      cta.classList.toggle('hidden', !pastHero || contactNear);
    }
    cta.classList.add('hidden');
    window.addEventListener('scroll',upd,{passive:true});
    window.addEventListener('resize',upd);
    upd();
  }

  function start(){
    buildInfographics();
    initReveals();
    initFloatCta();
    window.addEventListener('scroll',_onScroll,{passive:true});
    window.addEventListener('resize',_onScroll);
    window.addEventListener('load',_check);
    _check();                 /* reveal anything already in view (incl. mid-page reload) */
    setTimeout(_check,300);   /* re-check after fonts/layout settle */
  }
  if(document.readyState!=='loading') start();
  else document.addEventListener('DOMContentLoaded',start);
})();
