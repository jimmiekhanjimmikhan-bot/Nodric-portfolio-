<script>
  import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCoxNq9NCT_3xykMLpvPZZyd2idL2Kvedo",
  authDomain: "nodric.firebaseapp.com",
  projectId: "nodric",
  storageBucket: "nodric.firebasestorage.app",
  messagingSenderId: "868783232438",
  appId: "1:868783232438:web:581a19209b1b91f5a35d17",
  measurementId: "G-LD6KFVG294",
  databaseURL: "https://nodric-default-rtdb.firebaseio.com/"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Realtime Database Initialize
export const db = getDatabase(app);</script>
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
const b=$('.burger'),n=$('nav.main');if(b)b.addEventListener('click',()=>{const o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
const cnt=()=>{try{return +localStorage.getItem('nc_cart')||0}catch(e){return 0}};
const setCnt=v=>{try{localStorage.setItem('nc_cart',v)}catch(e){}$$('.cart-count').forEach(e=>e.textContent=v)};
$$('.cart-count').forEach(e=>e.textContent=cnt()||e.textContent);
$$('[data-add]').forEach(x=>x.addEventListener('click',e=>{e.preventDefault();setCnt(cnt()+1);toast('Added to cart')}));
// quantity + totals
function totals(){const s=$('[data-subtotal]');if(!s)return;let t=0;$$('[data-item]').forEach(i=>{t+=+i.dataset.price*+$('.qty span',i).textContent});s.textContent='$'+t;const x=$('[data-tax]'),g=$('[data-total]');const tax=Math.round(t*.08);if(x)x.textContent='$'+tax;if(g)g.textContent='$'+(t+tax)}
$$('.qty').forEach(q=>q.addEventListener('click',e=>{const bt=e.target.closest('button');if(!bt)return;const s=$('span',q);s.textContent=Math.max(1,+s.textContent+(bt.dataset.d==='+'?1:-1));totals()}));
$$('[data-remove]').forEach(r=>r.addEventListener('click',e=>{e.preventDefault();r.closest('[data-item],[data-wish]').remove();totals();const c=$('[data-wishcount]');if(c)c.textContent=$$('[data-wish]').length+' saved items';toast('Removed')}));totals();
// pills filter
$$('[data-filter]').forEach(p=>p.addEventListener('click',()=>{$$('[data-filter]').forEach(x=>x.classList.remove('on'));p.classList.add('on');const f=p.dataset.filter;$$('[data-cat]').forEach(c=>c.hidden=f!=='all'&&c.dataset.cat!==f)}));
// swatches/sizes
$$('[data-choice]').forEach(g=>g.addEventListener('click',e=>{const x=e.target.closest('.pill');if(!x)return;$$('.pill',g).forEach(y=>y.classList.remove('on'));x.classList.add('on')}));
// shipping method
$$('input[name=ship]').forEach(r=>r.addEventListener('change',()=>{const s=$('[data-ship]'),g=$('[data-total]');if(!s)return;const v=+r.value;s.textContent=v?'$'+v:'Free';g.textContent='$'+(488+v)}));
// password toggle
const pt=$('[data-toggle-pw]');if(pt)pt.addEventListener('click',()=>{const i=$('#pw');i.type=i.type==='password'?'text':'password';pt.textContent=i.type==='password'?'Show':'Hide'});
// forms
$$('form[data-form]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();let ok=true;$$('[required]',f).forEach(i=>{const er=i.parentElement.querySelector('.err');const bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value));if(er)er.textContent=bad?'Please enter a valid value.':'';if(bad)ok=false});if(ok){toast(f.dataset.form);if(f.dataset.go)setTimeout(()=>location.href=f.dataset.go,900);else f.reset()}}));
// search
$$('[data-search]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();location.href='shop.html'}));
})();
