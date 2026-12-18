// Splash screen: shows ~2s, then fades out and is removed (skipped for reduced motion)
(function(){
var sp=document.getElementById('splash');if(!sp)return;
var root=document.documentElement;
var seen=false;try{seen=sessionStorage.getItem('splashSeen')==='1'}catch(e){}
if(matchMedia('(prefers-reduced-motion: reduce)').matches||seen){sp.remove();root.style.setProperty('--hero-base','0s');return}
try{sessionStorage.setItem('splashSeen','1')}catch(e){}
root.classList.add('splashing');
setTimeout(function(){
  sp.classList.add('hide');
  setTimeout(function(){sp.remove();root.classList.remove('splashing')},650);
},2200);
})();
(function(){
var btn=document.querySelector('.menu-btn'),nav=document.getElementById('links');
btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
// Language switch (English / Arabic with RTL). Translations live in i18n.js.
var AR=window.AR||{},lb=document.getElementById('lang'),T0=document.title,tn=[];
(function walk(n){for(var c=n.firstChild;c;c=c.nextSibling){if(c.nodeType===3){var t=c.nodeValue.replace(/\s+/g,' ').trim(),o=c.parentNode.getAttribute('data-ar');if(t&&(o||AR[t]))tn.push([c,c.nodeValue,o||AR[t]])}else if(c.nodeType===1&&c.nodeName.toLowerCase()!=='script')walk(c)}})(document.body);
function setLang(l){var a=l==='ar',d=document.documentElement;tn.forEach(function(n){n[0].nodeValue=a?n[1].replace(/\S[\s\S]*\S|\S/,n[2]):n[1]});d.lang=l;d.dir=a?'rtl':'ltr';var ab=document.querySelector('.about-body');if(ab)ab.setAttribute('dir',a?'rtl':'ltr');document.title=a&&AR.__title?AR.__title:T0;lb.textContent=a?'English':'العربية';lb.lang=a?'en':'ar';try{localStorage.setItem('lang',l)}catch(e){}}
lb.addEventListener('click',function(){setLang(document.documentElement.lang==='ar'?'en':'ar')});
var sv=null;try{sv=localStorage.getItem('lang')}catch(e){}
if((sv||(navigator.language||'').slice(0,2))==='ar')setLang('ar');
// Certificate lightbox: click a certificate to view it full size on the page
var dlg=document.getElementById('lightbox');
document.querySelectorAll('.cert .thumb').forEach(function(a){a.addEventListener('click',function(e){var im=a.querySelector('img');if(!dlg.showModal)return;e.preventDefault();var b=dlg.querySelector('img');b.src=a.getAttribute('href');b.alt=im.alt;dlg.showModal()})});
dlg.addEventListener('click',function(){dlg.close()});
document.getElementById('yr').textContent=new Date().getFullYear();
if(!('IntersectionObserver' in window))return;
var links=[].slice.call(nav.querySelectorAll('a'));
var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id)})})},{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('main section[id]').forEach(function(s){so.observe(s)});
})();

// Code card: types itself once when it scrolls into view (about 25 characters per second), then the cursor blinks 3 times.
// The full code is in the HTML; it is only cleared at the moment typing starts. Skipped for reduced motion.
(function(){
var card=document.querySelector('.codecard');if(!card)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
var code=card.querySelector('code'),done=false;
var io=new IntersectionObserver(function(es){
  if(done||!es[0].isIntersecting)return;done=true;io.disconnect();
  (function wait(){if(document.getElementById('splash'))return setTimeout(wait,100);type()})();
},{threshold:.6});
io.observe(card);
function type(){
  var nodes=[],cur,pre=code.parentNode;
  try{
    pre.style.minHeight=pre.getBoundingClientRect().height+'px';   // hold the card's height so nothing below it shifts while typing
    var w=document.createTreeWalker(code,NodeFilter.SHOW_TEXT),n;
    while(n=w.nextNode())nodes.push([n,n.nodeValue]);
    var total=nodes.reduce(function(a,x){return a+x[1].length},0);
    nodes.forEach(function(x){x[0].nodeValue=''});
    cur=document.createElement('span');cur.className='cursor';cur.setAttribute('aria-hidden','true');code.appendChild(cur);
    var t0=performance.now(),shown=0;
    (function step(now){
      var k=Math.min(total,Math.floor((now-t0)*25/1000));
      if(k!==shown){shown=k;var left=k;nodes.forEach(function(x){var m=Math.max(0,Math.min(x[1].length,left));x[0].nodeValue=x[1].slice(0,m);left-=m})}
      if(shown<total)requestAnimationFrame(step);else{cur.classList.add('blink');pre.style.minHeight=''}
    })(t0);
  }catch(e){nodes.forEach(function(x){x[0].nodeValue=x[1]});if(cur&&cur.parentNode)cur.remove();pre.style.minHeight=''}  // never leave the card empty
}
})();

// Scroll reveal: headings and main blocks fade in and rise 16px once (500ms ease-out), 80ms apart within a row.
// The hidden start state is set here at runtime, never in the CSS, so with no JS (or if this fails) everything stays visible.
(function(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
var els=[].slice.call(document.querySelectorAll('.sec > h2,.sec .card:not(.about-card),.about-photo,.about-body'));
function clear(e){['opacity','transform','transition'].forEach(function(p){e.style.removeProperty(p)})}
try{
  els.forEach(function(e){e.style.opacity='0';e.style.transform='translateY(16px)'});
  var io=new IntersectionObserver(function(es){
    var vis=es.filter(function(x){return x.isIntersecting}).map(function(x){return{e:x.target,r:x.target.getBoundingClientRect()}})
      .sort(function(a,b){return a.e.compareDocumentPosition(b.e)&4?-1:1});     // reading order
    var rowEnd=null,n=0;
    vis.forEach(function(o){
      if(rowEnd===null||o.r.top>=rowEnd){n=0;rowEnd=o.r.bottom}else rowEnd=Math.max(rowEnd,o.r.bottom);   // items that overlap vertically share a row
      var ms=n++*80,d=ms+'ms',e=o.e;
      e.style.transition='opacity .5s ease-out '+d+',transform .5s ease-out '+d;
      e.style.opacity='1';e.style.transform='none';
      io.unobserve(e);
      setTimeout(function(){clear(e)},ms+650);                                    // hand hover transitions back to the stylesheet
    });
  },{rootMargin:'0px 0px -10% 0px'});                                            // fire a little early
  els.forEach(function(e){io.observe(e)});
}catch(err){els.forEach(clear)}
})();

// Theme toggle: the head script sets data-theme before first paint; this handles the click, the saved choice and the system preference.
(function(){
var d=document.documentElement,btn=document.getElementById('theme'),mq=matchMedia('(prefers-color-scheme: light)'),meta=document.querySelector('meta[name="theme-color"]');
function saved(){try{var t=localStorage.getItem('theme');return t==='light'||t==='dark'?t:null}catch(e){return null}}
function apply(t){
  d.setAttribute('data-theme',t);
  if(btn)btn.setAttribute('aria-label',t==='light'?'Switch to dark theme':'Switch to light theme');
  if(meta)meta.setAttribute('content',getComputedStyle(d).getPropertyValue('--bg').trim());
}
apply(d.getAttribute('data-theme')==='light'?'light':'dark');
if(btn)btn.addEventListener('click',function(){var t=d.getAttribute('data-theme')==='light'?'dark':'light';apply(t);try{localStorage.setItem('theme',t)}catch(e){}});
if(mq.addEventListener)mq.addEventListener('change',function(e){if(!saved())apply(e.matches?'light':'dark')});   // follows the system until the visitor chooses
})();
