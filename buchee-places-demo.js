/* Buchee Places — local, demo-only check-in experience. No location permission or network writes. */
(()=>{'use strict';
if(new URLSearchParams(location.search).get('demo')!=='1')return;
const types=['Kafe','Restoran','Park','Kültür','Spor','Alışveriş','Diğer'];
const examples=[{id:'demo-cafe',name:'Mahalle kahvecisi',city:'Örnek şehir',type:'Kafe',sample:true},{id:'demo-park',name:'Şehir parkı',city:'Örnek şehir',type:'Park',sample:true},{id:'demo-food',name:'Lezzet durağı',city:'Örnek şehir',type:'Restoran',sample:true},{id:'demo-culture',name:'Kitap ve kültür evi',city:'Örnek şehir',type:'Kültür',sample:true}];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={pin:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',plus:'<path d="M12 5v14M5 12h14"/>',chev:'<path d="m9 6 6 6-6 6"/>',bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',history:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',coffee:'<path d="M4 7h13v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 8h2a3 3 0 0 1 0 6h-2M3 22h16"/>',food:'<path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v18M19 3c-4 3-4 8 0 9v9"/>',park:'<path d="M12 3 5 11h4l-5 6h16l-5-6h4zM12 17v4"/>',culture:'<path d="m3 9 9-6 9 6M5 10h14M7 11v8m5-8v8m5-8v8M3 21h18"/>',sport:'<path d="M4 9v6m3-8v10m10-10v10m3-8v6M7 12h10"/>',shop:'<path d="M4 8h16l-1 13H5zM9 8V6a3 3 0 0 1 6 0v2"/>',check:'<path d="m5 12 4 4L19 6"/>',trash:'<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15"/>',map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>'};
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[n]+'</svg>';
const typeIcon=t=>({Kafe:'coffee',Restoran:'food',Park:'park','Kültür':'culture',Spor:'sport','Alışveriş':'shop'}[t]||'pin');
const key=id=>'buchee-places-demo-v1:'+id;
const blank=()=>({places:[],visits:[],favorites:[]});
function read(id){try{const d=JSON.parse(localStorage.getItem(key(id))||'null');return d&&Array.isArray(d.places)&&Array.isArray(d.visits)&&Array.isArray(d.favorites)?d:blank()}catch{return blank()}}
function save(id,data){try{localStorage.setItem(key(id),JSON.stringify(data));return true}catch{return false}}
const norm=x=>String(x||'').trim().toLocaleLowerCase('tr-TR');
function stats(d){return {visits:d.visits.length,unique:new Set(d.visits.map(v=>v.placeId)).size,cities:new Set(d.visits.map(v=>norm(v.city))).size}}
function validatePlace(name,city,type){name=String(name||'').trim();city=String(city||'').trim();return name.length>=2&&name.length<=80&&city.length>=2&&city.length<=60&&types.includes(type)?{name,city,type}:null}
function buildVisit(place,note,visibility,now=Date.now()){return {id:crypto.randomUUID(),placeId:place.id,name:place.name,city:place.city,type:place.type,sample:!!place.sample,note:String(note||'').trim().slice(0,180),visibility:['private','friends','public'].includes(visibility)?visibility:'private',createdAt:new Date(now).toISOString()}}
const stamp=v=>{const d=new Date(v);return Number.isFinite(d.getTime())?d.toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''};
const label=v=>({private:'Sadece ben',friends:'Arkadaşlar (demo)',public:'Herkese açık (demo)'}[v]||'Sadece ben');
let state=null;
function mount(host,{userId,initialTab='discover',onBack}={}){
 if(!userId||!host)return;state={host,userId,tab:['discover','history','saved'].includes(initialTab)?initialTab:'discover',query:'',category:'Tümü',data:read(userId),onBack};
 host.innerHTML='<section class="bp-page" aria-label="Buchee Places"><header class="bp-header"><button class="bp-back" type="button" data-bp="back" aria-label="Geri dön">‹</button><div><h1>Buchee Places</h1><small>Demo · konum paylaşılmaz</small></div><button class="bp-icon" type="button" data-bp="privacy" aria-label="Konum gizliliği">'+icon('lock')+'</button></header><nav class="bp-tabs" aria-label="Places sekmeleri">'+[['discover','Keşfet'],['history','Ziyaretlerim'],['saved','Kaydedilenler']].map(([id,t])=>'<button type="button" data-bp="tab" data-id="'+id+'">'+t+'</button>').join('')+'</nav><div class="bp-content"></div><p class="bp-status" role="status" aria-live="polite"></p></section>';
 const page=host.querySelector('.bp-page');
 page.addEventListener('click',e=>{const b=e.target.closest('button[data-bp]');if(!b||!page.contains(b)||state?.host!==host)return;const a=b.dataset.bp,id=b.dataset.id;const d=state.data;
 if(a==='back'){state.onBack?.();return}
 if(a==='tab'){state.tab=id;state.query='';state.category='Tümü';draw();return}
 if(a==='category'){state.category=id;drawList();return}
 if(a==='add'){addPlace();return}
 if(a==='privacy'){privacy();return}
 if(a==='checkin'){const p=allPlaces().find(x=>x.id===id);if(p)checkin(p);return}
 if(a==='favorite'){const next={...d,favorites:d.favorites.includes(id)?d.favorites.filter(x=>x!==id):[...d.favorites,id]};if(commit(next))drawList();return}
 if(a==='delete'){const v=d.visits.find(x=>x.id===id);if(v)removeVisit(v);return}
 if(a==='clear'){clearVisits();return}
 });
 page.addEventListener('input',e=>{if(e.target.matches('.bp-search-input')){state.query=e.target.value;drawList()}});
 draw();
}
function page(){return state?.host.querySelector('.bp-page')}
function status(msg){const el=page()?.querySelector('.bp-status');if(el)el.textContent=msg}
function commit(d){if(!save(state.userId,d)){status('Bu cihazda kayıt yapılamadı. Depolama iznini kontrol et.');return false}state.data=d;return true}
function allPlaces(){return [...state.data.places,...examples]}
function draw(){
 const el=page();if(!el)return;const d=state.data,c=el.querySelector('.bp-content');
 el.querySelectorAll('[data-bp="tab"]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.id===state.tab)));
 if(state.tab==='discover'){
 c.innerHTML='<div class="bp-discover-intro"><div class="bp-pin">'+icon('pin')+'</div><div><h2>Neredesin?</h2><p>Bir mekân seç ve ziyaretini kaydet.</p></div><button type="button" data-bp="add" aria-label="Mekân ekle">'+icon('plus')+'</button></div><label class="bp-search">'+icon('search')+'<input class="bp-search-input" type="search" placeholder="Mekân veya şehir ara" aria-label="Mekân veya şehir ara" value="'+esc(state.query)+'"></label><div class="bp-categories"></div><div class="bp-list"></div><button class="bp-add-text" type="button" data-bp="add">'+icon('plus')+' Listede olmayan bir mekân ekle</button><p class="bp-note">Örnek mekânlar gerçek yakınlık veya canlı konum bilgisi değildir. Kendi mekânını da ekleyebilirsin.</p>';
 }else if(state.tab==='history'){
 const m=stats(d);c.innerHTML='<div class="bp-stats"><div><b>'+m.visits+'</b><small>Ziyaret</small></div><div><b>'+m.unique+'</b><small>Mekân</small></div><div><b>'+m.cities+'</b><small>Şehir</small></div></div><div class="bp-section-head"><h2>Ziyaret geçmişi</h2>'+(d.visits.length?'<button type="button" data-bp="clear">Tümünü sil</button>':'')+'</div><div class="bp-list"></div>';
 }else c.innerHTML='<div class="bp-section-head"><h2>Kaydettiğin mekânlar</h2></div><div class="bp-list"></div>';
 drawList();
}
function drawList(){
 const el=page();if(!el)return;const list=el.querySelector('.bp-list');if(!list)return;const d=state.data;
 if(state.tab==='history'){
 list.innerHTML=d.visits.length?d.visits.map(v=>'<article class="bp-visit"><span class="bp-type">'+icon(typeIcon(v.type))+'</span><div><strong>'+esc(v.name)+'</strong><small>'+esc(v.city)+' · '+esc(stamp(v.createdAt))+'</small>'+(v.sample?'<small>Örnek mekân</small>':'')+(v.note?'<p>'+esc(v.note)+'</p>':'')+'<small class="bp-visibility">'+icon('lock')+' '+esc(label(v.visibility))+'</small></div><button class="bp-icon" type="button" data-bp="delete" data-id="'+esc(v.id)+'" aria-label="Ziyareti sil">'+icon('trash')+'</button></article>').join(''):'<div class="bp-empty">'+icon('history')+'<h3>Henüz ziyaret yok</h3><p>İlk check-in yaptığında burada görünecek.</p><button type="button" data-bp="tab" data-id="discover">Mekân keşfet</button></div>';return}
 const chips=el.querySelector('.bp-categories');if(chips)chips.innerHTML=['Tümü',...types].map(t=>'<button type="button" data-bp="category" data-id="'+esc(t)+'" aria-pressed="'+String(state.category===t)+'">'+esc(t)+'</button>').join('');
 let rows=allPlaces();if(state.tab==='saved')rows=rows.filter(p=>d.favorites.includes(p.id));else rows=rows.filter(p=>(state.category==='Tümü'||p.type===state.category)&&(!norm(state.query)||norm(p.name+' '+p.city+' '+p.type).includes(norm(state.query))));
 list.innerHTML=rows.length?rows.map(p=>'<article class="bp-place"><button type="button" class="bp-place-main" data-bp="checkin" data-id="'+esc(p.id)+'"><span class="bp-type">'+icon(typeIcon(p.type))+'</span><span class="bp-place-copy"><strong>'+esc(p.name)+'</strong><small>'+esc(p.type)+' · '+esc(p.city)+'</small>'+(p.sample?'<small class="bp-sample">Örnek mekân</small>':'')+'</span>'+icon('chev')+'</button><button class="bp-icon bp-save" type="button" data-bp="favorite" data-id="'+esc(p.id)+'" aria-label="'+(d.favorites.includes(p.id)?'Kaydedilenlerden kaldır':'Mekânı kaydet')+'" aria-pressed="'+d.favorites.includes(p.id)+'">'+icon('bookmark')+'</button></article>').join(''):'<div class="bp-empty">'+icon(state.tab==='saved'?'bookmark':'search')+'<h3>'+(state.tab==='saved'?'Kaydedilen mekân yok':'Mekân bulunamadı')+'</h3><p>'+(state.tab==='saved'?'Beğendiğin mekânları kaydedebilirsin.':'Başka bir isim ara veya yeni mekân ekle.')+'</p></div>';
}
function dialog(title,body){document.getElementById('bp-dialog')?.remove();const d=document.createElement('dialog');d.id='bp-dialog';d.innerHTML='<header><strong>'+esc(title)+'</strong><button type="button" data-bp-close aria-label="Kapat">×</button></header>'+body;d.querySelector('[data-bp-close]').onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();return d}
function addPlace(){const owner=state.userId;const d=dialog('Mekân ekle','<form><label>Mekân adı<input name="name" required minlength="2" maxlength="80" placeholder="Örn. Mahalle kahvecisi"></label><label>Şehir / ilçe<input name="city" required minlength="2" maxlength="60" placeholder="Örn. İzmir / Konak"></label><label>Kategori<select name="type">'+types.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></label><p class="bp-note">Tam adres veya ev konumu yazma. Mekân yalnızca bu cihazda saklanır.</p><button class="bp-primary" type="submit">Mekânı ekle</button><p role="alert"></p></form>');
 d.querySelector('form').onsubmit=e=>{e.preventDefault();if(state?.userId!==owner)return d.close();const fd=new FormData(e.target),p=validatePlace(fd.get('name'),fd.get('city'),fd.get('type'));if(!p)return;const duplicate=state.data.places.find(x=>norm(x.name)===norm(p.name)&&norm(x.city)===norm(p.city));if(duplicate){d.querySelector('[role="alert"]').textContent='Bu mekân zaten ekli.';return}const place={...p,id:crypto.randomUUID(),sample:false};if(!commit({...state.data,places:[place,...state.data.places]})){d.querySelector('[role="alert"]').textContent='Kayıt yapılamadı.';return}d.close();state.tab='discover';state.query='';state.category='Tümü';draw();checkin(place)};
}
function checkin(p){const owner=state.userId;const d=dialog('Check-in yap','<div class="bp-check-place"><span class="bp-type">'+icon(typeIcon(p.type))+'</span><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.city)+' · '+esc(p.type)+(p.sample?' · Örnek':'')+'</small></div></div><form><label>Bir not ekle<textarea name="note" maxlength="180" rows="3" placeholder="Burada neler yapıyorsun?"></textarea></label><label>Kimler görebilir?<select name="visibility"><option value="private">Sadece ben</option><option value="friends">Arkadaşlar (demo)</option><option value="public">Herkese açık (demo)</option></select></label><p class="bp-note">Demo: tüm ziyaretler yalnızca bu cihazda kalır. Konum, koordinat veya gerçek sosyal paylaşım gönderilmez.</p><button class="bp-primary" type="submit">'+icon('pin')+' Check-in yap</button><p role="alert"></p></form>');
 let submitted=false;d.querySelector('form').onsubmit=e=>{e.preventDefault();if(submitted||state?.userId!==owner)return;submitted=true;const fd=new FormData(e.target),v=buildVisit(p,fd.get('note'),fd.get('visibility'));if(!commit({...state.data,visits:[v,...state.data.visits]})){submitted=false;d.querySelector('[role="alert"]').textContent='Ziyaret kaydedilemedi.';return}d.close();state.tab='history';draw();status('Check-in kaydedildi.')};
}
function privacy(){dialog('Konum gizliliği','<div class="bp-privacy">'+icon('lock')+'<h2>Konum kontrolü sende</h2><p>Bu demo GPS istemez, arka planda takip yapmaz ve ziyaretlerini sunucuya yüklemez. Check-in varsayılan olarak Sadece ben seçeneğiyle başlar.</p><p>Arkadaşlar ve herkese açık seçenekleri yalnızca görünüm denemesidir. Ziyaretlerini Ziyaretlerim bölümünden silebilirsin.</p></div>')}
function removeVisit(v){const owner=state.userId;const d=dialog('Ziyareti sil','<p>'+esc(v.name)+' ziyaretini silmek istiyor musun?</p><button class="bp-primary" type="button" data-delete>Sil</button>');d.querySelector('[data-delete]').onclick=()=>{if(state?.userId!==owner)return d.close();if(commit({...state.data,visits:state.data.visits.filter(x=>x.id!==v.id)})){d.close();draw();status('Ziyaret silindi.')}}}
function clearVisits(){const owner=state.userId;const d=dialog('Ziyaret geçmişini temizle','<p>Tüm ziyaretlerin bu cihazdan silinecek. Kaydettiğin mekânlar korunur.</p><button type="button" class="bp-primary" data-clear>Tüm ziyaretleri sil</button>');d.querySelector('[data-clear]').onclick=()=>{if(state?.userId!==owner)return d.close();if(commit({...state.data,visits:[]})){d.close();draw();status('Ziyaret geçmişi temizlendi.')}}}
window.BucheePlaces=Object.freeze({mount,icon,summary:id=>stats(read(id))});
})();