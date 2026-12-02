// ===== Dados salvos no aparelho =====
const KEY="fichaforte.v1";
const FICHA_PADRAO={
  A:{foco:"Superiores",itens:[["supino",3,12,25],["puxador",3,12,35],["elevacao",3,15,4],["rosca",3,12,6],["extensao",3,12,15]]},
  B:{foco:"Inferiores e core",itens:[["leg",4,12,80],["abdutor",3,15,30],["panturrilha",4,15,40],["flexao",3,15,20],["prancha",3,30,0]]}
};
const clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>Math.random().toString(36).slice(2,9);
function novoPerfil(nome){return {id:uid(),nome,descanso:90,som:true,pesos:[],ficha:clone(FICHA_PADRAO),hist:[],sessao:null}}
let DB;
try{DB=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!DB||!DB.perfis||!DB.perfis.length){const p=novoPerfil("Rossana");DB={perfis:[p],atual:p.id}}
function salvar(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){toast("Não consegui salvar no aparelho")}}
const P=()=>DB.perfis.find(p=>p.id===DB.atual)||DB.perfis[0];

const ui={tab:"home",view:"home",treino:Object.keys(P().ficha)[0],detalhe:null,edit:false,picker:false,grafEx:null,q:"",grupo:"Todos",lado:null,confirmar:null};
const $=s=>document.querySelector(s), app=$("#app");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const hojeISO=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const parseISO=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const segunda=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const DIAS=["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"];
const fmtData=s=>{const d=parseISO(s);return d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})};

// ===== Utilidades de treino =====
function chaves(){return Object.keys(P().ficha).sort()}
function proximoTreino(){const ks=chaves(),h=P().hist;if(!h.length)return ks[0];const i=ks.indexOf(h[h.length-1].k);return ks[(i+1)%ks.length]||ks[0]}
function ultimo(exId){const h=P().hist;for(let i=h.length-1;i>=0;i--){const e=h[i].ex.find(x=>x[0]===exId);if(e&&e[1].length)return e[1]}return null}
function cargaMax(sets){return Math.max(...sets.map(s=>+s[0]||0))}
function serieEx(exId){return P().hist.filter(h=>h.ex.some(x=>x[0]===exId&&x[1].length)).map(h=>[h.d,cargaMax(h.ex.find(x=>x[0]===exId)[1])])}
function resumoItem(it){const[id,s,r,c]=it;return id==="prancha"?`${s} × ${r}s`:`${s} × ${r}${+c?` · ${c} kg`:""}`}

// ===== Telas =====
const V={
home(){
  const p=P(),h=new Date().getHours(),saud=h<12?"Bom dia":h<18?"Boa tarde":"Boa noite";
  const k=proximoTreino(),t=p.ficha[k];
  const seg=segunda(new Date()),hoje=(new Date().getDay()+6)%7,sem={};
  p.hist.forEach(x=>{const d=parseISO(x.d);const i=Math.round((d-seg)/864e5);if(i>=0&&i<7)sem[i]=(sem[i]?sem[i]+"+":"")+x.k});
  const mes=new Date().getMonth(),ano=new Date().getFullYear();
  const noMes=p.hist.filter(x=>{const d=parseISO(x.d);return d.getMonth()===mes&&d.getFullYear()===ano}).length;
  let streak=0;{const semanas=new Set(p.hist.map(x=>+segunda(parseISO(x.d))));let w=+seg;if(!semanas.has(w))w-=7*864e5;while(semanas.has(w)){streak++;w-=7*864e5}}
  const comHist=[...new Set(p.hist.flatMap(x=>x.ex.filter(e=>e[1].length&&e[0]!=="prancha").map(e=>e[0])))];
  if(!comHist.includes(ui.grafEx))ui.grafEx=comHist[comHist.length-1]||null;
  return `
  <div class="row between"><div><p class="eyebrow">${saud}</p><h1>${esc(p.nome)}</h1></div><button class="icon-btn" data-tab="perfil" aria-label="Meu perfil"><span style="font-family:var(--display);font-weight:800">${esc(p.nome[0]||"?").toUpperCase()}</span></button></div>
  ${p.sessao?`<section class="hero"><div class="stripes"></div><p class="eyebrow" style="color:#f0b9be">Treino em andamento</p><div class="big">Treino ${p.sessao.k}</div><p style="margin:6px 0 16px;color:#e8d6d7">${p.sessao.sets.flat().filter(s=>s.ok).length} séries feitas até agora</p><button class="btn" data-go="sessao">Continuar</button></section>`:
  t?`<section class="hero"><div class="stripes"></div><p class="eyebrow" style="color:#f0b9be">Próximo treino</p><div class="big">Treino ${k}</div><p style="margin:6px 0 16px;color:#e8d6d7">${esc(t.foco||"")} · ${t.itens.length} exercícios</p><button class="btn" data-start="${k}">Começar</button></section>`:""}
  <section class="card"><h3 style="margin-bottom:12px">Esta semana</h3>
    <div class="week">${DIAS.map((d,i)=>`<div class="${sem[i]?"done":""} ${i===hoje?"today":""}"><span>${sem[i]?sem[i].split("+")[0]:d[0]}</span>${d}<em>${sem[i]?"Treino "+sem[i].replace("+"," e "):""}</em></div>`).join("")}</div>
  </section>
  <div class="stats">
    <div class="stat"><b class="num">${noMes}</b><small>treinos no mês</small></div>
    <div class="stat"><b class="num red">${streak}</b><small>${streak===1?"semana seguida":"semanas seguidas"}</small></div>
    <div class="stat"><b class="num">${p.hist.length}</b><small>treinos no total</small></div>
  </div>
  ${grafico(comHist)}`;
},
ficha(){
  const p=P(),ks=chaves();if(!p.ficha[ui.treino])ui.treino=ks[0];
  const k=ui.treino,t=p.ficha[k];
  if(ui.picker){const usados=new Set(t.itens.map(i=>i[0]));return `
    <div class="row"><button class="icon-btn" data-pick-close aria-label="Voltar">${ICON.back}</button><p class="eyebrow">Adicionar ao Treino ${k}</p></div>
    <h1>Escolha o exercício</h1>
    <div class="list">${Object.entries(EX).filter(([id])=>!usados.has(id)).map(([id,e])=>`<button class="ex-row" data-add="${id}"><span class="thumb">${ICON.plus}</span><span class="txt"><b>${e.nome}</b><small>${e.grupo} · ${e.equip}</small></span></button>`).join("")||'<p class="muted">Todos os exercícios da biblioteca já estão neste treino.</p>'}</div>`}
  return `
  <div><p class="eyebrow">Minha ficha</p><h1>Treino ${k}</h1>${ui.edit?`<input class="field" id="foco" value="${esc(t.foco||"")}" placeholder="Foco do treino (ex.: Superiores)" aria-label="Foco do treino">`:`<p class="muted">${esc(t.foco||"")}</p>`}</div>
  <div class="seg" role="group" aria-label="Escolher treino">${ks.map(x=>`<button data-treino="${x}" aria-pressed="${x===k}">Treino ${x}</button>`).join("")}<button data-novo-treino>${ICON.plus.replace('class="i"','class="i" style="width:16px;height:16px;vertical-align:-3px"')} Novo</button></div>
  ${ui.edit?`<div class="list">${t.itens.map((it,i)=>{const e=EX[it[0]],pr=it[0]==="prancha";return `
    <div class="ex-block"><div class="row between"><h3 style="min-width:0">${e.nome}</h3><div class="row" style="gap:6px"><button class="icon-btn sm" data-mv="${i}:-1" aria-label="Subir">↑</button><button class="icon-btn sm" data-mv="${i}:1" aria-label="Descer">↓</button><button class="icon-btn sm" data-rm="${i}" aria-label="Remover ${e.nome}">${ICON.x}</button></div></div>
      <div class="edit-grid"><label>Séries<input id="e-${i}-1" inputmode="numeric" value="${it[1]}"></label><label>${pr?"Segundos":"Repetições"}<input id="e-${i}-2" inputmode="numeric" value="${it[2]}"></label>${pr?"":`<label>Carga (kg)<input id="e-${i}-3" inputmode="decimal" value="${it[3]}"></label>`}</div></div>`}).join("")}</div>
    <button class="btn ghost block" data-pick>${ICON.plus} Adicionar exercício</button>
    ${ks.length>1?(ui.confirmar==="treino"?`<div class="card row between"><span>Apagar o Treino ${k}?</span><div class="row"><button class="btn ghost" data-cancelar>Não</button><button class="btn" data-del-treino>Apagar</button></div></div>`:`<button class="btn ghost block" data-ask="treino" style="color:var(--red)">Apagar Treino ${k}</button>`):""}
    <button class="btn block" data-edit-ok>Salvar ficha</button>`
  :`<div class="list">${t.itens.map((it,i)=>{const e=EX[it[0]];return `<button class="ex-row" data-ex="${it[0]}"><span class="idx">${i+1}</span><span class="txt"><b>${e.nome}</b><small class="num">${resumoItem(it)}</small></span>${ICON.chev}</button>`}).join("")||'<p class="muted">Nenhum exercício. Toque em Editar para adicionar.</p>'}</div>
    <div class="row"><button class="btn ghost" data-edit style="flex:1">Editar</button><button class="btn" data-start="${k}" style="flex:2" ${t.itens.length?"":"disabled"}>Iniciar Treino ${k}</button></div>`}`;
},
sessao(){
  const p=P(),s=p.sessao;if(!s){ui.view="home";return V.home()}
  const total=s.sets.flat().length,feitas=s.sets.flat().filter(x=>x.ok).length;
  return `
  <div class="row between"><button class="icon-btn" data-tab="home" aria-label="Voltar">${ICON.back}</button><span class="eyebrow num">${feitas}/${total} séries</span></div>
  <div><p class="eyebrow red">Treinando agora</p><h1>Treino ${s.k}</h1></div>
  <div class="progress"><i style="width:${total?feitas/total*100:0}%"></i></div>
  ${s.ex.map((id,i)=>{const e=EX[id],pr=id==="prancha",done=s.sets[i].every(x=>x.ok);return `
  <section class="ex-block ${done?"complete":""}">
    <div class="row between"><div style="min-width:0"><h3>${e.nome}</h3><p class="muted num" style="font-size:.8rem">descanso ${fmt(p.descanso)}</p></div><button class="icon-btn" data-ex="${id}" aria-label="Como fazer ${e.nome}">${ICON.info}</button></div>
    <div class="sets"><span class="h">Série</span><span class="h">${pr?"—":"Carga (kg)"}</span><span class="h">${pr?"Segundos":"Reps"}</span><span></span>
    ${s.sets[i].map((x,j)=>`<span class="n">${j+1}</span><input id="c-${i}-${j}" data-c="${i}-${j}" inputmode="decimal" value="${pr?"":esc(x.c)}" ${pr?"disabled":""} aria-label="Carga série ${j+1}"><input id="r-${i}-${j}" data-r="${i}-${j}" inputmode="numeric" value="${esc(x.r)}" aria-label="Repetições série ${j+1}"><button class="check" data-set="${i}-${j}" aria-pressed="${x.ok}" aria-label="Marcar série ${j+1} feita">${ICON.check}</button>`).join("")}
    </div>
  </section>`}).join("")}
  <button class="btn block" data-finish>Finalizar treino</button>
  ${ui.confirmar==="sessao"?`<div class="card row between"><span>Descartar este treino?</span><div class="row"><button class="btn ghost" data-cancelar>Não</button><button class="btn" data-descartar>Descartar</button></div></div>`:`<button class="btn ghost block" data-ask="sessao">Cancelar treino</button>`}`;
},
exercicios(){
  const q=ui.q.toLowerCase(),g=ui.grupo;
  const grupos=["Todos",...new Set(Object.values(EX).map(e=>e.grupo))];
  const lista=Object.entries(EX).filter(([,e])=>(g==="Todos"||e.grupo===g)&&e.nome.toLowerCase().includes(q));
  return `
  <div><p class="eyebrow">Biblioteca</p><h1>Exercícios</h1></div>
  <label class="search">${ICON.search}<input id="busca" placeholder="Buscar exercício" value="${esc(ui.q)}" aria-label="Buscar exercício"></label>
  <div class="seg" role="group" aria-label="Filtrar por grupo">${grupos.map(x=>`<button data-grupo="${x}" aria-pressed="${x===g}">${x}</button>`).join("")}</div>
  <div class="list">${lista.map(([id,e])=>`<button class="ex-row" data-ex="${id}"><span class="thumb">${ICON.dumb}</span><span class="txt"><b>${e.nome}</b><small>${e.grupo} · ${e.equip}</small></span>${ICON.chev}</button>`).join("")||'<p class="muted">Nenhum exercício encontrado.</p>'}</div>`;
},
detalhe(){
  const id=ui.detalhe,e=EX[id];
  const hs=P().hist.filter(h=>h.ex.some(x=>x[0]===id&&x[1].length)).slice(-5).reverse();
  return `
  <div class="row"><button class="icon-btn" data-back aria-label="Voltar">${ICON.back}</button><p class="eyebrow">${e.grupo} · ${e.equip}</p></div>
  <h1>${e.nome}</h1>
  ${e.img?imgBlock(e):""}
  <section class="card body-map"><div class="row between" style="margin-bottom:10px"><h3>Músculos trabalhados</h3><div class="seg" role="group" aria-label="Vista">${[["f","Frente"],["b","Costas"]].map(([k,n])=>`<button data-lado="${k}" aria-pressed="${(ui.lado||ANCL(e))===k}" style="padding:6px 12px;font-size:.8rem">${n}</button>`).join("")}</div></div>
    ${bodyMap(e)}
    <div class="chips" style="margin-top:12px">${e.pri.map(m=>`<span class="chip pri">${MNOME[m]}</span>`).join("")}${e.sec.map(m=>`<span class="chip sec">${MNOME[m]}</span>`).join("")}</div>
    <p class="muted" style="font-size:.75rem;margin-top:8px">Vermelho forte: principal · Vermelho escuro: auxiliar</p>
  </section>
  <section class="card"><h3 style="margin-bottom:12px">Como executar</h3><ol class="steps">${e.passos.map(x=>`<li>${x}</li>`).join("")}</ol></section>
  <section class="card"><h3 style="margin-bottom:12px">Dicas de postura</h3><ul class="tips">${e.dicas.map(x=>`<li>${ICON.dot}<span>${x}</span></li>`).join("")}</ul></section>
  <section class="card"><h3 style="margin-bottom:12px">Evite</h3><ul class="tips">${e.erros.map(x=>`<li>${ICON.x}<span>${x}</span></li>`).join("")}</ul></section>
  <section class="card"><h3 style="margin-bottom:12px">Seu histórico</h3>${hs.length?`<ul class="histo">${hs.map(h=>{const sets=h.ex.find(x=>x[0]===id)[1];return `<li><b class="num">${fmtData(h.d)}</b><span class="num">${sets.map(s=>id==="prancha"?`${s[1]}s`:`${s[0]||0}kg×${s[1]}`).join(" · ")}</span></li>`}).join("")}</ul>`:'<p class="muted">Quando você fizer este exercício, as cargas aparecem aqui.</p>'}</section>`;
},
perfil(){
  const p=P(),ult=p.pesos[p.pesos.length-1];
  return `
  <div class="row" style="gap:16px"><div class="avatar">${esc(p.nome[0]||"?").toUpperCase()}</div><div style="min-width:0"><p class="eyebrow">Meu perfil</p><h1>${esc(p.nome)}</h1></div></div>
  <section class="card"><h3 style="margin-bottom:10px">Família</h3>
    <div class="chips">${DB.perfis.map(x=>`<button class="chip ${x.id===p.id?"pri":""}" data-perfil="${x.id}">${esc(x.nome)}</button>`).join("")}</div>
    <form class="row" id="fAdd" style="margin-top:12px"><input class="field" id="novoNome" placeholder="Nome do familiar" aria-label="Nome do familiar" style="flex:1;min-width:0"><button class="btn" type="submit" style="padding:10px 14px">Adicionar</button></form>
    <p class="muted" style="font-size:.8rem;margin-top:10px">Toque num nome para trocar de pessoa. Cada uma tem a própria ficha e o próprio histórico.</p>
  </section>
  <section class="card">
    <div class="setting"><div><b>Nome</b></div><input class="field" id="nome" value="${esc(p.nome)}" style="width:150px" aria-label="Seu nome"></div>
    <div class="setting" style="flex-wrap:wrap"><div><b>Descanso entre séries</b><p class="muted" style="font-size:.8rem">Digite o tempo que quiser</p></div><div class="time-in"><input id="dmin" type="number" inputmode="numeric" min="0" max="20" value="${Math.floor(p.descanso/60)}" aria-label="Minutos"><span class="muted">min</span><input id="dsec" type="number" inputmode="numeric" min="0" max="59" value="${p.descanso%60}" aria-label="Segundos"><span class="muted">s</span></div>
      <div class="chips" style="width:100%">${[30,45,60,90,120,180].map(v=>`<button class="chip ${v===p.descanso?"pri":""}" data-preset="${v}">${fmt(v)}</button>`).join("")}</div></div>
    <div class="setting"><div><b>Peso corporal</b><p class="muted" style="font-size:.8rem">${ult?`Último: ${ult[1]} kg em ${fmtData(ult[0])}`:"Registre para acompanhar"}</p></div><form class="row" id="fPeso"><input class="field" id="peso" inputmode="decimal" placeholder="kg" style="width:70px;text-align:right" aria-label="Peso em kg"><button class="btn" type="submit" style="padding:8px 12px;font-size:1rem">Salvar</button></form></div>
    <div class="setting"><div><b>Som e vibração no fim do descanso</b></div><button class="chip ${p.som?"pri":""}" data-som>${p.som?"Ligado":"Desligado"}</button></div>
  </section>
  <section class="card"><h3 style="margin-bottom:6px">Cópia de segurança</h3><p class="muted" style="font-size:.8rem;margin-bottom:12px">Os dados ficam só neste celular. Baixe uma cópia de vez em quando, principalmente antes de trocar de aparelho.</p>
    <div class="row"><button class="btn ghost" data-backup style="flex:1">Baixar cópia</button><label class="btn ghost" style="flex:1">Restaurar<input type="file" id="restaurar" accept="application/json,.json" hidden></label></div></section>
  ${DB.perfis.length>1?(ui.confirmar==="perfil"?`<div class="card row between"><span>Apagar ${esc(p.nome)} e todo o histórico?</span><div class="row"><button class="btn ghost" data-cancelar>Não</button><button class="btn" data-del-perfil>Apagar</button></div></div>`:`<button class="btn ghost block" data-ask="perfil" style="color:var(--red)">Remover ${esc(p.nome)} do app</button>`):""}`;
}
};

function grafico(lista){
  const id=ui.grafEx;
  if(!id)return `<section class="card chart"><h3>Evolução</h3><p class="muted" style="margin-top:6px">Faça seu primeiro treino e a evolução das cargas aparece aqui.</p></section>`;
  const dados=serieEx(id).slice(-10),vals=dados.map(d=>d[1]);
  let min=Math.min(...vals),max=Math.max(...vals);if(min===max){min=Math.max(0,min-5);max=max+5}
  const pad=(max-min)*.15;min=Math.max(0,min-pad);max+=pad;
  const X=i=>dados.length===1?160:20+i*(280/(dados.length-1)),Y=v=>110-(v-min)/(max-min)*90;
  const pts=dados.map((d,i)=>[X(i),Y(d[1])]),path=pts.map((q,i)=>(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)).join(" ");
  const lastP=pts[pts.length-1],ticks=[min,(min+max)/2,max].map(v=>Math.round(v));
  const dif=vals[vals.length-1]-vals[0];
  return `<section class="card chart"><div><h3>Evolução · ${EX[id].nome}</h3><p class="muted" style="font-size:.8rem">Maior carga em cada treino${dados.length>1?` · ${dif>=0?"+":""}${dif} kg desde ${fmtData(dados[0][0])}`:""}</p></div>
    <svg viewBox="0 0 320 140" role="img" aria-label="Evolução da carga">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef2b3c" stop-opacity=".35"/><stop offset="1" stop-color="#ef2b3c" stop-opacity="0"/></linearGradient></defs>
      ${ticks.map(v=>`<line x1="20" x2="300" y1="${Y(v)}" y2="${Y(v)}" stroke="#2b2627"/><text x="304" y="${Y(v)+3}" fill="#9b9192" font-size="9">${v}</text>`).join("")}
      ${dados.length>1?`<path d="${path} L${lastP[0]} 110 L20 110 Z" fill="url(#g)"/><path d="${path}" stroke="#ef2b3c" stroke-width="2.5" fill="none" stroke-linejoin="round"/>`:""}
      <circle cx="${lastP[0]}" cy="${lastP[1]}" r="5" fill="#ef2b3c" stroke="#0b0a0b" stroke-width="2"/>
      <text x="${lastP[0]-6}" y="${lastP[1]-10}" fill="#f4efef" font-size="11" font-weight="700" text-anchor="end">${vals[vals.length-1]} kg</text>
      <text x="20" y="130" fill="#9b9192" font-size="9">${fmtData(dados[0][0])}</text><text x="300" y="130" fill="#9b9192" font-size="9" text-anchor="end">${fmtData(dados[dados.length-1][0])}</text>
    </svg>
    ${lista.length>1?`<div class="seg" style="margin-top:10px">${lista.map(x=>`<button data-graf="${x}" aria-pressed="${x===id}" style="padding:6px 12px;font-size:.8rem">${EX[x].nome}</button>`).join("")}</div>`:""}
  </section>`;
}

// ===== Navegação =====
let pilha=[];
function show(v,push=true){if(push&&ui.view!==v)pilha.push(ui.view);ui.view=v;if(["home","ficha","exercicios","perfil"].includes(v))ui.tab=v;ui.confirmar=null;render();scrollTo(0,0)}
function render(){
  app.innerHTML=`<div class="view">${V[ui.view]()}</div>`;
  document.querySelectorAll("nav.tabs button").forEach(b=>b.dataset.tab===ui.tab?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  ligarCampos();
}
function lerEdicao(){
  const t=P().ficha[ui.treino];if(!t)return;
  const f=$("#foco");if(f)t.foco=f.value.trim();
  t.itens.forEach((it,i)=>{[1,2,3].forEach(n=>{const el=$(`#e-${i}-${n}`);if(el){const v=parseFloat(el.value.replace(",","."));if(!isNaN(v)&&v>=0)it[n]=n<3?Math.max(1,Math.round(v)):v}})});
}
function ligarCampos(){
  const p=P();
  const dm=$("#dmin"),ds=$("#dsec");if(dm){const up=()=>{const v=(parseInt(dm.value)||0)*60+(parseInt(ds.value)||0);if(v>0){p.descanso=v;salvar();document.querySelectorAll("[data-preset]").forEach(c=>c.classList.toggle("pri",+c.dataset.preset===v))}};dm.oninput=up;ds.oninput=up}
  const bu=$("#busca");if(bu){bu.oninput=()=>{ui.q=bu.value;const pos=bu.selectionStart;render();const n=$("#busca");n.focus();n.setSelectionRange(pos,pos)}}
  const nm=$("#nome");if(nm)nm.onchange=()=>{const v=nm.value.trim();if(v){p.nome=v;salvar();render()}};
  const fa=$("#fAdd");if(fa)fa.onsubmit=ev=>{ev.preventDefault();const v=$("#novoNome").value.trim();if(!v)return;const n=novoPerfil(v);n.descanso=p.descanso;DB.perfis.push(n);DB.atual=n.id;salvar();toast(`${v} adicionado. Agora o app está no perfil de ${v}.`);render()};
  const fp=$("#fPeso");if(fp)fp.onsubmit=ev=>{ev.preventDefault();const v=parseFloat($("#peso").value.replace(",","."));if(!(v>0))return;const d=hojeISO();p.pesos=p.pesos.filter(x=>x[0]!==d);p.pesos.push([d,v]);salvar();toast(`Peso salvo: ${v} kg`);render()};
  const rs=$("#restaurar");if(rs)rs.onchange=()=>{const f=rs.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d.perfis)throw 0;DB=d;salvar();toast("Cópia restaurada");show("home",false)}catch(e){toast("Esse arquivo não é uma cópia do Ficha Forte")}};r.readAsText(f)};
  if(ui.view==="sessao"&&p.sessao){document.querySelectorAll("[data-c],[data-r]").forEach(el=>{el.oninput=()=>{const[k,ij]=el.dataset.c?["c",el.dataset.c]:["r",el.dataset.r];const[i,j]=ij.split("-").map(Number);p.sessao.sets[i][j][k]=el.value;salvar()}})}
}
function iniciar(k){
  const p=P(),t=p.ficha[k];
  p.sessao={k,ex:t.itens.map(it=>it[0]),sets:t.itens.map(it=>{const u=ultimo(it[0]);return Array.from({length:it[1]},(_,j)=>{const s=u&&(u[j]||u[u.length-1]);return {c:it[0]==="prancha"?"":String(s?s[0]:it[3]),r:String(s?s[1]:it[2]),ok:false}})})};
  salvar();ui.tab="ficha";show("sessao");pedirTelaLigada();
}
function finalizar(){
  const p=P(),s=p.sessao,ex=s.ex.map((id,i)=>[id,s.sets[i].filter(x=>x.ok).map(x=>[parseFloat(String(x.c).replace(",","."))||0,parseInt(x.r)||0])]);
  const n=ex.reduce((t,e)=>t+e[1].length,0);
  if(!n){toast("Marque pelo menos uma série feita antes de finalizar");return}
  p.hist.push({d:hojeISO(),k:s.k,ex});
  const t=p.ficha[s.k];if(t)t.itens.forEach(it=>{const e=ex.find(x=>x[0]===it[0]);if(e&&e[1].length&&it[0]!=="prancha")it[3]=cargaMax(e[1])});
  p.sessao=null;salvar();soltarTela();stopTimer();toast(`Treino ${s.k} salvo: ${n} séries`);pilha=[];show("home",false);
}

document.addEventListener("click",ev=>{
  const b=ev.target.closest("button");if(!b)return;const d=b.dataset,p=P();
  if(d.tab){pilha=[];if(ui.edit){lerEdicao();salvar();ui.edit=false}ui.picker=false;show(d.tab,false)}
  else if(d.go){show(d.go)}
  else if(d.treino){if(ui.edit){lerEdicao();salvar()}ui.treino=d.treino;ui.confirmar=null;render()}
  else if(d.grupo){ui.grupo=d.grupo;render()}
  else if(d.graf){ui.grafEx=d.graf;render()}
  else if(d.ex){ui.detalhe=d.ex;ui.lado=null;show("detalhe")}
  else if(d.lado){ui.lado=d.lado;render()}
  else if(d.back!==undefined){show(pilha.pop()||ui.tab,false)}
  else if(d.start){if(p.sessao&&!confirmTrocar())return;iniciar(d.start)}
  else if(d.set){const[i,j]=d.set.split("-").map(Number),s=p.sessao.sets[i];s[j].ok=!s[j].ok;salvar();render();if(s[j].ok){const prox=s.findIndex(x=>!x.ok);startTimer(p.descanso,prox>=0?`Próxima: série ${prox+1}`:"Próximo exercício")}}
  else if(d.finish!==undefined){finalizar()}
  else if(d.descartar!==undefined){p.sessao=null;salvar();soltarTela();stopTimer();toast("Treino descartado");pilha=[];show("home",false)}
  else if(d.ask){ui.confirmar=d.ask;render()}
  else if(d.cancelar!==undefined){ui.confirmar=null;render()}
  else if(d.preset){p.descanso=+d.preset;salvar();render();toast(`Descanso: ${fmt(p.descanso)}`)}
  else if(d.som!==undefined){p.som=!p.som;salvar();render()}
  else if(d.perfil){DB.atual=d.perfil;salvar();ui.treino=chaves()[0];toast(`Perfil de ${P().nome}`);render()}
  else if(d.delPerfil!==undefined){DB.perfis=DB.perfis.filter(x=>x.id!==p.id);DB.atual=DB.perfis[0].id;salvar();toast("Perfil removido");show("perfil",false)}
  else if(d.edit!==undefined){ui.edit=true;render()}
  else if(d.editOk!==undefined){lerEdicao();ui.edit=false;salvar();toast("Ficha salva");render()}
  else if(d.mv){lerEdicao();const[i,dir]=d.mv.split(":").map(Number),it=p.ficha[ui.treino].itens,j=i+dir;if(j>=0&&j<it.length){[it[i],it[j]]=[it[j],it[i]];salvar();render()}}
  else if(d.rm){lerEdicao();p.ficha[ui.treino].itens.splice(+d.rm,1);salvar();render()}
  else if(d.pick!==undefined){lerEdicao();ui.picker=true;render();scrollTo(0,0)}
  else if(d.pickClose!==undefined){ui.picker=false;render()}
  else if(d.add){const pr=d.add==="prancha";p.ficha[ui.treino].itens.push([d.add,3,pr?30:12,0]);ui.picker=false;salvar();toast(`${EX[d.add].nome} adicionado`);render()}
  else if(d.novoTreino!==undefined){if(ui.edit)lerEdicao();const ks=chaves();let c="ABCDEFGHIJ".split("").find(x=>!ks.includes(x));if(!c)return toast("Limite de treinos atingido");p.ficha[c]={foco:"",itens:[]};ui.treino=c;ui.edit=true;salvar();render()}
  else if(d.delTreino!==undefined){delete p.ficha[ui.treino];ui.treino=chaves()[0];ui.edit=false;ui.confirmar=null;salvar();toast("Treino apagado");render()}
  else if(d.backup!==undefined){const blob=new Blob([JSON.stringify(DB)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`ficha-forte-${hojeISO()}.json`;document.body.appendChild(a);a.click();a.remove();toast("Cópia baixada")}
});
function confirmTrocar(){toast("Você tem um treino em andamento. Finalize ou cancele antes de começar outro.");show("sessao");return false}

// ===== Cronômetro de descanso (baseado no relógio, continua certo com a tela apagada) =====
let T={fim:0,total:0,iv:null};
function startTimer(sec,next){T.total=sec;T.fim=Date.now()+sec*1000;$("#tNext").textContent=next;$("#sheet").classList.add("on");$("#scrim").classList.add("on");tick();clearInterval(T.iv);T.iv=setInterval(tick,250)}
function restante(){return Math.max(0,Math.ceil((T.fim-Date.now())/1000))}
function tick(){const r=restante();$("#tTime").textContent=fmt(r);$("#ringArc").style.strokeDashoffset=(276.46*(1-r/T.total)).toFixed(1);if(r<=0&&T.iv){alarme();stopTimer()}}
function stopTimer(){clearInterval(T.iv);T.iv=null;$("#sheet").classList.remove("on");$("#scrim").classList.remove("on")}
let audio;
function alarme(){if(P().som){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();[0,.25,.5].forEach(t=>{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.25,audio.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+t+.2);o.start(audio.currentTime+t);o.stop(audio.currentTime+t+.2)})}catch(e){}try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}}toast("Descanso acabou. Bora!")}
$("#tMinus").onclick=()=>{T.fim=Math.max(Date.now()+1000,T.fim-15000);tick()};
$("#tPlus").onclick=()=>{T.fim+=15000;T.total=Math.max(T.total,restante());tick()};
$("#tSkip").onclick=stopTimer;$("#scrim").onclick=stopTimer;
document.addEventListener("click",()=>{try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume&&audio.resume()}catch(e){}},{once:true});

// Mantém a tela ligada durante o treino, quando o celular permite
let wake=null;
async function pedirTelaLigada(){try{if("wakeLock" in navigator&&!wake){wake=await navigator.wakeLock.request("screen");wake.addEventListener("release",()=>{wake=null})}}catch(e){}}
function soltarTela(){try{wake&&wake.release();wake=null}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){if(P().sessao)pedirTelaLigada();if(T.iv)tick()}});

if(P().sessao){ui.view="sessao";ui.tab="ficha"}
render();
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
