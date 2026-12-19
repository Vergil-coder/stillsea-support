const modal=document.querySelector("dialog"),demo=modal.querySelector("video");
const initialTitle=modal.getAttribute("aria-label"),initialAlt=demo.getAttribute("aria-label");
if(typeof modal.showModal==="function"){
document.querySelectorAll("[data-demo]").forEach(anchor=>anchor.addEventListener("click",event=>{
 if(event.ctrlKey||event.shiftKey||event.altKey||event.metaKey)return;
 event.preventDefault();if(demo.src!==anchor.href){demo.removeAttribute("poster");demo.src=anchor.href;demo.load()} modal.setAttribute("aria-label",anchor.dataset.title||initialTitle);demo.setAttribute("aria-label",anchor.dataset.alt||initialAlt);modal.showModal();demo.currentTime=0;demo.play().catch(()=>{});
}));
modal.querySelector("button").addEventListener("click",()=>modal.close());
modal.addEventListener("click",e=>{if(e.target===modal)modal.close()});
modal.addEventListener("close",()=>{demo.pause();demo.currentTime=0});
}
const language=document.querySelector("details");
document.addEventListener("click",e=>{if(!language.contains(e.target))language.open=false});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&language.open){language.open=false;language.querySelector("summary").focus()}});
let nextGiftCheck;
function showGifts(){
 const now=Date.now(),season=Date.parse("2026-12-19T00:00:00Z"),fishEnd=Date.parse("2026-12-28T16:00:00Z"),sceneEnd=Date.parse("2027-01-31T16:00:00Z");
 document.querySelector("#welcome").hidden=now<season||now>=Date.parse("2026-12-23T16:00:00Z");
 document.querySelector("#winter").hidden=now<season||now>=fishEnd;
 document.querySelector("#snow").hidden=now<fishEnd||now>=sceneEnd;
 clearTimeout(nextGiftCheck);
 const next=[season,Date.parse("2026-12-23T16:00:00Z"),fishEnd,sceneEnd].find(t=>t>now);
 if(next)nextGiftCheck=setTimeout(showGifts,Math.min(next-now+1000,2000000000));
}
showGifts();
window.addEventListener("pageshow",showGifts);
document.addEventListener("visibilitychange",showGifts);
