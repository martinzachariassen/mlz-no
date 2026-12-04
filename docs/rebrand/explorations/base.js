(()=>{const r=document.documentElement,s=localStorage.theme||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light");r.dataset.theme=s;
addEventListener("DOMContentLoaded",()=>{document.querySelector(".tt")?.addEventListener("click",()=>{const n=r.dataset.theme==="dark"?"light":"dark";r.dataset.theme=n;localStorage.theme=n});
const io=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting&&(x.target.classList.add("in"),io.unobserve(x.target))),{threshold:.12});document.querySelectorAll(".reveal").forEach(el=>io.observe(el))})})();
