/* 언어 바꾸기: 같은 페이지의 글을 그 자리에서 바꿈 */
(() => {
 const SEL='h1,h2,h3,h4,p,li,dt,dd,summary,figcaption,button,a,label,small,b,span,em,q,i,strong,th,td,div.lb';
 const HAN=/[가-힣]/, MEDIA='img,picture,video,iframe', DYN='.bulbs,.bl', SV='⟦svg⟧';
 const keys=[], kix=new Map();
 const keyOf=el=>{ const c=el.cloneNode(true); c.querySelectorAll(DYN).forEach(n=>n.remove()); c.querySelectorAll('svg').forEach(n=>n.replaceWith(SV)); return c.innerHTML.replace(/\s+/g,' ').trim(); };
 const idOf=k=>{ if(!kix.has(k)){ kix.set(k,keys.length); keys.push(k); } return kix.get(k); };
 const scan=root=>{ const out=[]; const walk=el=>{ for(const ch of el.children){ if(/^(SCRIPT|STYLE|svg|SVG|NOSCRIPT|TEMPLATE|VIDEO)$/.test(ch.tagName)||ch.classList.contains('langsel')||ch.classList.contains('langbar')) continue;
    if(ch.hasAttribute('data-i18n')){ out.push(ch); continue; }
    if(ch.matches(SEL)&&HAN.test(ch.textContent)&&!ch.querySelector(MEDIA)){ ch.setAttribute('data-i18n',idOf(keyOf(ch))); out.push(ch); }
    else walk(ch); } }; walk(root); return out; };
 const ATTRS=['alt','aria-label'];
 let D={}, cur='ko';
 const setBlock=el=>{ const k=keys[+el.getAttribute('data-i18n')]; if(k==null) return;
   const t=cur==='ko'?k:((D[cur]&&D[cur].b[k])||k);
   const svgs=[...el.querySelectorAll('svg')].map(s=>s.outerHTML), dyn=[...el.querySelectorAll(DYN)];
   let i=0; el.innerHTML=t.split(SV).reduce((a,p,j)=>a+(j?(svgs[i++]||''):'')+p,''); dyn.forEach(n=>el.appendChild(n));
   el.querySelectorAll('[data-i18n]').forEach(n=>n.removeAttribute('data-i18n')); };
 const setAttrs=root=>{ root.querySelectorAll(ATTRS.map(a=>'['+a+']').join(',')).forEach(e=>{ for(const a of ATTRS){ if(!e.hasAttribute(a)) continue;
   const o=e.getAttribute('data-i18n-'+a)??e.getAttribute(a); if(!HAN.test(o)) continue; e.setAttribute('data-i18n-'+a,o);
   e.setAttribute(a,cur==='ko'?o:((D[cur]&&D[cur].a[o])||o)); } }); };
 const apply=(root=document.body)=>{ scan(root).forEach(setBlock); setAttrs(root);
   document.documentElement.lang=cur==='zh'?'zh-Hans':cur; document.documentElement.dataset.lang=cur;
   document.title=cur==='ko'?window.__t0:((D[cur]&&D[cur].t&&D[cur].t[window.__t0])||window.__t0);
   const LAB={ko:'언어선택',en:'Language',zh:'语言',vi:'Ngôn ngữ',ja:'言語'};
   document.querySelectorAll('.langsel .lab').forEach(e=>{ e.textContent=LAB[cur]; });
   document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===cur?'true':'false'));
   const f=document.querySelector('.lmenu [data-l="'+cur+'"] .flag'); document.querySelectorAll('.langsel .cur').forEach(c=>{ if(f) c.innerHTML=f.outerHTML; }); };
 const load=l=>l==='ko'||D[l]?Promise.resolve():fetch((document.querySelector('script[data-i18n-base]')||{dataset:{i18nBase:''}}).dataset.i18nBase+'i18n/'+l+'.json').then(r=>r.json()).then(j=>{ D[l]=j; });
 window.sswLang=l=>load(l).then(()=>{ cur=l; try{ sessionStorage.setItem('ssw-lang',l); }catch(e){} apply(); }).catch(()=>{});
 window.sswT=t=>cur==='ko'?t:((D[cur]&&D[cur].s&&D[cur].s[t])||t);
 window.sswI18nRefresh=root=>apply(root||document.body);
 window.sswI18nCollect=()=>{ scan(document.body); const at=[]; document.querySelectorAll('[alt],[aria-label]').forEach(e=>{ for(const a of ATTRS){ const v=e.getAttribute(a); if(v&&HAN.test(v)&&!at.includes(v)) at.push(v);} }); return {blocks:keys.slice(),attrs:at}; };
 window.__t0=document.title;
 const btn=document.querySelector('.langsel .lbtn'), menu=document.querySelector('.langsel .lmenu');
 const openM=o=>{ if(!btn) return; menu.hidden=!o; btn.setAttribute('aria-expanded',o?'true':'false'); };
 if(btn){ btn.addEventListener('click',e=>{ e.stopPropagation(); openM(menu.hidden); }); document.addEventListener('click',e=>{ if(!e.target.closest('.langsel')) openM(false); }); document.addEventListener('keydown',e=>{ if(e.key==='Escape') openM(false); }); }
 document.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{ openM(false); sswLang(b.dataset.l); }));
 let saved='ko'; try{ localStorage.removeItem('ssw-lang'); saved=sessionStorage.getItem('ssw-lang')||'ko'; }catch(e){}
 const q=new URLSearchParams(location.search).get('lang'); if(q) saved=q;
 if(saved!=='ko') sswLang(saved); else { scan(document.body); apply(); }
})();
