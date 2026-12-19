const modal=document.querySelector("dialog"),demo=modal.querySelector("video");
if(typeof modal.showModal==="function"){
document.querySelectorAll("[data-demo]").forEach(anchor=>anchor.addEventListener("click",event=>{
 if(event.ctrlKey||event.shiftKey||event.altKey||event.metaKey)return;
 event.preventDefault();modal.showModal();demo.currentTime=0;demo.play().catch(()=>{});
}));
modal.querySelector("button").addEventListener("click",()=>modal.close());
modal.addEventListener("click",e=>{if(e.target===modal)modal.close()});
modal.addEventListener("close",()=>demo.pause());
}
const language=document.querySelector("details");
document.addEventListener("click",e=>{if(!language.contains(e.target))language.open=false});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&language.open){language.open=false;language.querySelector("summary").focus()}});
const now=Date.now(),winter=document.querySelector("#winter");
if(now>=Date.parse("2026-12-19T00:00:00Z")&&now<Date.parse("2026-12-28T16:00:00Z"))winter.hidden=false;
