(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var CUR=(window.CMS&&window.CMS.cur)||'$';
function toast(m){var t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('show')},2200)}
window.nToast=toast;

/* cart badge */
var badge=$('.cart-count');
function setCount(v){$$('.cart-count').forEach(function(b){b.textContent=v});try{localStorage.setItem('nc_cart',v)}catch(e){}}
try{var v=localStorage.getItem('nc_cart');if(v!==null&&badge)setCount(v)}catch(e){}

/* active nav link */
var here=(location.pathname.split('/').pop()||'index.html');
$$('nav.main a').forEach(function(a){if(a.getAttribute('href')===here){a.classList.add('on');a.setAttribute('aria-current','page')}});

document.addEventListener('click',function(e){
  var a=e.target.closest('a[href="#"]');if(a)e.preventDefault();
  var add=e.target.closest('[data-add]');if(add){e.preventDefault();setCount((+(badge&&badge.textContent)||0)+1);toast('Added to cart')}
  var rm=e.target.closest('[data-remove]');
  if(rm){e.preventDefault();var it=rm.closest('[data-item],[data-wish]');if(it)it.remove();totals();var c=$('[data-wishcount]');if(c)c.textContent=$$('[data-wish]').length+' saved items';if($('[data-item]'))syncBadge();toast('Removed')}
  var q=e.target.closest('.qty button');
  if(q){var box=q.closest('.qty'),s=$('span',box);s.textContent=Math.max(1,+s.textContent+(q.dataset.d==='+'?1:-1));totals();syncBadge()}
  var f=e.target.closest('[data-filter]');
  if(f){var g=f.parentElement;$$('[data-filter]',g).forEach(function(x){x.classList.remove('on')});f.classList.add('on');var k=f.dataset.filter;$$('[data-cat]').forEach(function(c){c.hidden=k!=='all'&&c.dataset.cat!==k})}
  var ch=e.target.closest('[data-choice] .pill:not([data-filter])');
  if(ch){$$('.pill',ch.parentElement).forEach(function(y){y.classList.remove('on')});ch.classList.add('on')}
});

/* mobile menu */
var burger=$('.burger'),nav=$('nav.main');
if(burger&&nav)burger.addEventListener('click',function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)});

/* cart totals */
function totals(){var s=$('[data-subtotal]');if(!s)return;var t=0;$$('[data-item]').forEach(function(i){t+=+i.dataset.price*+$('.qty span',i).textContent});s.textContent=CUR+t;var tax=Math.round(t*.08);$('[data-tax]').textContent=CUR+tax;$('[data-total]').textContent=CUR+(t+tax)}
function syncBadge(){if(!$('[data-item]'))return;var n=0;$$('[data-item] .qty span').forEach(function(x){n+=+x.textContent});setCount(n)}
if($('[data-item]')){syncBadge();totals()}

/* shipping method */
$$('input[name=ship]').forEach(function(r){r.addEventListener('change',function(){var x=+r.value;$('[data-ship]').textContent=x?CUR+x:'Free';$('[data-total]').textContent=CUR+(488+x)})});

/* password toggle */
var pt=$('[data-toggle-pw]');if(pt)pt.addEventListener('click',function(){var i=$('#pw');i.type=i.type==='password'?'text':'password';pt.textContent=i.type==='password'?'Show':'Hide'});

/* forms */
$$('form[data-form]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var ok=true;
  $$('[required]',f).forEach(function(i){var er=i.parentElement.querySelector('.err')||i.parentElement.parentElement.querySelector('.err');var bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value));if(er)er.textContent=bad?'Please enter a valid value.':'';if(bad)ok=false});
  if(ok){toast(f.dataset.form);if(f.dataset.go)setTimeout(function(){location.href=f.dataset.go},900);else f.reset()}})});
$$('[data-search]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();location.href='shop.html'})});
})();
