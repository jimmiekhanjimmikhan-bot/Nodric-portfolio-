/* Nordic & Co CMS runtime. Loaded on every page (including admin.html).
   Data lives in localStorage under KEY; admin.html writes it, pages read it. */
(function(){
'use strict';
var KEY='nco_cms_v1';
var DEF=[
{id:'p1',name:'Beige Wool Jacket',price:189,cat:'apparel',rating:4.8,featured:false,img:'',desc:'A timeless jacket crafted from 100% natural wool. Soft, breathable and warm, with a relaxed fit for easy layering. Ethically sourced and made to last.'},
{id:'p2',name:'Noise-Cancelling Headphones',price:249,cat:'accessories',rating:4.8,featured:false,img:'',desc:'Wireless over-ear headphones with a quiet, minimal design.'},
{id:'p3',name:'Ceramic Stoneware Mug',price:28,cat:'accessories',rating:4.8,featured:false,img:'',desc:'A handmade stoneware mug, 350 ml.'},
{id:'p4',name:'Leather Tote Bag',price:215,cat:'accessories',rating:4.8,featured:false,img:'',desc:'Vegetable-tanned leather tote that ages beautifully.'},
{id:'p5',name:'Cream Knit Sweater',price:95,cat:'apparel',rating:4.8,featured:false,img:'',desc:'A soft, chunky knit in natural cream.'},
{id:'p6',name:'Minimal Sneakers',price:120,cat:'footwear',rating:4.8,featured:false,img:'',desc:'Clean leather sneakers for everyday wear.'},
{id:'p7',name:'Cashmere Beanie',price:45,cat:'accessories',rating:4.8,featured:true,img:'',desc:'A warm cashmere beanie in oat.'},
{id:'p8',name:'Wool Tote Bag',price:89,cat:'accessories',rating:4.8,featured:true,img:'',desc:'A sturdy tote woven from natural wool.'},
{id:'p9',name:'Linen Shirt',price:72,cat:'apparel',rating:4.8,featured:true,img:'',desc:'A breathable linen shirt with a relaxed cut.'}];
var PAGES=['index','shop','product','about','journal','help','terms','contact','cart','checkout','thank-you','track-order','profile','wishlist','login','404'];
var page=(location.pathname.split('/').pop()||'index.html').replace(/\.html?$/,'')||'index';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

function obj(a){if(!Array.isArray(a))return a||{};var o={};a.forEach(function(v,i){if(v)o[i]=v});return o}
function load(){var d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  d.text=d.text||{};d.img=d.img||{};d.set=d.set||{};
  Object.keys(d.text).forEach(function(k){d.text[k]=obj(d.text[k])});Object.keys(d.img).forEach(function(k){d.img[k]=obj(d.img[k])});
  if(d.products&&!Array.isArray(d.products))d.products=Object.keys(d.products).map(function(k){return d.products[k]});
  if(!d.products)d.products=d.pinit?[]:JSON.parse(JSON.stringify(DEF));return d}

/* ---------- Firebase Realtime Database sync ---------- */
var needAuth=page==='admin'||/[?&]cmsedit=1/.test(location.search),db=null,auth=null,authReady=Promise.resolve(null),pt;
var FB='https://www.gstatic.com/firebasejs/10.12.2/';
function loadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
var fbInit=loadScript(FB+'firebase-app-compat.js').then(function(){return Promise.all([loadScript(FB+'firebase-database-compat.js'),needAuth?loadScript(FB+'firebase-auth-compat.js'):0])})
 .then(function(){return loadScript('firebase-config.js')}).then(function(){
  firebase.initializeApp(window.FIREBASE_CONFIG);db=firebase.database();
  if(needAuth){auth=firebase.auth();authReady=new Promise(function(r){var u=auth.onAuthStateChanged(function(x){u();r(x)})})}
 }).catch(function(e){console.warn('Firebase unavailable, using local cache',e)});
function timeout(ms){return new Promise(function(r){setTimeout(r,ms)})}
function pull(){return fbInit.then(function(){if(!db)return;return Promise.race([db.ref('cms').once('value').then(function(s){var v=s.val();if(v)try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}}),timeout(4000)])}).catch(function(){})}
function say(ok,msg){window.dispatchEvent(new CustomEvent('cms-sync',{detail:{ok:ok,msg:msg}}))}
function push(){clearTimeout(pt);pt=setTimeout(function(){fbInit.then(function(){if(!db||!auth)throw new Error('Cloud not connected');return authReady}).then(function(u){if(!u)throw new Error('Please log in to the admin panel');return db.ref('cms').set(load())}).then(function(){say(true,'Saved to cloud')}).catch(function(e){say(false,'Not saved to cloud: '+(e.message||e))})},400)}
function save(d){d.pinit=true;try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){return false}push();return true}
function reset(){try{localStorage.removeItem(KEY)}catch(e){}return fbInit.then(function(){return authReady}).then(function(u){if(db&&u)return db.ref('cms').remove()})}
function resize(file,max,cb){var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var s=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.75))};i.src=r.result};r.readAsDataURL(file)}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

var D=load(),CUR=(D.set.cur||'$');
var CMS=window.CMS={KEY:KEY,DEF:DEF,PAGES:PAGES,load:load,save:save,reset:reset,resize:resize,esc:esc,cur:CUR};
CMS.ready=pull().then(function(){return authReady}).then(function(){CMS.auth=auth;CMS.db=db;D=load();CMS.cur=CUR=(D.set.cur||'$');if(page!=='admin')run();document.documentElement.classList.remove('cms-wait')});
function run(){

/* ---------- settings ---------- */
var S=D.set;
if(S.accent)document.documentElement.style.setProperty('--accent',S.accent);
if(S.brand)$$('header.top .logo').forEach(function(l){l.textContent=S.brand});
var fw=$('.foot .wrap');if(fw&&S.footer&&fw.firstChild&&fw.firstChild.nodeType===3)fw.firstChild.nodeValue=S.footer+' ';
if(S.announce){var an=document.createElement('div');an.className='announce';an.textContent=S.announce;document.body.insertBefore(an,document.body.firstChild)}

/* ---------- products ---------- */
function card(p){return '<article class="card" data-cat="'+esc(p.cat)+'"><div class="ph'+(p.img?' has-img':'')+'" role="img" aria-label="'+esc(p.name)+'"'+(p.img?' style="background-image:url(\''+p.img+'\')"':'')+'>'+esc(p.name)+'</div><h3 style="margin-top:14px"><a href="product.html?id='+esc(p.id)+'">'+esc(p.name)+'</a></h3><p class="mute"><span class="stars">&#9733;</span> '+esc(p.rating)+'</p><p class="price">'+CUR+esc(p.price)+'</p><button class="btn block sm" data-add>Add to cart</button></article>'}
$$('[data-products]').forEach(function(g){
  var list=D.products.filter(function(p){return g.dataset.products!=='featured'||p.featured});
  g.innerHTML=list.length?list.map(card).join(''):'<p class="mute">No products yet.</p>';
  var c=$('[data-count]');if(c)c.textContent=list.length;
});
var pl=$('.pills [data-filter]');
if(pl&&$('[data-products]')){var cats=[];D.products.forEach(function(p){if(cats.indexOf(p.cat)<0)cats.push(p.cat)});
  pl.parentElement.innerHTML='<button class="pill on" data-filter="all">All</button>'+cats.map(function(c){return '<button class="pill" data-filter="'+esc(c)+'">'+esc(c.charAt(0).toUpperCase()+c.slice(1))+'</button>'}).join('')}
if(page==='product'){
  var id=new URLSearchParams(location.search).get('id'),p=D.products.filter(function(x){return x.id===id})[0]||D.products[0];
  if(p){var set=function(k,fn){var e=$('[data-p="'+k+'"]');if(e)fn(e)};
    set('name',function(e){e.textContent=p.name});set('price',function(e){e.textContent=CUR+p.price});set('desc',function(e){e.textContent=p.desc});
    set('img',function(e){e.setAttribute('aria-label',p.name);if(p.img){e.style.backgroundImage='url(\''+p.img+'\')';e.classList.add('has-img')}else e.textContent=p.name});
    document.title=p.name+' | '+(S.brand||'Nordic & Co')}}

/* ---------- text + image overrides ---------- */
var TS='h1,h2,h3,p,summary,b,th,td,li,label,a.btn,button.btn,a.pill,button.pill,span.mute';
var SKIP='[data-products],[data-p],.qty,.cms-skip,form[data-search],.badge,.toast';
function textEls(root){return $$(TS,root).filter(function(e){return !e.querySelector(TS)&&!e.querySelector('input,textarea,select')&&!e.closest(SKIP)&&!e.matches('[data-add],[data-remove],[data-wishcount]')&&e.textContent.trim()})}
function imgEls(root){return $$('.ph,img',root).filter(function(e){return !e.closest('[data-products],[data-p]')})}
var main=$('main')||document.body;
var groups=[{k:page,els:textEls(main)},{k:'g',els:$$('header.top nav.main a,footer.foot a')}];
groups.forEach(function(g){var m=D.text[g.k]||{};g.els.forEach(function(e,i){e._g=g.k;e._i=i;e.dataset.cmsO=e.textContent.trim().slice(0,40);var v=m[i];if(v&&v.o===e.dataset.cmsO)e.innerHTML=v.h})});
var imgs=imgEls(main),im=D.img[page]||{};
imgs.forEach(function(e,i){e._i=i;e.dataset.cmsO=(e.getAttribute('aria-label')||e.alt||'').slice(0,40);var v=im[i];if(v&&v.o===e.dataset.cmsO)paint(e,v.u)});
function paint(e,u){if(e.tagName==='IMG')e.src=u;else{e.style.backgroundImage='url(\''+u+'\')';e.classList.add('has-img')}}

/* ---------- visual edit mode (admin iframe) ---------- */
if(/[?&]cmsedit=1/.test(location.search))authReady.then(function(u){if(!u)return;
  document.documentElement.classList.add('cms-edit');
  var bar=document.createElement('div');bar.className='cms-bar';bar.textContent='Edit mode: click any text to type. Click a photo to replace it. Changes save automatically.';document.body.insertBefore(bar,document.body.firstChild);
  var note=function(t){bar.textContent=t;try{parent.postMessage({cms:t},'*')}catch(e){}};
  groups.forEach(function(g){g.els.forEach(function(e){
    e.contentEditable='true';e.spellcheck=false;
    e.addEventListener('paste',function(ev){ev.preventDefault();document.execCommand('insertText',false,(ev.clipboardData||window.clipboardData).getData('text'))});
    e.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();e.blur()}});
    e.addEventListener('blur',function(){var d=load();d.text[e._g]=d.text[e._g]||{};d.text[e._g][e._i]={o:e.dataset.cmsO,h:e.innerHTML};note(save(d)?'Saved':'Storage is full: use smaller photos or export a backup.')});
  })});
  imgs.forEach(function(e){e.classList.add('cms-img');e.title='Click to replace photo'});
  var fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.hidden=true;document.body.appendChild(fi);var cur=null;
  fi.addEventListener('change',function(){var f=fi.files[0];if(!f||!cur)return;resize(f,1100,function(u){var d=load();d.img[page]=d.img[page]||{};d.img[page][cur._i]={o:cur.dataset.cmsO,u:u};paint(cur,u);note(save(d)?'Photo saved':'Storage is full: use smaller photos or export a backup.');fi.value=''})});
  document.addEventListener('click',function(ev){
    var t=ev.target.closest('.cms-img');
    if(ev.target.closest('a,button,summary,label')||t){ev.preventDefault();ev.stopPropagation()}
    if(t){cur=t;fi.click()}
  },true);
  document.addEventListener('submit',function(ev){ev.preventDefault()},true);
  window.addEventListener('cms-sync',function(e){note(e.detail.msg)});
});
}
})();
