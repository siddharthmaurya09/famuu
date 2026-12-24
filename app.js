const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const DB_NAME = "winterBirthdayKeepsake", DB_VERSION = 1;
let db, photos = [], currentPhoto = 0, audioUrl = null, toastTimer;

function notify(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains("photos"))d.createObjectStore("photos",{keyPath:"id"});if(!d.objectStoreNames.contains("settings"))d.createObjectStore("settings",{keyPath:"key"});if(!d.objectStoreNames.contains("wishes"))d.createObjectStore("wishes",{keyPath:"id"})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function tx(store,mode="readonly"){return db.transaction(store,mode).objectStore(store)}
function request(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function saveSetting(key,value){await request(tx("settings","readwrite").put({key,value}))}
async function getSetting(key){return (await request(tx("settings").get(key)))?.value}
async function savePhoto(photo){await request(tx("photos","readwrite").put(photo))}
async function deletePhoto(id){await request(tx("photos","readwrite").delete(id))}
async function loadPhotos(){photos=await request(tx("photos").getAll());photos.sort((a,b)=>a.order-b.order);renderPhotos()}
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderPhotos(){
 const grid=$("#photo-grid");$("#photo-count").textContent=`YOUR GALLERY · ${photos.length} PHOTO${photos.length===1?"":"S"}`;
 if(!photos.length){grid.innerHTML='<div class="empty-gallery"><span>❄</span><p>Your memories will sparkle here.</p><small>Start by adding a few favourite photos.</small></div>';return}
 grid.innerHTML=photos.map((p,i)=>`<article class="photo-entry" draggable="true" data-id="${p.id}"><figure class="photo-card" data-view="${i}" tabindex="0" role="button" aria-label="Open photo ${i+1}"><img src="${p.data}" alt="${escapeHTML(p.caption||"A special memory")}" loading="lazy"><figcaption>${escapeHTML(p.caption||"A little piece of forever")}</figcaption><div class="photo-tools"><button type="button" data-action="up" aria-label="Move photo left">←</button><button type="button" data-action="down" aria-label="Move photo right">→</button><button type="button" data-action="delete" aria-label="Delete photo">×</button></div></figure><input class="photo-caption" data-caption="${p.id}" value="${escapeHTML(p.caption||"")}" placeholder="Add a memory caption…"></article>`).join("");
}
$("#photo-input").addEventListener("change",async e=>{
 const files=[...e.target.files].filter(f=>f.type.startsWith("image/"));
 for(const file of files){if(file.size>12*1024*1024){notify(`${file.name} is over 12 MB — skipped.`);continue}
  const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});
  const p={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),name:file.name,data,caption:"",order:photos.length};photos.push(p);await savePhoto(p)
 }
 renderPhotos();e.target.value="";if(files.length)notify(`${files.length} photo(s) added to your memory wall.`);
});
$("#photo-grid").addEventListener("input",async e=>{if(e.target.matches("[data-caption]")){const p=photos.find(x=>x.id===e.target.dataset.caption);if(p){p.caption=e.target.value;await savePhoto(p);const fig=e.target.previousElementSibling;const cap=$("figcaption",fig);if(cap)cap.textContent=p.caption||"A little piece of forever"}}});
$("#photo-grid").addEventListener("click",async e=>{
 const entry=e.target.closest(".photo-entry");if(!entry)return;const idx=photos.findIndex(p=>p.id===entry.dataset.id);const action=e.target.dataset.action;
 if(action==="delete"){await deletePhoto(photos[idx].id);photos.splice(idx,1);await persistOrder();renderPhotos();notify("Photo removed.");return}
 if(action==="up"||action==="down"){const to=idx+(action==="up"?-1:1);if(to>=0&&to<photos.length){[photos[idx],photos[to]]=[photos[to],photos[idx]];await persistOrder();renderPhotos()}return}
 const fig=e.target.closest("[data-view]");if(fig){currentPhoto=idx;showLightbox()}
});
$("#photo-grid").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-view]")){e.preventDefault();currentPhoto=Number(e.target.dataset.view);showLightbox()}});
let dragged=null;$("#photo-grid").addEventListener("dragstart",e=>{const card=e.target.closest(".photo-entry");if(card){dragged=card.dataset.id;e.dataTransfer.effectAllowed="move"}});$("#photo-grid").addEventListener("dragover",e=>{if(e.target.closest(".photo-entry"))e.preventDefault()});$("#photo-grid").addEventListener("drop",async e=>{e.preventDefault();const target=e.target.closest(".photo-entry");if(!target||!dragged||target.dataset.id===dragged)return;const from=photos.findIndex(p=>p.id===dragged),to=photos.findIndex(p=>p.id===target.dataset.id);const [moved]=photos.splice(from,1);photos.splice(to,0,moved);await persistOrder();renderPhotos();dragged=null});
async function persistOrder(){photos.forEach((p,i)=>p.order=i);for(const p of photos)await savePhoto(p)}
function showLightbox(){const p=photos[currentPhoto];if(!p)return;$("#lightbox-image").src=p.data;$("#lightbox-image").alt=p.caption||"Birthday memory";$("#lightbox-caption").textContent=p.caption||p.name;$("#lightbox").hidden=false;$("#lightbox-close").focus()}
function closeLightbox(){$("#lightbox").hidden=true}
$("#lightbox-close").addEventListener("click",closeLightbox);$("#lightbox").addEventListener("click",e=>{if(e.target===$("#lightbox"))closeLightbox()});
$("#lightbox-prev").addEventListener("click",()=>{currentPhoto=(currentPhoto-1+photos.length)%photos.length;showLightbox()});$("#lightbox-next").addEventListener("click",()=>{currentPhoto=(currentPhoto+1)%photos.length;showLightbox()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeLightbox();if(!$("#lightbox").hidden&&e.key==="ArrowRight")$("#lightbox-next").click();if(!$("#lightbox").hidden&&e.key==="ArrowLeft")$("#lightbox-prev").click()});

$("#edit-toggle").addEventListener("click",()=>{$("#edit-panel").hidden=!$("#edit-panel").hidden});
$("#save-personalization").addEventListener("click",async()=>{
 const name=$("#name-input").value.trim()||"Beautiful Soul",message=$("#message-input").value.trim();
 $("#hero-name").textContent=name;$("#hero-name-inline").textContent=name;$("#main-message").textContent=message;
 await saveSetting("name",name);await saveSetting("message",message);notify("Your personal touches are saved on this device.");
});
$("#open-gift").addEventListener("click",()=>{document.body.classList.add("gift-opened");$("#letter").scrollIntoView({behavior:"smooth"});confetti();notify("A little birthday magic, just for you!")});
$$(".wish-card").forEach(card=>card.addEventListener("click",()=>card.classList.toggle("flipped")));
$("#reveal-surprise").addEventListener("click",()=>{$("#surprise-reveal").hidden=false;$("#surprise-reveal").scrollIntoView({behavior:"smooth",block:"center"});confetti()});
$("#celebrate").addEventListener("click",confetti);
$("#back-top").addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));

$("#audio-input").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(file);$("#birthday-audio").src=audioUrl;$("#birthday-audio").load();$("#audio-status").textContent=`Ready to play: ${file.name}`;notify("Your soundtrack is ready.")});
$("#birthday-audio").addEventListener("play",()=>{$(".vinyl").style.animationPlayState="running"});$("#birthday-audio").addEventListener("pause",()=>{$(".vinyl").style.animationPlayState="paused"});

$("#add-wish").addEventListener("click",async()=>{const name=$("#sender-name").value.trim(),wish=$("#sender-wish").value.trim();if(!wish){notify("Write a little wish first.");return}const item={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name:name||"Someone who cares",wish,created:Date.now()};await request(tx("wishes","readwrite").put(item));$("#sender-name").value="";$("#sender-wish").value="";await renderWishes();notify("Your wish has been added.")});
async function renderWishes(){const wishes=await request(tx("wishes").getAll());wishes.sort((a,b)=>b.created-a.created);$("#guest-wishes").innerHTML=wishes.length?wishes.map(w=>`<article class="guest-note"><strong>${escapeHTML(w.name)}</strong><p>${escapeHTML(w.wish)}</p></article>`).join(""):'<p class="muted tiny-note">Your notes will appear here on this device.</p>'}

$("#export-data").addEventListener("click",async()=>{const wishes=await request(tx("wishes").getAll());const payload={name:await getSetting("name"),message:await getSetting("message"),photos:photos.map(({id,name,caption,data,order})=>({id,name,caption,data,order})),wishes,exportedAt:new Date().toISOString()};const blob=new Blob([JSON.stringify(payload)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="winter-birthday-memories.json";a.click();URL.revokeObjectURL(url);notify("Backup downloaded.")});

function setBirthdayDate(value){if(!value)return;localStorage.setItem("winter-birthday-date",value);updateCountdown()}
function updateCountdown(){const value=$("#birthday-date").value;if(!value){$("#countdown-title").textContent="Today is yours.";$("#countdown-subtitle").textContent="Set a date if you want a live countdown.";return}const target=new Date(value+"T00:00:00");const now=new Date();let diff=target-now;if(diff<0){$("#countdown-title").textContent="Today is yours.";$("#countdown-subtitle").textContent="Make a wish. Then make it happen.";diff=0}else{$("#countdown-title").textContent="The day is getting closer.";$("#countdown-subtitle").textContent="Every second brings a little more celebration."}const d=Math.floor(diff/86400000),h=Math.floor(diff%86400000/3600000),m=Math.floor(diff%3600000/60000),s=Math.floor(diff%60000/1000);$("#days").textContent=String(d).padStart(2,"0");$("#hours").textContent=String(h).padStart(2,"0");$("#minutes").textContent=String(m).padStart(2,"0");$("#seconds").textContent=String(s).padStart(2,"0")}
$("#birthday-date").addEventListener("change",e=>setBirthdayDate(e.target.value));setInterval(updateCountdown,1000);

function confetti(){const canvas=document.createElement("canvas");canvas.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:60";document.body.append(canvas);const c=canvas.getContext("2d");canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;c.scale(devicePixelRatio,devicePixelRatio);const bits=Array.from({length:130},()=>({x:innerWidth/2+(Math.random()-.5)*180,y:innerHeight*.4+(Math.random()-.5)*80,vx:(Math.random()-.5)*8,vy:Math.random()*-9-2,size:Math.random()*5+2,life:100,rot:Math.random()*6}));let frame=0;function draw(){c.clearRect(0,0,innerWidth,innerHeight);bits.forEach(b=>{b.x+=b.vx;b.y+=b.vy;b.vy+=.13;b.life--;b.rot+=.12;c.save();c.translate(b.x,b.y);c.rotate(b.rot);c.fillStyle=["#e8d5ad","#b9d9f4","#f4f7ff","#c3b4df","#e8a9b2"][Math.floor((b.x+b.y+frame)%5)];c.globalAlpha=Math.max(0,b.life/100);c.fillRect(-b.size/2,-b.size/2,b.size,b.size*1.7);c.restore()});if(++frame<110)requestAnimationFrame(draw);else canvas.remove()}draw()}
const canvas=$("#snow-canvas"),ctx=canvas.getContext("2d");let flakes=[],snowOn=true;
function resizeSnow(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);flakes=Array.from({length:Math.min(85,Math.floor(innerWidth/10))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2.2+.5,s:Math.random()*.7+.25,w:Math.random()*1.2-.6}))}
function drawSnow(){ctx.clearRect(0,0,innerWidth,innerHeight);if(snowOn){ctx.fillStyle="rgba(235,244,255,.72)";flakes.forEach(f=>{ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();f.y+=f.s;f.x+=f.w+Math.sin(f.y/50)*.25;if(f.y>innerHeight+5){f.y=-5;f.x=Math.random()*innerWidth}if(f.x>innerWidth)f.x=0;if(f.x<0)f.x=innerWidth})}requestAnimationFrame(drawSnow)}
$("#snow-toggle").addEventListener("click",()=>{snowOn=!snowOn;$("#snow-toggle").setAttribute("aria-pressed",String(snowOn));$("#snow-toggle").style.opacity=snowOn?"1":".45";notify(snowOn?"Snowfall is on.":"Snowfall paused.")});resizeSnow();drawSnow();addEventListener("resize",resizeSnow);

const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target)}}),{threshold:.12});$$(".reveal").forEach(el=>observer.observe(el));
async function init(){try{db=await openDB();await loadPhotos();const name=await getSetting("name"),message=await getSetting("message");if(name){$("#name-input").value=name;$("#hero-name").textContent=name;$("#hero-name-inline").textContent=name}if(message){$("#message-input").value=message;$("#main-message").textContent=message}await renderWishes()}catch(err){console.error(err);notify("Browser storage unavailable. Photos may not stay after refresh.")}const savedDate=localStorage.getItem("winter-birthday-date");if(savedDate)$("#birthday-date").value=savedDate;$("#year").textContent=new Date().getFullYear();updateCountdown()}
init();
