"use strict";
const cuentas=[
 {id:"cent",nombre:"Cent",descripcion:"Ideal para el aprendizaje. Ya sea que estés comenzando o probando nuevas estrategias, la cuenta Cent reduce el riesgo permitiéndote operar con volúmenes más pequeños."},
 {id:"standard",nombre:"Standard",descripcion:"Para traders que prefieren estabilidad sobre complejidad: spreads equilibrados, costos simples y condiciones claras que les permiten enfocarse únicamente en su estrategia."},
 {id:"plus",nombre:"Plus",descripcion:"Para traders que no aceptan límites: más flexibilidad, mayor cobertura de mercado y condiciones de cuenta que amplían tus oportunidades."},
 {id:"pro",nombre:"Pro",descripcion:"Diseñada para traders que buscan comisiones bajas, precios más ajustados y herramientas que les permitan escalar su estilo con confianza."},
 {id:"institucional",nombre:"Institucional",descripcion:"Diseñada para fondos, firmas propietarias y traders de alto volumen. Ofrece profunda liquidez, ejecución limitada y estructuras competitivas para capital serio."},
 {id:"raw",nombre:"Raw",descripcion:"Diseñada para traders que buscan spreads brutos y la conexión más rápida con la liquidez. Ideal para scalpers, traders algorítmicos y quienes persiguen cada pip sin interferencias."}
];
document.getElementById("accounts-grid").innerHTML=cuentas.map(c=>
 `<article class="card" id="${c.id}"><div class="icono">◆</div><h3>Cuenta ${c.nombre}</h3><p>${c.descripcion}</p>
  <a href="#contacto" data-cuenta="${c.nombre}">Solicitar información →</a></article>`).join("");
document.querySelectorAll("[data-cuenta]").forEach(a=>a.addEventListener("click",()=>{
  document.getElementById("cuenta-interes").value=a.dataset.cuenta;
}));

/* Gráfica ilustrativa de velas (valores visuales, sin datos reales) */
const velas=[[42,55,35,62],[55,48,42,60],[48,58,40,65],[58,64,51,72],[64,57,52,69],[57,68,49,75],[68,73,62,81],[73,66,60,78],[66,61,55,71],[61,70,57,77],[70,76,65,83],[76,71,66,81],[71,79,68,86],[79,74,69,84],[74,65,59,79],[65,70,61,76],[70,82,66,88],[82,77,71,86],[77,85,72,92],[85,79,74,89],[79,72,67,83],[72,81,68,87],[81,88,76,94],[88,82,77,92],[82,90,78,97],[90,84,79,94],[84,91,80,98],[91,86,81,96]];
document.getElementById("velas").innerHTML=velas.map(([ap,ci,min,max])=>{
  const verde=ci>=ap;
  return `<div class="vela ${verde?"verde":"roja"}">
    <span class="mecha" style="top:${100-max}%;height:${max-min}%"></span>
    <span class="cuerpo" style="top:${100-Math.max(ap,ci)}%;height:${Math.max(Math.abs(ci-ap),2)}%"></span></div>`;
}).join("");

/* Menú móvil y desplegable de cuentas */
const nav=document.getElementById("nav"),menuBtn=document.getElementById("menu-btn");
menuBtn.addEventListener("click",()=>{
  const abierto=nav.classList.toggle("abierto");
  menuBtn.setAttribute("aria-expanded",abierto);
  menuBtn.textContent=abierto?"✕":"☰";
});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{
  if(window.innerWidth<=860&&a.id!=="enlace-cuentas"){nav.classList.remove("abierto");menuBtn.textContent="☰";}
}));
const desp=document.getElementById("desp-cuentas");
document.getElementById("enlace-cuentas").addEventListener("click",e=>{
  if(window.innerWidth>860){e.preventDefault();desp.classList.toggle("abierto");}
  else{desp.classList.toggle("abierto");}
});
document.addEventListener("click",e=>{if(!desp.contains(e.target))desp.classList.remove("abierto");});

/* Panel de administración */
const panel=document.getElementById("panel");
document.getElementById("enlace-panel").addEventListener("click",e=>{
  e.preventDefault();panel.classList.toggle("visible");
  if(panel.classList.contains("visible"))panel.scrollIntoView({behavior:"smooth"});
});

/* Comentarios y solicitudes guardados en este navegador (demo para aprobación) */
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let comentarios=[],solicitudes=[];
try{comentarios=JSON.parse(localStorage.getItem("invd_comentarios")||"[]");}catch(e){comentarios=[];}
try{solicitudes=JSON.parse(localStorage.getItem("invd_solicitudes")||"[]");}catch(e){solicitudes=[];}
function guardar(){
  try{
    localStorage.setItem("invd_comentarios",JSON.stringify(comentarios));
    localStorage.setItem("invd_solicitudes",JSON.stringify(solicitudes));
  }catch(e){}
  pintar();
}
function pintar(){
  const aprobados=comentarios.filter(c=>c.aprobado);
  document.getElementById("lista-comentarios").innerHTML=aprobados.length
    ?aprobados.map(c=>`<div class="comentario"><b>${esc(c.nombre)}</b> <small>${esc(c.fecha||"")}</small><p>${esc(c.texto)}</p></div>`).join("")
    :`<div class="comentario"><p class="suave">Todavía no hay comentarios publicados. Sé la primera persona en compartir tu experiencia.</p></div>`;
  document.getElementById("panel-comentarios").innerHTML=comentarios.length
    ?comentarios.map((c,i)=>`<div class="comentario"><b>${esc(c.nombre)}</b> <small>${esc(c.fecha||"")}</small>
        <span class="estado">${c.aprobado?"Publicado":"En revisión"}</span><p>${esc(c.texto)}</p>
        ${c.aprobado?"":`<button class="mini aprobar" data-aprobar="${i}">Aprobar y publicar</button>`}
        <button class="mini borrar" data-borrar-comentario="${i}">Borrar</button></div>`).join("")
    :`<p class="suave">Sin comentarios todavía.</p>`;
  document.getElementById("panel-solicitudes").innerHTML=solicitudes.length
    ?solicitudes.map((s,i)=>`<div class="comentario"><b>${esc(s.nombre)}</b> <small>${esc(s.fecha||"")}</small>
        <p>${esc(s.correo)} · ${esc(s.telefono)} · ${esc(s.pais)}${s.cuenta?" · Cuenta "+esc(s.cuenta):""}</p>
        ${s.mensaje?`<p class="suave">${esc(s.mensaje)}</p>`:""}
        <button class="mini borrar" data-borrar-solicitud="${i}">Borrar solicitud</button></div>`).join("")
    :`<p class="suave">Sin solicitudes todavía.</p>`;
  document.querySelectorAll("[data-aprobar]").forEach(b=>b.onclick=()=>{comentarios[+b.dataset.aprobar].aprobado=true;guardar();});
  document.querySelectorAll("[data-borrar-comentario]").forEach(b=>b.onclick=()=>{comentarios.splice(+b.dataset.borrarComentario,1);guardar();});
  document.querySelectorAll("[data-borrar-solicitud]").forEach(b=>b.onclick=()=>{solicitudes.splice(+b.dataset.borrarSolicitud,1);guardar();});
}
document.getElementById("form-comentario").addEventListener("submit",e=>{
  e.preventDefault();
  const d=Object.fromEntries(new FormData(e.target));
  comentarios.unshift({nombre:d.nombre.trim(),texto:d.texto.trim(),aprobado:false,fecha:new Date().toLocaleDateString("es-MX")});
  e.target.reset();guardar();
  document.getElementById("msg-comentario").style.display="block";
});
document.getElementById("form-info").addEventListener("submit",e=>{
  e.preventDefault();
  const d=Object.fromEntries(new FormData(e.target));
  solicitudes.unshift({...d,fecha:new Date().toLocaleDateString("es-MX")});
  e.target.reset();guardar();
  document.getElementById("msg-info").style.display="block";
});
pintar();
