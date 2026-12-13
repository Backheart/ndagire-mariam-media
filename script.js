/* ===================== Shared: mobile menu + page router ===================== */
(function(){
  /* Mobile menu */
  var nav=document.querySelector('.nav'),bb=nav.querySelector('.burger');
  function menu(o){nav.classList.toggle('open',o);bb.setAttribute('aria-expanded',o)}
  bb.addEventListener('click',function(e){e.stopPropagation();menu(!nav.classList.contains('open'))});
  [].forEach.call(nav.querySelectorAll('ul a'),function(a){a.addEventListener('click',function(){menu(false)})});
  addEventListener('keydown',function(e){if(e.key==='Escape')menu(false)});
  document.addEventListener('click',function(e){if(!nav.contains(e.target))menu(false)});

  /* Router: one HTML file, several pages. Link to a page with href="#/film-house".
     To add a page: add <div id="page-NAME" class="page" hidden>, then add it to PAGES and ROUTES. */
  var PAGES={home:document.getElementById('page-home'),film:document.getElementById('page-film'),school:document.getElementById('page-school'),residency:document.getElementById('page-residency'),friday:document.getElementById('page-friday'),music:document.getElementById('page-music'),stapac:document.getElementById('page-stapac'),audio:document.getElementById('page-audio'),festival:document.getElementById('page-festival')};
  var ROUTES={'#/':'home','#/home':'home','#/film-house':'film','#/film-school':'school','#/residency':'residency','#/friday-night-lights':'friday','#/music-icon':'music','#/stapac':'stapac','#/audio-drama':'audio','#/festival':'festival'};
  var TITLES={home:'Ndagire Mariam Media',film:'The Land of Movies | Ndagire Mariam Media',school:'Film & Performing Arts School | Ndagire Mariam Media',residency:'Theatre Residency | Ndagire Mariam Media',friday:'Friday Night Lights Star | Ndagire Mariam Media',music:'The Next Uganda Music Icon | Ndagire Mariam Media',stapac:'STAPAC Festival | Ndagire Mariam Media',audio:'Audio Dramas & Voice Production | Ndagire Mariam Media',festival:'Theatre & Performing Arts Festival | Ndagire Mariam Media'};
  function show(name){
    Object.keys(PAGES).forEach(function(k){PAGES[k].hidden=(k!==name)});
    document.title=TITLES[name];document.documentElement.setAttribute('data-page',name);
    dispatchEvent(new Event('resize'));dispatchEvent(new Event('scroll'));
  }
  function pageOf(el){return PAGES.film.contains(el)?'film':PAGES.school.contains(el)?'school':PAGES.residency.contains(el)?'residency':PAGES.friday.contains(el)?'friday':PAGES.music.contains(el)?'music':PAGES.stapac.contains(el)?'stapac':PAGES.audio.contains(el)?'audio':PAGES.festival.contains(el)?'festival':'home'}
  function route(){
    var h=location.hash;
    if(!h||ROUTES[h]){show(ROUTES[h]||'home');scrollTo({top:0,left:0,behavior:'instant'});return}
    var el=document.getElementById(decodeURIComponent(h.slice(1)));
    if(!el)return;
    show(pageOf(el));
    requestAnimationFrame(function(){el.scrollIntoView({behavior:'smooth'})});
  }
  addEventListener('hashchange',route);
  route();
})();

/* ===================== Home page ===================== */
(function(){
  if(!document.getElementById('bento'))return; /* home page only */
  var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* Pause loops that are out of view (or when the tab is hidden) to save processing power.
     live(el) is true only while el is on screen; videos and the floating logo are paused/resumed directly. */
  var onScreen=new WeakMap();
  function live(el){return !document.hidden&&onScreen.get(el)===true}
  function sync(el){var on=!document.hidden&&onScreen.get(el)===true;
    if(el.tagName==='VIDEO'){if(on){var pr=el.play();if(pr&&pr.catch)pr.catch(function(){})}else el.pause()}
    else if(el.classList.contains('float'))el.classList.toggle('paused',!on)}
  var loopIO=new IntersectionObserver(function(es){es.forEach(function(e){onScreen.set(e.target,e.isIntersecting);sync(e.target)})});
  var watched=[].slice.call(document.querySelectorAll('#page-home video,.float,.tk,.hero,#car'));
  watched.forEach(function(el){loopIO.observe(el)});
  document.addEventListener('visibilitychange',function(){watched.forEach(sync)});
  /* Loop 1: vertical ticker, 2.5s */
  var tk=document.getElementById('tk'),n=tk.children.length-1,i=0,H=function(){return tk.children[0].offsetHeight};
  setInterval(function(){
    if(!live(tk.parentNode))return; /* paused off screen */
    i++;tk.style.transition='transform .7s cubic-bezier(.22,1,.36,1)';tk.style.transform='translateY('+(-i*H())+'px)';
    if(i===n){setTimeout(function(){tk.style.transition='none';tk.style.transform='translateY(0)';i=0},750)}
  },2500);
  /* Loop 2: hero photo cycle: 0.5s fade in, ~2.5s hold, 0.5s fade out to gradient */
  var bg=[].slice.call(document.querySelectorAll('.hero .bg')),k=0;
  var heroEl=document.querySelector('.hero');
  var firstStep=true;
  function step(){if(!firstStep&&!live(heroEl))return; /* paused off screen (first photo always shows) */
    firstStep=false;
    var el=bg[k];el.classList.add('on');setTimeout(function(){el.classList.remove('on')},3000);k=(k+1)%bg.length}
  step();setInterval(step,3500);
  /* Brand carousel */
  var car=[].slice.call(document.querySelectorAll('#car img')),c=0;
  var carEl=document.getElementById('car');
  setInterval(function(){if(!live(carEl))return; /* paused off screen */
    car[c].classList.remove('on');c=(c+1)%car.length;car[c].classList.add('on')},3200);
  /* Bento: randomised bouncy scatter-in (replays on every re-entry) + parting on mouseleave */
  var bento=document.getElementById('bento'),cards=[].slice.call(bento.children),played=false;
  var rnd=function(a,b){return a+Math.random()*(b-a)};
  function scatter(){
    bento.classList.remove('parted');
    cards.forEach(function(el){
      el.style.transition='none';el.classList.add('pre');
      el.style.setProperty('--ex',rnd(-260,260)+'px');el.style.setProperty('--ey',rnd(60,240)+'px');el.style.setProperty('--er',rnd(-16,16)+'deg');
    });
    void bento.offsetWidth;cards.forEach(function(el){el.style.transition=''});
  }
  function play(){
    bento.classList.add('fly');
    cards.forEach(function(el){
      el.style.transitionDelay=Math.round(rnd(0,450))+'ms';
      if(!rm)el.style.transitionDuration=Math.round(rnd(800,1250))+'ms,600ms,350ms';
      el.classList.remove('pre');['--ex','--ey','--er'].forEach(function(p){el.style.removeProperty(p)});
    });
    setTimeout(function(){bento.classList.remove('fly');cards.forEach(function(el){el.style.transitionDelay='';el.style.transitionDuration=''})},1900);
  }
  scatter();
  new IntersectionObserver(function(es){var e=es[0];
    if(e.isIntersecting&&e.intersectionRatio>=.25&&!played){played=true;play()}
    else if(!e.isIntersecting&&played){played=false;scatter()}
  },{threshold:[0,.25]}).observe(bento);
  function nudge(on){
    cards.forEach(function(el){
      el.style.transitionDelay=Math.round(rnd(0,120))+'ms';
      if(!el.classList.contains('c')){if(on)el.style.setProperty('--er',rnd(-7,7)+'deg');else el.style.removeProperty('--er')}
    });
    setTimeout(function(){cards.forEach(function(el){el.style.transitionDelay=''})},700);
  }
  if(matchMedia('(hover:hover) and (min-width:821px)').matches){
    bento.addEventListener('mouseleave',function(){if(played){nudge(true);bento.classList.add('parted')}});
    bento.addEventListener('mouseenter',function(){nudge(false);bento.classList.remove('parted')});
  }

  /* Section 4: staggered reveal */
  var vis=document.getElementById('vision');
  new IntersectionObserver(function(es,o){if(!es[0].isIntersecting)return;o.disconnect();
    [].forEach.call(vis.querySelectorAll('.rv'),function(el,j){setTimeout(function(){el.classList.add('show')},j*350)})},{threshold:.3}).observe(vis);

  /* Section 6: scroll-driven close-up -> layout */
  var fs=document.getElementById('founder'),fin=fs.querySelector('.fsin'),fbg=document.getElementById('fbg'),fc=fs.querySelector('.fcon');
  fbg.src=document.getElementById('fpor').src;
  var sm=function(a,b,x){x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  function fp(){
    if(innerWidth<=820){fc.style.opacity='';fc.style.transform='';return}if(rm)return;
    var r=fs.getBoundingClientRect(),top=parseFloat(getComputedStyle(fin).top)||80,range=r.height-fin.offsetHeight,p=Math.min(1,Math.max(0,(top-r.top)/range));
    var z=sm(0,.6,p);
    fbg.style.transform='scale('+(3.2-2.15*z)+')';
    fbg.style.filter='blur('+(7-3*z)+'px)';
    fbg.style.opacity=(0.9-0.78*sm(.35,.8,p));
    fc.style.opacity=sm(.45,.8,p);fc.style.transform='translateY('+(24*(1-sm(.45,.8,p)))+'px)';
  }
  if(rm){fbg.style.cssText='opacity:.15;transform:none;filter:blur(4px)';fc.style.opacity=1}
  addEventListener('scroll',fp,{passive:true});addEventListener('resize',fp);fp();

  /* Contact form: sends the message to a Google Apps Script web app (Google Sheet + email).
     Paste your deployed web app URL below. While it is still the placeholder, the form falls back
     to opening the visitor's email app so messages are never lost. */
  var SCRIPT_URL='https://script.google.com/macros/s/AKfycbwbOK11lcvekpqOpOuxlH11sGqX0yNz10TTaFyv_AP5GoJOj4NpHpgnwdFYUvpsz5--/exec';
  var MAIL_TO='nmtheatreresidence26@gmail.com';
  var cf=document.getElementById('cf');
  var cs=document.getElementById('cs');
  var sending=false;
  /* trim, drop control characters (keep line breaks in the message) and cap the length */
  function clean(v,max,multiline){
    v=String(v==null?'':v);
    v=multiline?v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,''):v.replace(/[\u0000-\u001F\u007F]/g,' ');
    return v.trim().slice(0,max);
  }
  cf.addEventListener('submit',function(e){
    e.preventDefault();
    if(sending)return;
    var btn=cf.querySelector('button[type="submit"]');
    var f=new FormData(cf);
    /* honeypot: real visitors never see or fill this field, bots do */
    if(clean(f.get('website'),200)!==''){cs.textContent='Thank you! Your message has been sent.';cf.reset();return}
    var nameVal=clean(f.get('n'),80),emailVal=clean(f.get('e'),120),msgVal=clean(f.get('m'),2000,true);
    if(!nameVal||!emailVal||!msgVal){cs.textContent='Please fill in your name, email, and message.';return}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)){cs.textContent='Please enter a valid email address.';return}
    /* only a deployed web app link (…/macros/s/…/exec) counts; an editor link (…/projects/…/edit) can never receive the form */
    if(!/^https:\/\/script\.google\.com\/(a\/[^\/]+\/)?macros\/s\/[^\/]+\/exec$/.test(SCRIPT_URL)){
      /* endpoint not configured yet: fall back to the visitor's email app */
      location.href='mailto:'+MAIL_TO+'?subject='+encodeURIComponent('Message from '+nameVal)+'&body='+encodeURIComponent(msgVal+'\n\n'+nameVal+' ('+emailVal+')');
      cs.textContent='Opening your email app. If nothing opens, please write to '+MAIL_TO+'.';
      return;
    }
    var out=new FormData();
    out.append('n',nameVal);out.append('e',emailVal);out.append('m',msgVal);
    sending=true;btn.disabled=true;btn.textContent='Sending...';cs.textContent='';
    var ctl=window.AbortController?new AbortController():null;
    var timer=ctl?setTimeout(function(){ctl.abort()},15000):0;
    fetch(SCRIPT_URL,{method:'POST',body:out,signal:ctl?ctl.signal:undefined})
      .then(function(res){if(!res.ok)throw new Error('Request failed');return res.json()})
      .then(function(data){
        if(data&&data.result==='success'){cs.textContent='Thank you! Your message has been sent.';cf.reset()}
        else{cs.textContent='Could not send your message. Please try again.'}
      })
      .catch(function(){cs.textContent='Something went wrong. Please email '+MAIL_TO+' directly.'})
      .finally(function(){clearTimeout(timer);sending=false;btn.disabled=false;btn.textContent='Send Message'});
  });

  /* More Info: jump to the contact form with the program pre-filled */
  var fmsg=document.getElementById('fm');
  [].forEach.call(document.querySelectorAll('.pc .more'),function(b){b.addEventListener('click',function(e){
    e.stopPropagation();var hf=b.closest('.pc').dataset.href;if(hf){location.href=hf;return}fmsg.value='Hello, I would like more information about '+b.closest('.pc').dataset.prog+'.';
    document.getElementById('contact').scrollIntoView({behavior:'smooth'});setTimeout(function(){fmsg.focus({preventScroll:true})},700)})});
})();

/* ===================== Film page (The Land of Movies) ===================== */
(function(){
  if(!document.getElementById('strips'))return; /* film page only */
  document.documentElement.classList.add('js');

  /* Scroll reveal */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -6% 0px'});
  [].forEach.call(document.querySelectorAll('.rise'),function(el){io.observe(el)});

  /* Filmstrip: strips part outward when scrolled into view or hovered, close on mouse-leave */
  var st=document.getElementById('strips');
  new IntersectionObserver(function(es,o){if(es[0].isIntersecting){st.classList.add('open');o.disconnect()}},{threshold:.6}).observe(st);
  st.addEventListener('mouseenter',function(){st.classList.add('open')});
  st.addEventListener('mouseleave',function(){st.classList.remove('open')});
})();

/* ===================== School page (MNFPAC) ===================== */
(function(){
  var c=document.getElementById('clap');if(!c)return;
  /* Touch devices have no hover: tap toggles the open slate */
  c.addEventListener('click',function(){if(!matchMedia('(hover:hover)').matches)c.classList.toggle('on')});
  c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();c.classList.toggle('on')}});
})();

/* ===================== Page 6: mic stand animation (plays when scrolled into view, replays on hover) ===================== */
(function(){
  var m=document.getElementById('micanim'); if(!m)return;
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(reduce){m.classList.add('on');return}
  var busy=false;
  function play(){m.classList.add('on')}
  new IntersectionObserver(function(es,io){es.forEach(function(e){if(e.isIntersecting){play();io.disconnect()}})},{threshold:.4}).observe(m);
  function replay(){
    if(busy||!m.classList.contains('on'))return; busy=true;
    m.classList.remove('on'); void m.offsetWidth;
    setTimeout(function(){play();setTimeout(function(){busy=false},2200)},60);
  }
  m.addEventListener('mouseenter',replay);
  m.addEventListener('click',replay);
})();

/* Safety: every link that opens a new tab gets rel="noopener noreferrer" */
(function(){
  [].forEach.call(document.querySelectorAll('a[target="_blank"]'),function(a){
    var r=(a.getAttribute('rel')||'').split(/\s+/).filter(Boolean);
    ['noopener','noreferrer'].forEach(function(t){if(r.indexOf(t)<0)r.push(t)});
    a.setAttribute('rel',r.join(' '));
  });
})();
