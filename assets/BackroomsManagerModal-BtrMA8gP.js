import{j as a,r as De}from"./vendor-react-Dbtp9m1z.js";import{iZ as Or,i_ as Hc,i$ as jc,fL as Vc,j0 as Wc,gH as yl,j1 as Xc,j2 as qc,j3 as $c,j4 as Yc,j5 as Kc,aS as vn,ax as Tl,j6 as Zc,j7 as co,j8 as Jc,aM as Qc,j9 as ed,ja as td,aO as nd,aK as an,jb as id,cw as uo,gi as ni,jc as rr,aH as Ps,jd as sd,je as rd,jf as ad,jg as ar,iw as Al,jh as Ii,g6 as od,g7 as ho,ji as wl,jj as ji,iy as ld,g8 as cd,jk as dd,jl as ud,jm as hd,ga as Rl,av as fd,jn as fo,iz as pd,iA as po,iB as md,jo as xd,jp as gd,jq as _d,jr as vd,js as bd,jt as Md,ju as Sd,jv as Ed,g9 as yd,jw as Td,q as Ad,jx as wd,as as mo,aD as xo,jy as Rd,jz as go,al as Nd,ay as Cd,ap as Ld,aN as ts,jA as Pd,jB as Dd,aI as Id,jC as Ud,jD as Fd,jE as Od}from"./game-engine-Dh620OfZ.js";import{L as dn,u as Bd,bc as Nl,a9 as Br,bj as zr,s as Cl,aH as vi,bs as zd,aU as Gd,A as Ll,a7 as kd,z as js,aE as Kn,aF as _o,aK as Pl,ae as Dl,ax as Hd,ak as jd,g as Sn,bt as Vd,ba as Wd,ah as Xd,O as Vs,ar as Il,bu as qd,N as $d,bv as Yd,Z as On,ad as Kd,bw as Zd,bx as Jd,ab as Qd,by as eu,a4 as tu,bz as nu,aw as iu,m as su,I as Ul,al as Fl,am as Ol,d as ru,aG as Si,aC as Bl,a8 as Ds,bA as au,C as ou,bi as lu,D as Gr,bB as kr,T as cu,aQ as du,F as uu,bb as hu,S as fu,aV as pu,a as Is,V as zl,r as mu,aN as xu,bC as gu,f as _u,bD as vu,bE as bu,as as Mu,J as Su,aS as Eu,aT as yu,bF as Tu,X as vo,aP as Au,b6 as wu}from"./vendor-icons-BVAVDxmy.js";import{D as Ru}from"./FrontierPanels-BWmgbZSw.js";import{_ as ns,L as Nu,$ as Cu}from"./index-BPdPbcnI.js";const Gl="focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300",kl=()=>a.jsx("span",{className:"w-2 h-2 rounded-full bg-red-500",role:"img","aria-label":"Precisa de atenção"}),Lu=({section:i,status:e,onSelect:t})=>{const n=Or(i),s=Hc.filter(r=>r.sections.some(o=>!e[o].hidden));return a.jsx("nav",{"aria-label":"Áreas do Terminal M.E.G.",className:"flex flex-wrap gap-1.5",children:s.map((r,o)=>{const l=r.id===n.id;return a.jsxs("button",{type:"button","data-testid":`meg-tab-${r.id}`,"aria-current":l?"page":void 0,onClick:()=>{l||t(jc(r,e))},className:`px-3 py-1.5 rounded border text-xs font-bold flex items-center gap-1.5 transition-colors ${Gl} ${l?"bg-amber-600 text-stone-950 border-amber-500":"bg-stone-900 text-stone-200 border-stone-700 hover:border-stone-500"}`,children:[o+1,". ",r.label,!l&&r.sections.some(c=>e[c].alert)&&a.jsx(kl,{})]},r.id)})})},Pu=({section:i,status:e,onSelect:t})=>{const n=Or(i).sections.filter(s=>!e[s].hidden);return n.length<2?null:a.jsx("div",{role:"group","aria-label":Or(i).label,className:"flex flex-wrap gap-x-4 gap-y-1 px-3 md:px-4 bg-stone-900 border-b border-stone-700 shrink-0",children:n.map(s=>{const{label:r,locked:o,alert:l}=e[s],c=s===i;return a.jsxs("button",{type:"button","data-testid":`meg-section-${s}`,"aria-pressed":c,disabled:!!o,onClick:()=>t(s),className:`py-2 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors disabled:cursor-not-allowed disabled:text-stone-500 ${Gl} ${c?"border-amber-600 text-stone-100":"border-transparent text-stone-400 enabled:hover:text-stone-100"}`,children:[o&&a.jsx(dn,{size:12,"aria-hidden":!0}),r,o?` (${o})`:"",l&&a.jsx(kl,{})]},s)})})},Du=({site:i,heroes:e=[],partyPower:t=1e3})=>{const{inventory:n,toggleScpChamber:s,assignHeroToScp:r,executeScp914:o,respondToBreach:l,unlockScpSite:c}=i,d=i.scpFoundation||Vc,f=Wc(d.anomalies),[m,h]=De.useState("iron_ingot"),[x,_]=De.useState("Fine"),[y,g]=De.useState(null),[p,T]=De.useState(null),L=d.unlocked;return De.useEffect(()=>{L||c?.()},[L,c]),a.jsxs("div",{className:"space-y-6",children:[a.jsxs("div",{className:"bg-stone-900 p-4 rounded border border-red-800 flex flex-col md:flex-row md:items-center justify-between gap-4",children:[a.jsxs("div",{className:"flex items-center gap-3",children:[a.jsx("div",{className:"w-12 h-12 rounded bg-red-950 border border-red-800 flex items-center justify-center text-2xl",children:a.jsx(Bd,{size:20,"aria-hidden":!0})}),a.jsxs("div",{children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("h3",{className:"text-lg font-bold text-red-400 tabular-nums",children:"SÍTIO-19 • INSTALAÇÃO SUBTERRÂNEA SCP"}),a.jsx("span",{className:"text-[10px] bg-red-950 text-red-200 border border-red-800 px-2 py-0.5 rounded tabular-nums font-bold",children:"NÍVEL -4 FACTORIO"})]}),a.jsx("p",{className:"text-xs text-stone-400 tabular-nums",children:"Contenção de Anomalias • Estação de Transmutação SCP-914 • Comandantes MTF"})]})]}),a.jsxs("div",{className:"flex items-center gap-2 flex-wrap",children:[a.jsxs("div",{className:"px-3 py-1.5 border-red-800 text-center",children:[a.jsx("div",{className:"text-[10px] text-stone-400 tabular-nums",children:"Câmaras Ativas"}),a.jsxs("div",{className:"text-sm font-bold tabular-nums text-red-400",children:[d.anomalies.filter(b=>b.active).length," / ",d.anomalies.length]})]}),a.jsxs("div",{className:"px-3 py-1.5 border-red-800 text-center",children:[a.jsx("div",{className:"text-[10px] text-stone-400 tabular-nums",children:"Dreno da Rede"}),a.jsxs("div",{className:"text-sm font-bold tabular-nums text-stone-200",children:[d.anomalies.filter(b=>b.active).reduce((b,R)=>b+R.powerRequired,0)," MW"]})]}),a.jsxs("div",{className:"px-3 py-1.5 border-red-800 text-center",children:[a.jsx("div",{className:"text-[10px] text-stone-400 tabular-nums",children:"Status de Alerta"}),a.jsx("div",{className:`text-sm font-bold tabular-nums ${d.activeBreach?"text-red-400 animate-pulse":"text-emerald-400"}`,children:d.activeBreach?"BRECHA ATIVA":"CONTIDO"})]})]})]}),a.jsxs("div",{className:"bg-stone-900 border border-stone-700 p-3 rounded flex items-center justify-between gap-2 text-xs tabular-nums text-stone-300 flex-wrap",children:[a.jsxs("span",{className:"font-bold text-stone-400 flex items-center gap-1.5",children:[a.jsx(Nl,{size:14,className:"text-red-400"})," Bônus Globais do Sítio:"]}),a.jsxs("div",{className:"flex gap-4 flex-wrap",children:[a.jsxs("span",{className:f.attackSpeedBonus>0?"text-emerald-400":"text-stone-400",children:["+",(f.attackSpeedBonus*100).toFixed(0),"% Velocidade (SCP-999)"]}),a.jsxs("span",{className:f.defenseBonus>0?"text-stone-200":"text-stone-400",children:["+",(f.defenseBonus*100).toFixed(0),"% Defesa (SCP-173)"]}),a.jsxs("span",{className:f.lifestealBonus>0?"text-stone-200":"text-stone-400",children:["+",(f.lifestealBonus*100).toFixed(0),"% Roubo de Vida (SCP-049)"]}),a.jsxs("span",{className:f.siegeDamageBonus>0?"text-red-400":"text-stone-400",children:["+",(f.siegeDamageBonus*100).toFixed(0),"% Cerco (SCP-682)"]})]})]}),d.activeBreach&&a.jsxs("div",{className:"bg-red-950 border-2 border-red-500 p-4 rounded space-y-3",children:[a.jsxs("div",{className:"flex justify-between items-center",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx(Br,{size:24,className:"text-red-400"}),a.jsxs("div",{children:[a.jsx("h4",{className:"text-sm font-bold text-stone-100 tabular-nums",children:"ALARME CÓDIGO VERMELHO: BRECHA DE CONTENÇÃO ATIVA!"}),a.jsx("p",{className:"text-xs text-red-400 tabular-nums",children:d.activeBreach.penaltyDescription})]})]}),a.jsxs("div",{className:"bg-stone-950 px-3 py-1.5 rounded border border-red-500 tabular-nums text-center",children:[a.jsx("div",{className:"text-[10px] text-stone-400",children:"Tempo Restante"}),a.jsxs("div",{className:"text-lg font-bold text-red-400",children:[Math.ceil(d.activeBreach.timer),"s"]})]})]}),a.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-2 pt-2",children:[a.jsxs("button",{"data-testid":"breach-blast-doors-btn",onClick:()=>{const b=l?.(d.activeBreach.anomalyId,"blast_doors",t);b&&T(b.message)},className:"bg-stone-900 hover:bg-stone-800 border border-red-800 p-2.5 rounded flex flex-col items-center text-center transition-colors group",children:[a.jsx("span",{className:"text-sm",children:"Comportas Pneumáticas"}),a.jsx("span",{className:"text-[10px] text-stone-400 tabular-nums mt-0.5",children:"Custo: 15 Placas de Aço"})]}),a.jsxs("button",{"data-testid":"breach-mtf-strike-btn",onClick:()=>{const b=l?.(d.activeBreach.anomalyId,"mtf_strike",t);b&&T(b.message)},className:"bg-stone-900 hover:bg-stone-800 border border-red-800 p-2.5 rounded flex flex-col items-center text-center transition-colors group",children:[a.jsx("span",{className:"text-sm",children:"Força-Tarefa MTF"}),a.jsxs("span",{className:"text-[10px] text-stone-400 tabular-nums mt-0.5",children:["Requer: Poder ",t,"/800"]})]}),a.jsxs("button",{"data-testid":"breach-sedative-btn",onClick:()=>{const b=l?.(d.activeBreach.anomalyId,"sedative",t);b&&T(b.message)},className:"bg-stone-900 hover:bg-stone-800 border border-red-800 p-2.5 rounded flex flex-col items-center text-center transition-colors group",children:[a.jsx("span",{className:"text-sm",children:"Sedativo Químico"}),a.jsx("span",{className:"text-[10px] text-stone-400 tabular-nums mt-0.5",children:"Custo: 2 Sedativos (Alquimia) ou 5 Ácido Sulfúrico"})]})]}),p&&a.jsx("div",{className:"text-xs tabular-nums text-center p-2 rounded bg-stone-950 border border-red-800 text-stone-100",children:p})]}),a.jsxs("div",{className:"space-y-3",children:[a.jsxs("div",{className:"flex items-center justify-between",children:[a.jsxs("h4",{className:"text-xs font-bold text-stone-400 tabular-nums flex items-center gap-1.5",children:[a.jsx(zr,{size:14,className:"text-red-400"})," Câmaras de Contenção de Anomalias:"]}),a.jsx("span",{className:"text-[10px] tabular-nums text-stone-400",children:"Mantenha a rede elétrica estável para evitar perdas de contenção."})]}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3",children:d.anomalies.map(b=>{const R=b.classification==="Safe"?"bg-stone-900 text-emerald-400 border-stone-700":b.classification==="Euclid"?"bg-stone-900 text-stone-200 border-stone-700":"bg-red-950 text-red-400 border-red-800",E=(b.stability>60||b.stability>30,"");return a.jsxs("div",{className:`bg-stone-900 border rounded p-3.5 flex flex-col justify-between transition-colors ${b.breached?"border-red-500 ring-2 ring-red-800":b.active?"border-stone-700":"border-stone-700 opacity-65"}`,children:[a.jsxs("div",{className:"space-y-2",children:[a.jsxs("div",{className:"flex items-center justify-between",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-xl",children:b.icon}),a.jsx("div",{children:a.jsxs("div",{className:"text-xs font-bold tabular-nums text-stone-100 flex items-center gap-1.5",children:[a.jsx("span",{children:b.itemNumber}),a.jsx("span",{className:"text-[10px] text-stone-400 truncate max-w-[120px] font-normal",children:b.name})]})})]}),a.jsx("span",{className:`text-[10px] font-bold px-2 py-0.5 rounded border ${R}`,children:b.classification})]}),a.jsx("p",{className:"text-[10px] text-stone-400 leading-tight",children:b.description}),a.jsxs("div",{className:"space-y-1 pt-1",children:[a.jsxs("div",{className:"flex justify-between text-[10px] tabular-nums",children:[a.jsx("span",{className:"text-stone-400",children:"Estabilidade da Câmara:"}),a.jsxs("span",{className:b.stability<30?"text-red-400 font-bold":"text-stone-300",children:[b.stability.toFixed(0),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-950 rounded h-1.5 overflow-hidden border border-stone-700",children:a.jsx("div",{className:`h-full bg-amber-600 ${E} transition-all duration-300`,style:{width:`${Math.max(0,Math.min(100,b.stability))}%`}})})]}),a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 space-y-1 text-[10px] tabular-nums",children:[a.jsxs("div",{className:"flex justify-between text-stone-400",children:[a.jsx("span",{children:"Consumo de Energia:"}),a.jsxs("span",{className:"text-stone-200 font-bold",children:[b.powerRequired," MW"]})]}),a.jsxs("div",{className:"flex justify-between text-stone-400",children:[a.jsx("span",{children:"Subproduto:"}),a.jsxs("span",{className:"text-emerald-400 font-bold",children:[b.outputItemIcon," ",b.outputItemName," (+",b.outputRate,")"]})]}),a.jsxs("div",{className:"flex justify-between text-stone-400 pt-0.5 border-t border-stone-700",children:[a.jsx("span",{children:"No Estoque:"}),a.jsx("span",{className:"text-stone-100 font-bold",children:n[b.outputItemId]||0})]})]}),a.jsxs("div",{className:"pt-1",children:[a.jsx("label",{className:"text-[10px] text-stone-400 tabular-nums block mb-1",children:"Oficial MTF Designado:"}),a.jsxs("select",{value:b.assignedHeroId||"",onChange:u=>r?.(b.id,u.target.value||null),className:"w-full bg-stone-950 border border-stone-700 text-stone-200 text-xs rounded p-1.5 tabular-nums focus:outline-none focus:border-red-500",children:[a.jsx("option",{value:"",children:"Nenhum Oficial Designado"}),e.map(u=>a.jsxs("option",{value:u.id,children:[u.name," (",u.class||"Herói",")"]},u.id))]})]})]}),a.jsx("button",{onClick:()=>s?.(b.id),className:`mt-3 w-full py-1.5 rounded tabular-nums text-xs font-bold transition-colors ${b.active?"bg-red-950 hover:bg-red-950 border border-red-800 text-red-200":"bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-300"}`,children:b.active?"DESLIGAR CÂMARA":"ATIVAR CONTENÇÃO"})]},b.id)})})]}),a.jsxs("div",{className:"bg-stone-900 border-2 border-stone-700 p-4 rounded space-y-4",children:[a.jsxs("div",{className:"flex items-center justify-between border-b border-stone-700 pb-3",children:[a.jsxs("div",{className:"flex items-center gap-3",children:[a.jsx("div",{className:"w-10 h-10 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-xl",children:a.jsx(Cl,{size:20,"aria-hidden":!0})}),a.jsxs("div",{children:[a.jsx("h4",{className:"text-sm font-bold text-stone-200 tabular-nums",children:'SCP-914 • "O MECANISMO DE TRANSMUTAÇÃO"'}),a.jsx("p",{className:"text-xs text-stone-400 tabular-nums",children:"Insira um item industrial no compartimento de entrada e regule o mostrador mecânico."})]})]}),a.jsx("span",{className:"text-xs tabular-nums text-stone-200 bg-stone-900 px-3 py-1 rounded border border-stone-700",children:"CLASSIFICAÇÃO: SAFE"})]}),a.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[a.jsxs("div",{className:"space-y-3",children:[a.jsxs("div",{children:[a.jsx("label",{className:"text-xs tabular-nums text-stone-300 block mb-1 font-bold",children:"1. Compartimento de Entrada (Item a Inserir):"}),a.jsxs("select",{"data-testid":"scp914-item-select",value:m,onChange:b=>h(b.target.value),className:"w-full bg-stone-950 border border-stone-700 text-stone-200 text-xs rounded p-2 tabular-nums focus:outline-none focus:border-amber-600",children:[Object.keys(n).filter(b=>(n[b]||0)>0&&b!=="gold").map(b=>a.jsxs("option",{value:b,children:[b," (Disponível: ",n[b],")"]},b)),Object.keys(n).filter(b=>(n[b]||0)>0&&b!=="gold").length===0&&a.jsx("option",{value:"",children:"Nenhum item industrial no estoque"})]})]}),a.jsxs("div",{children:[a.jsx("label",{className:"text-xs tabular-nums text-stone-300 block mb-1 font-bold",children:"2. Regulagem da Chave (Mostrador dos 5 Modos):"}),a.jsx("div",{className:"grid grid-cols-5 gap-1.5",children:["Rough","Coarse","1:1","Fine","Very Fine"].map(b=>a.jsx("button",{"data-testid":`scp914-mode-${b.toLowerCase().replace(" ","-")}`,onClick:()=>_(b),className:`py-2 px-1 rounded text-xs tabular-nums font-bold transition-colors border text-center ${x===b?"bg-amber-600 text-stone-950 border-amber-500 scale-105":"bg-stone-950 text-stone-400 border-stone-700 hover:text-stone-100 hover:bg-stone-800"}`,children:b},b))})]}),a.jsxs("button",{"data-testid":"scp914-transmute-btn",onClick:()=>{if(!m)return;const b=o?.(m,x);b&&g(b.message)},disabled:!m||(n[m]||0)<1,className:"w-full bg-amber-600 hover:bg-amber-500 text-stone-950 tabular-nums font-bold py-2.5 rounded text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2",children:[a.jsx(vi,{size:16})," GIRAR A CHAVE DO SCP-914"]})]}),a.jsxs("div",{className:"bg-stone-950 p-3 rounded border border-stone-700 flex flex-col justify-between space-y-2 tabular-nums",children:[a.jsx("div",{className:"text-xs font-bold text-stone-400",children:"Resultado da Câmara de Saída:"}),a.jsx("div",{className:"flex-1 flex items-center justify-center p-3 text-center",children:y?a.jsx("div",{className:"text-xs text-stone-200",children:y}):a.jsx("div",{className:"text-xs text-stone-400",children:"Aguardando acionamento da engrenagem central..."})}),a.jsxs("div",{className:"pt-2 border-t border-stone-700",children:[a.jsx("div",{className:"text-[10px] text-stone-400 mb-1",children:"Últimos Registros:"}),a.jsxs("div",{className:"space-y-1 max-h-20 overflow-y-auto",children:[(d.transmuterHistory||[]).slice(0,3).map((b,R)=>a.jsxs("div",{className:"text-[10px] text-stone-400 flex justify-between",children:[a.jsxs("span",{children:[b.inputItem," ",b.outputItem]}),a.jsxs("span",{className:"text-stone-200 font-bold",children:["[",b.mode,"]"]})]},R)),(d.transmuterHistory||[]).length===0&&a.jsx("div",{className:"text-[10px] text-stone-400",children:"Nenhuma transmutação no registro."})]})]})]})]})]})]})},Iu=({floor:i,choices:e,explorers:t,resources:n,onChoose:s})=>{const r=yl(i,e);if(!r)return null;const o=Xc(e);return a.jsxs("section",{"data-testid":"meg-encounter",className:"mx-3 md:mx-4 mt-3 bg-stone-900 border border-amber-600 rounded p-3 text-xs tabular-nums",children:[a.jsxs("div",{className:"flex flex-wrap items-baseline justify-between gap-2",children:[a.jsxs("h3",{className:"flex items-center gap-2 text-sm font-bold text-stone-100",children:[a.jsx(zd,{size:16,className:"text-amber-500","aria-hidden":!0})," ",r.title]}),a.jsxs("span",{className:"text-[11px] text-stone-400",children:["Encontro do andar ",r.floor,". Pistas de Laplace: ",o,"/",qc]})]}),a.jsx("p",{className:"mt-1 text-stone-300",children:r.text}),a.jsx("div",{className:"mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2",children:r.options.map(l=>{const c=$c(l,t,n),d=Yc(l,t),{gains:f,costs:m}=Kc(l);return a.jsxs("button",{type:"button","data-testid":`encounter-option-${l.id}`,disabled:c!==null,onClick:()=>s(l.id),className:"text-left bg-stone-950 hover:bg-stone-800 border border-stone-700 hover:border-amber-600 rounded px-3 py-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-stone-950 disabled:hover:border-stone-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300",children:[a.jsxs("span",{className:"flex flex-wrap items-baseline justify-between gap-x-2",children:[a.jsx("span",{className:"font-bold text-stone-100",children:l.label}),l.role&&a.jsx("span",{className:"text-[10px] text-stone-400",children:vn[l.role].label})]}),a.jsx("span",{className:"block mt-1 text-[11px] text-emerald-400",children:f.join(". ")}),m.length>0&&a.jsxs("span",{className:"block text-[11px] text-stone-400",children:["Custa ",m.join(" e "),l.toll&&d?` (${d.name})`:""]}),c&&a.jsx("span",{className:"block text-[11px] text-red-400 font-bold",children:c})]},l.id)})})]})},Uu=({floor:i,gate:e})=>{const t=Tl(i),n=Zc(i);return a.jsx("section",{"data-testid":"meg-era-panel",className:"mx-3 md:mx-4 mt-3 bg-stone-900 border border-stone-700 rounded text-[11px]",children:a.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-800",children:[a.jsxs("div",{className:"p-3",children:[a.jsxs("div",{className:"flex items-baseline justify-between gap-2",children:[a.jsx("h3",{className:"text-xs font-bold text-stone-100",children:t.name}),a.jsxs("span",{className:"text-stone-400 tabular-nums",children:[co.indexOf(t)+1," de ",co.length]})]}),a.jsx("ul",{className:"mt-1.5 space-y-1 text-stone-300",children:t.unlocks.map(s=>a.jsxs("li",{className:"flex items-start gap-1.5",children:[a.jsx(Gd,{size:14,className:"text-emerald-400 flex-shrink-0","aria-hidden":!0})," ",s]},s))})]}),a.jsx("div",{className:"p-3",children:n?a.jsxs(a.Fragment,{children:[a.jsxs("div",{className:"flex items-baseline justify-between gap-2",children:[a.jsxs("h4",{className:"text-xs font-bold text-stone-300 flex items-center gap-1.5",children:[a.jsx(Ll,{size:14,"aria-hidden":!0})," ",n.name]}),a.jsxs("span",{className:"text-stone-400 tabular-nums",children:["Andar ",n.minFloor]})]}),a.jsx("ul",{className:"mt-1.5 space-y-1 text-stone-400",children:n.unlocks.map(s=>a.jsxs("li",{className:"flex items-start gap-1.5",children:[a.jsx(dn,{size:14,className:"flex-shrink-0","aria-hidden":!0})," ",s]},s))}),e&&a.jsxs("p",{"data-testid":"meg-gate",className:`mt-2 pt-2 border-t border-stone-800 flex items-start gap-1.5 tabular-nums ${e.open?"text-emerald-400":"text-stone-200"}`,children:[a.jsx(kd,{size:14,className:"flex-shrink-0","aria-hidden":!0}),`Entrada dos andares ${e.from} a ${e.to}: ${e.open?"encontrada":"escondida em um território"}`]})]}):a.jsx("p",{className:"text-stone-300",children:"Todas as eras foram alcançadas."})})]})})},Fu=({explorers:i,heroes:e,unlockedTechs:t,onEnlist:n,onDismiss:s})=>{const[r,o]=De.useState(""),l=Jc(i),c=Qc(t),d=ed.filter(h=>!t.includes(h)),f=e.filter(h=>h.unlocked&&!l.some(x=>x.heroId===h.id)),m=f.find(h=>h.id===r)??f[0];return a.jsxs("section",{"data-testid":"meg-hero-slots",className:"border-2 border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2",children:[a.jsxs("div",{className:"flex justify-between items-center border-b border-stone-700 pb-1",children:[a.jsxs("h3",{className:"text-xs font-bold text-stone-200 flex items-center gap-1",children:[a.jsx(js,{size:13,"aria-hidden":!0})," Heróis na M.E.G."]}),a.jsxs("span",{className:"text-[10px] text-stone-300 tabular-nums",children:[l.length," de ",c," ",c===1?"vaga":"vagas"]})]}),a.jsx("p",{className:"text-[10px] text-stone-300 leading-tight",children:"Heróis nunca se perdem e continuam lutando na campanha enquanto exploram."}),a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-1.5",children:Array.from({length:td},(h,x)=>{const _="min-h-14 p-2 rounded border bg-stone-950 text-[10px] flex",y=l[x];if(y)return a.jsxs("div",{className:`${_} items-center gap-2 border-stone-700`,children:[a.jsx("span",{className:"text-lg","aria-hidden":!0,children:y.emoji}),a.jsxs("span",{className:"flex flex-col leading-tight min-w-0 flex-1",children:[a.jsx("span",{className:"text-xs font-bold text-stone-100 truncate",children:y.name}),a.jsx("span",{className:"text-stone-400",children:vn[y.classType].label})]}),y.heroId!==nd.id&&a.jsx("button",{onClick:()=>s?.(y.heroId),"aria-label":`Tirar ${y.name} da M.E.G.`,className:"px-2 py-1 rounded border border-stone-700 bg-stone-900 text-stone-200 hover:bg-stone-800",children:"Tirar"})]},y.id);if(x>=c){const g=an.find(p=>p.id===d[x-c]);return a.jsxs("div",{className:`${_} items-center gap-2 border-stone-800 text-stone-400`,children:[a.jsx(dn,{size:14,className:"flex-shrink-0","aria-hidden":!0}),a.jsxs("span",{className:"leading-tight",children:["Pesquise ",g?.name," (andar ",g?.minFloor,")"]})]},x)}return x>l.length||!m?a.jsx("div",{className:`${_} items-center border-dashed border-stone-700 text-stone-400`,children:m?"Vaga livre":"Vaga livre. Recrute outro herói na Taverna."},x):a.jsxs("div",{className:`${_} flex-col gap-1.5 border-dashed border-stone-700`,children:[a.jsx("select",{value:m.id,onChange:g=>o(g.target.value),"aria-label":"Herói para a M.E.G.",className:"w-full bg-stone-900 border border-stone-700 rounded px-1 py-1 text-stone-200",children:f.map(g=>a.jsxs("option",{value:g.id,children:[g.name," (",vn[id(g.class)].label,")"]},g.id))}),a.jsx("button",{onClick:()=>n?.(m),className:"px-2 py-1 rounded bg-amber-600 text-stone-950 font-bold hover:bg-amber-500",children:"Colocar na vaga"})]},x)})})]})},Ou=({currentTutorialIndex:i})=>{const[e,t]=De.useState(!1),[n,s]=De.useState(!1),r=i>=uo.length,o=r?null:uo[i];if(r)return a.jsxs("div",{className:"mx-4 mt-4 bg-stone-900 border-2 border-emerald-600 rounded p-3.5 relative tabular-nums overflow-hidden",children:[a.jsx("div",{className:"absolute top-0 right-0 bg-stone-800 text-stone-300 text-[10px] font-bold px-2 py-0.5 rounded-bl",children:"SISTEMA SEGURO"}),a.jsxs("div",{className:"flex items-start gap-3",children:[a.jsx("div",{className:"w-9 h-9 rounded-full overflow-hidden bg-stone-900 border border-emerald-500 flex items-center justify-center text-lg flex-shrink-0",children:n?a.jsx("span",{children:ni.avatar}):a.jsx("img",{src:ni.image,alt:ni.name,className:"w-full h-full object-cover object-top",onError:()=>s(!0)})}),a.jsxs("div",{children:[a.jsxs("h4",{className:"text-xs font-bold text-emerald-400 flex items-center gap-1.5",children:[a.jsx(Kn,{size:16})," DIRETRIZ TUTORIAL CONCLUÍDA"]}),a.jsxs("p",{className:"text-[10px] text-stone-300 leading-relaxed mt-1",children:[ni.completedBanner," Todas as tarefas de transição e estabelecimento do terminal foram concluídas com sucesso. O setor está estabilizado."]})]})]})]});if(!o)return null;const l=o.npcAvatar||ni.avatar,c=o.npcImage||ni.image;return a.jsxs("div",{className:"mx-4 mt-4 flex-shrink-0 bg-stone-900 text-stone-300 border border-stone-700 rounded p-4 relative tabular-nums overflow-hidden",children:[a.jsx("div",{className:"absolute top-0 right-0 bg-stone-800 text-stone-300 text-[10px] font-bold px-2 py-0.5 rounded-bl",children:"TRANSMISSÃO M.E.G."}),a.jsxs("div",{className:"flex flex-col gap-3 relative z-10",children:[a.jsxs("div",{className:"flex items-center justify-between border-b border-stone-700 pb-1.5",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("div",{className:"w-8 h-8 rounded-full overflow-hidden bg-stone-800 border border-stone-700 flex items-center justify-center text-sm flex-shrink-0",children:n?a.jsx("span",{children:l}):a.jsx("img",{src:c,alt:o.npcName,className:"w-full h-full object-cover object-top",onError:()=>s(!0)})}),a.jsxs("div",{children:[a.jsx("span",{className:"text-xs font-bold text-stone-300 block",children:o.npcName}),o.npcRole&&a.jsx("span",{className:"text-[10px] text-stone-300 font-bold block",children:o.npcRole})]})]}),o.hint&&a.jsxs("button",{onClick:()=>t(!e),className:"text-[10px] font-bold bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 px-2 py-0.5 rounded flex items-center gap-1 transition-colors",children:[a.jsx(_o,{size:11}),a.jsx("span",{children:e?"Ocultar Dica":"Ver Dica"})]})]}),a.jsxs("div",{className:"text-[11px] leading-relaxed text-stone-300 font-medium bg-stone-900 p-2.5 rounded border border-stone-700",children:['"',o.dialogue,'"']}),e&&o.hint&&a.jsxs("div",{className:"text-[10px] bg-stone-900 border border-stone-700 p-2 rounded text-stone-300 flex items-start gap-1.5",children:[a.jsx(_o,{size:12,className:"text-stone-300 flex-shrink-0 mt-0.5"}),a.jsxs("div",{children:[a.jsx("strong",{children:"Dica da Guia:"})," ",o.hint]})]}),a.jsxs("div",{className:"bg-stone-900 text-stone-200 p-2.5 rounded border-2 border-amber-600",children:[a.jsxs("div",{className:"flex items-center gap-1.5 text-[10px] font-bold text-stone-300",children:[a.jsx(Pl,{size:10})," OBJETIVO ATUAL:"]}),a.jsx("div",{className:"text-xs font-bold mt-1 text-stone-100 leading-tight",children:o.objectiveDescription})]}),a.jsxs("div",{className:"flex flex-wrap items-center gap-2 text-[10px] font-bold text-stone-300",children:[a.jsx("span",{children:"Recompensa:"}),a.jsxs("div",{className:"flex flex-wrap gap-1.5",children:[o.reward.gold&&a.jsxs("span",{className:"bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300",children:[o.reward.gold," Ouro"]}),o.reward.backroomsScrap&&a.jsxs("span",{className:"bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300",children:[o.reward.backroomsScrap," Sucata"]}),o.reward.almondWater&&a.jsxs("span",{className:"bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300",children:[o.reward.almondWater," Água de Amêndoa"]}),o.reward.anomalyParts&&a.jsxs("span",{className:"bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300",children:[o.reward.anomalyParts," Peças"]})]})]})]})]})},or=({techId:i})=>{const e=sd(i),t=rd(i);if(e.length===0&&t===0)return null;const n=[...e,...t>0?[`${t} ${t===1?"receita":"receitas"}`]:[]];return a.jsxs("p",{className:"text-[10px] text-stone-300 leading-snug",children:[a.jsx("b",{children:"Na Indústria:"})," ",n.join(", ")]})},Ui={"Era Medieval":{icon:ou,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#d97706",label:"Era 1: Medieval"},"Era Industrial & Vapor":{icon:Cl,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#ea580c",label:"Era 2: Industrial"},"Era Atômica & Digital":{icon:au,color:"text-emerald-400",border:"border-stone-700",bg:"bg-stone-900",accent:"#10b981",label:"Era 3: Atômica"},"Era Quântica & Fusão":{icon:Ds,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#06b6d4",label:"Era 4: Quântica"},"Era Espacial":{icon:Dl,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#6366f1",label:"Era 5: Espacial"},"Era Inter-Dimensional":{icon:Vs,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#c026d3",label:"Era 6: Inter-Dimensional"},"Inovações Liminares":{icon:Vs,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#f43f5e",label:"Era 7: Inovações Liminares"}},is={alchemical_distill:{icon:Ol,category:"Exploração",targetModule:"economy"},cult_rotation:{icon:Fl,category:"Economia",targetModule:"economy"},iron_metallurgy:{icon:Ul,category:"Economia",targetModule:"economy"},windmills:{icon:su,category:"Economia",targetModule:"economy"},steam_engine:{icon:iu,category:"Economia",targetModule:"economy"},superconductors_liminal:{icon:On,category:"Economia",targetModule:"industry"},large_mining:{icon:nu,category:"Economia",targetModule:"economy"},liminal_beacons:{icon:tu,category:"Economia",targetModule:"industry"},fission_nuclear:{icon:eu,category:"Combate",targetModule:"combat"},quantum_automation:{icon:Qd,category:"Economia",targetModule:"industry"},silicon_network:{icon:Jd,category:"Combate",targetModule:"combat"},dimensional_science_pack:{icon:Zd,category:"Economia",targetModule:"industry"},cosmic_radar:{icon:Kd,category:"Exploração",targetModule:"galaxy"},clean_fusion:{icon:On,category:"Economia",targetModule:"economy"},quantum_computing:{icon:Yd,category:"Combate",targetModule:"combat"},antimatter_reactor:{icon:$d,category:"Economia",targetModule:"industry"},hyperdense_alloy_hull:{icon:js,category:"Cósmico",targetModule:"galaxy"},antimatter_prop:{icon:qd,category:"Cósmico",targetModule:"galaxy"},asteroid_mining:{icon:Il,category:"Cósmico",targetModule:"galaxy"},space_warp:{icon:Vs,category:"Cósmico",targetModule:"galaxy"},stellar_void_portal:{icon:Vs,category:"Cósmico",targetModule:"galaxy"},vacuum_siphon:{icon:Xd,category:"Cósmico",targetModule:"cosmic"},dimensional_singularity:{icon:Wd,category:"Cósmico",targetModule:"cosmic"},tech_black_market:{icon:Vd,category:"Economia",targetModule:"economy"},tech_deep_dive:{icon:Sn,category:"Exploração",targetModule:"combat"},tech_pet_bioengineering:{icon:jd,category:"Exploração",targetModule:"economy"},tech_colosseum:{icon:Hd,category:"Combate",targetModule:"combat"},tech_cosmic_fleets:{icon:Dl,category:"Cósmico",targetModule:"galaxy"}},Bu=({floor:i,resources:e,unlockedTechs:t,containedEntities:n=[],onShowCreatures:s,onResearchTech:r})=>{const[o,l]=De.useState("tree"),[c,d]=De.useState("all"),[f,m]=De.useState("all"),[h,x]=De.useState(""),[_,y]=De.useState(an[0]?.id||""),g=Object.keys(Ui),p=De.useMemo(()=>an.find(u=>u.id===_)||an[0],[_]),T=an.length,L=t.length,b=Math.round(L/T*100),R=De.useMemo(()=>an.filter(u=>{const S=c==="all"||u.era===c,D=is[u.id],w=f==="all"||D&&D.category===f,N=h.trim()===""||u.name.toLowerCase().includes(h.toLowerCase())||u.description.toLowerCase().includes(h.toLowerCase())||u.effectText.toLowerCase().includes(h.toLowerCase());return S&&w&&N}),[c,f,h]),E=u=>rr(u,n)===null&&e.scrap>=u.cost.scrap&&e.almondWater>=u.cost.almondWater&&e.anomalyParts>=u.cost.anomalyParts;return a.jsxs("div",{className:"flex flex-col gap-4 tabular-nums text-stone-300",children:[a.jsxs("div",{className:"bg-stone-900 border border-stone-700 rounded p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3",children:[a.jsxs("div",{className:"flex items-center gap-3",children:[a.jsx("div",{className:"w-10 h-10 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-xl",children:a.jsx(ru,{className:"text-stone-200",size:20})}),a.jsxs("div",{children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("h3",{className:"text-xs md:text-sm font-bold text-stone-200",children:"M.E.G. Matriz de Pesquisas Tecnológicas"}),a.jsx("span",{className:"text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded border border-stone-700",children:"v4.8 Quantum"})]}),a.jsx("p",{className:"text-[10px] text-stone-300 mt-0.5",children:"Avance pelas Eras dimensionais estudando as criaturas que a equipe contém."})]})]}),a.jsxs("div",{className:"flex items-center gap-3",children:[a.jsxs("div",{className:"flex flex-col items-end gap-1",children:[a.jsxs("div",{className:"flex items-center gap-2 text-[10px]",children:[a.jsx("span",{className:"text-stone-300 font-bold",children:"Índice Científico:"}),a.jsxs("span",{className:"font-bold text-emerald-400",children:[L,"/",T," (",b,"%)"]})]}),a.jsx("div",{className:"w-36 md:w-44 bg-stone-950 h-2 rounded overflow-hidden border border-stone-700 p-0.5",children:a.jsx("div",{className:"bg-amber-600 h-full rounded transition-all duration-500",style:{width:`${b}%`}})})]}),a.jsxs("div",{className:"flex rounded border border-stone-700 bg-stone-950 p-0.5 text-[10px] font-bold",children:[a.jsxs("button",{onClick:()=>l("tree"),className:`px-2.5 py-1 rounded flex items-center gap-1 transition-colors ${o==="tree"?"bg-amber-600 text-stone-950 font-bold":"text-stone-300 hover:text-stone-200"}`,title:"Modo Árvore de Conexões",children:[a.jsx(Si,{size:12})," Árvore"]}),a.jsxs("button",{onClick:()=>l("matrix"),className:`px-2.5 py-1 rounded flex items-center gap-1 transition-colors ${o==="matrix"?"bg-amber-600 text-stone-950 font-bold":"text-stone-300 hover:text-stone-200"}`,title:"Modo Matriz de Grade",children:[a.jsx(Bl,{size:12})," Matriz"]})]})]})]}),a.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 text-[10px]",children:[a.jsxs("div",{className:"flex flex-wrap gap-1 items-center",children:[a.jsx("button",{onClick:()=>d("all"),className:`px-2.5 py-1 rounded border transition-colors ${c==="all"?"bg-amber-600 text-stone-950 font-bold border-amber-500":"bg-stone-950 text-stone-300 border-stone-700 hover:border-stone-500"}`,children:"TODAS AS ERAS"}),g.map(u=>{const S=an.filter(B=>B.era===u).length,D=an.filter(B=>B.era===u&&t.includes(B.id)).length,w=S>0&&D===S,N=Ui[u];return a.jsxs("button",{onClick:()=>d(u),className:`px-2 py-1 rounded border flex items-center gap-1 transition-colors ${c===u?"bg-stone-900 text-stone-100 border-amber-600 font-bold":"bg-stone-950 text-stone-300 border-stone-700 hover:border-stone-500"}`,children:[a.jsx(N.icon,{size:16,"aria-hidden":!0}),a.jsx("span",{className:"hidden sm:inline",children:u.replace("Era ","")}),a.jsxs("span",{className:`text-[10px] px-1 rounded ${w?"bg-stone-900 text-emerald-400 border border-stone-700":"bg-stone-900 text-stone-300"}`,children:[D,"/",S]})]},u)})]}),a.jsxs("div",{className:"flex items-center gap-2 w-full sm:w-auto",children:[a.jsx("div",{className:"flex rounded border border-stone-700 bg-stone-950 p-0.5 text-[10px]",children:["all","Economia","Combate","Exploração","Cósmico"].map(u=>a.jsx("button",{onClick:()=>m(u),className:`px-2 py-0.5 rounded transition-colors ${f===u?"bg-stone-800 text-stone-100 font-bold":"text-stone-300 hover:text-stone-200"}`,children:u==="all"?"Todos":u},u))}),a.jsxs("div",{className:"relative flex-1 sm:w-40",children:[a.jsx("input",{type:"text",placeholder:"Buscar pesquisa...",value:h,onChange:u=>x(u.target.value),className:"w-full bg-stone-950 border border-stone-700 text-stone-200 placeholder-stone-300 text-[10px] rounded px-2 py-1 pl-6 focus:outline-none focus:border-amber-600"}),a.jsx(lu,{size:11,className:"absolute left-1.5 top-2 text-stone-300"})]})]})]}),a.jsxs("div",{className:"grid grid-cols-1 lg:grid-cols-12 gap-4 items-start",children:[a.jsx("div",{className:"lg:col-span-8 flex flex-col gap-4",children:o==="tree"?a.jsx("div",{className:"flex flex-col gap-6 bg-stone-950 border border-stone-700 rounded p-4 max-h-[62vh] overflow-y-auto custom-scroll relative",children:g.filter(u=>c==="all"||u===c).map(u=>{const S=Ui[u],D=an.filter(N=>N.era===u),w=D.every(N=>t.includes(N.id));return a.jsxs("div",{className:"flex flex-col gap-3 relative",children:[a.jsxs("div",{className:`flex justify-between items-center px-3 py-1.5 rounded border ${S.border} ${S.bg}`,children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx(S.icon,{size:16,"aria-hidden":!0}),a.jsx("span",{className:`text-xs font-bold ${S.color}`,children:u})]}),a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsxs("span",{className:"text-[10px] text-stone-300",children:["Andares Requeridos: ",Math.min(...D.map(N=>N.minFloor))," - ",Math.max(...D.map(N=>N.minFloor))]}),w&&a.jsxs("span",{className:"text-[10px] bg-stone-900 text-emerald-400 border border-emerald-600 px-1.5 py-0.5 rounded flex items-center gap-1 font-bold",children:[a.jsx(Kn,{size:10})," 100%"]})]})]}),a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3 pl-2 sm:pl-4 border-l-2 border-stone-700 ml-2",children:D.map(N=>{const B=t.includes(N.id),I=i<N.minFloor,O=_===N.id,V=E(N),$=is[N.id]||{icon:Ds,category:"Exploração"};return a.jsxs("div",{onClick:()=>y(N.id),className:`relative cursor-pointer rounded border-2 p-3 flex flex-col gap-2 transition-colors group ${O?"border-amber-600 bg-stone-900 scale-[1.01]":B?"border-stone-700 bg-stone-900 hover:border-emerald-500":I?"border-red-800 bg-stone-950 opacity-60 hover:opacity-85":V?"border-stone-700 bg-stone-900 hover:border-amber-600":"border-stone-700 bg-stone-950 hover:border-stone-500"}`,children:[a.jsxs("div",{className:"flex justify-between items-start gap-2",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-xl p-1 bg-stone-950 rounded border border-stone-700 flex items-center justify-center",children:a.jsx($.icon,{size:20,"aria-hidden":!0})}),a.jsxs("div",{className:"flex flex-col",children:[a.jsx("span",{className:`text-xs font-bold ${B?"text-emerald-400":I?"text-red-400":"text-stone-200"}`,children:N.name}),a.jsxs("div",{className:"flex items-center gap-1 text-[10px] text-stone-300 mt-0.5",children:[a.jsx("span",{className:"px-1 rounded bg-stone-950 border border-stone-700",children:$.category}),a.jsxs("span",{children:["• Andar ",N.minFloor]})]})]})]}),a.jsx("div",{children:B?a.jsxs("span",{className:"text-[10px] bg-stone-900 text-emerald-400 border border-emerald-600 px-1.5 py-0.5 rounded flex items-center gap-1 font-bold",children:[a.jsx(Kn,{size:10})," Ativo"]}):I?a.jsxs("span",{className:"text-[10px] bg-red-950 text-red-400 border border-red-800 px-1.5 py-0.5 rounded flex items-center gap-1",children:[a.jsx(dn,{size:10})," Nv.",N.minFloor]}):V?a.jsxs("span",{className:"text-[10px] bg-amber-600 text-stone-950 px-1.5 py-0.5 rounded font-bold flex items-center gap-1",children:[a.jsx(On,{size:10})," Pronto"]}):a.jsx("span",{className:"text-[10px] bg-stone-950 text-stone-300 border border-stone-700 px-1.5 py-0.5 rounded",children:rr(N,n)?"Falta criatura":"Pendente"})})]}),a.jsxs("div",{className:"bg-stone-950 p-1.5 rounded border border-stone-700 text-[10px] text-stone-200 flex items-center gap-1",children:[a.jsx(Si,{size:11,className:"text-stone-300 flex-shrink-0"}),a.jsx("span",{className:"truncate",children:N.effectText})]}),a.jsx(or,{techId:N.id}),!B&&a.jsxs("div",{className:"flex items-center justify-between text-[10px] pt-1 border-t border-stone-700 font-bold",children:[a.jsxs("span",{className:e.scrap>=N.cost.scrap?"text-yellow-400":"text-red-400",children:[a.jsx(vi,{size:12,className:"inline-block align-[-2px]","aria-label":"Sucata"})," ",N.cost.scrap]}),a.jsxs("span",{className:e.almondWater>=N.cost.almondWater?"text-emerald-400":"text-red-400",children:[a.jsx(Gr,{size:12,className:"inline-block align-[-2px]","aria-label":"Água de Amêndoa"})," ",N.cost.almondWater]}),a.jsxs("span",{className:e.anomalyParts>=N.cost.anomalyParts?"text-stone-200":"text-red-400",children:[a.jsx(kr,{size:12,className:"inline-block align-[-2px]","aria-label":"Peças Anômalas"})," ",N.cost.anomalyParts]})]})]},N.id)})})]},u)})}):a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[62vh] overflow-y-auto custom-scroll p-1",children:R.map(u=>{const S=t.includes(u.id),D=i<u.minFloor,w=_===u.id,N=E(u),B=is[u.id]||{icon:Ds};return a.jsxs("div",{onClick:()=>y(u.id),className:`cursor-pointer rounded border-2 p-3 flex flex-col justify-between gap-3 transition-colors ${w?"border-amber-600 bg-stone-900":S?"border-stone-700 bg-stone-900 hover:border-emerald-500":D?"border-red-800 bg-stone-950 opacity-65 hover:opacity-90":"border-stone-700 bg-stone-950 hover:border-amber-600"}`,children:[a.jsxs("div",{children:[a.jsxs("div",{className:"flex justify-between items-start gap-1 pb-2 border-b border-stone-700",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-xl p-1 bg-stone-950 rounded border border-stone-700",children:a.jsx(B.icon,{size:20,"aria-hidden":!0})}),a.jsxs("div",{children:[a.jsx("h4",{className:`text-xs font-bold ${S?"text-emerald-400":"text-stone-200"}`,children:u.name}),a.jsx("span",{className:"text-[10px] text-stone-300",children:u.era})]})]}),a.jsx("span",{className:`text-[10px] px-1.5 py-0.5 rounded font-bold border ${S?"bg-stone-900 text-emerald-400 border-stone-700":D?"bg-red-950 text-red-400 border-red-800":N?"bg-amber-600 text-stone-950 border-amber-500":"bg-stone-950 text-stone-300 border-stone-700"}`,children:S?"Pesquisado":D?`Andar ${u.minFloor}`:"Disponível"})]}),a.jsx("p",{className:"text-[10px] text-stone-300 leading-relaxed mt-2 line-clamp-2",children:u.description})]}),a.jsxs("div",{className:"space-y-2 pt-2 border-t border-stone-700",children:[a.jsxs("div",{className:"bg-stone-950 p-1.5 rounded border border-stone-700 text-[10px] text-stone-200 flex items-center gap-1.5",children:[a.jsx(On,{size:11,className:"text-stone-300 flex-shrink-0"}),a.jsx("span",{className:"font-semibold",children:u.effectText})]}),a.jsx(or,{techId:u.id}),!S&&a.jsxs("div",{className:"flex justify-between text-[10px] font-bold",children:[a.jsxs("span",{className:e.scrap>=u.cost.scrap?"text-yellow-400":"text-red-400",children:[a.jsx(vi,{size:12,className:"inline-block align-[-2px]","aria-label":"Sucata"})," ",u.cost.scrap]}),a.jsxs("span",{className:e.almondWater>=u.cost.almondWater?"text-emerald-400":"text-red-400",children:[a.jsx(Gr,{size:12,className:"inline-block align-[-2px]","aria-label":"Água de Amêndoa"})," ",u.cost.almondWater]}),a.jsxs("span",{className:e.anomalyParts>=u.cost.anomalyParts?"text-stone-200":"text-red-400",children:[a.jsx(kr,{size:12,className:"inline-block align-[-2px]","aria-label":"Peças Anômalas"})," ",u.cost.anomalyParts]})]})]})]},u.id)})})}),a.jsxs("div",{className:"lg:col-span-4 flex flex-col gap-3 bg-stone-950 border-2 border-amber-600 rounded p-4 relative",children:[a.jsxs("div",{className:"flex items-center justify-between border-b border-stone-700 pb-2",children:[a.jsx("div",{className:"flex items-center gap-2",children:a.jsx("h4",{className:"text-xs font-bold text-stone-200",children:"Terminal Inspetor M.E.G."})}),a.jsxs("span",{className:"text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded border border-stone-700",children:["Protocolo #",(p?.id||"").toUpperCase().slice(0,8)]})]}),p?(()=>{const u=t.includes(p.id),S=i<p.minFloor,D=E(p),w=rr(p,n),N=is[p.id]||{icon:Ds,category:"Exploração"},B=Ui[p.era]||Ui["Era Medieval"];return a.jsxs("div",{className:"flex flex-col gap-3",children:[a.jsxs("div",{className:"flex items-start gap-3 bg-stone-900 p-2.5 rounded border border-stone-700",children:[a.jsx("div",{className:"text-3xl p-2 rounded bg-stone-950 border border-stone-700 flex items-center justify-center",children:a.jsx(N.icon,{size:20,"aria-hidden":!0})}),a.jsxs("div",{className:"flex-1 flex flex-col",children:[a.jsx("div",{className:"flex items-center justify-between",children:a.jsx("h3",{className:"text-sm font-bold text-stone-200",children:p.name})}),a.jsxs("span",{className:`text-[10px] font-bold mt-0.5 ${B.color}`,children:[p.era," • ",N.category]}),a.jsxs("span",{className:"text-[10px] text-stone-300 mt-0.5",children:["Requisito: Andar ",p.minFloor," (Atual: ",i,")"]}),a.jsxs("span",{className:`text-[10px] mt-0.5 ${w&&!u?"text-red-400":"text-stone-300"}`,children:["Criatura estudada: ",Ps.find(I=>I.id===p.creatureId)?.name]})]})]}),a.jsxs("div",{className:"bg-stone-950 p-2.5 rounded border border-stone-700 text-[10px] text-stone-300 leading-relaxed space-y-1",children:[a.jsx("span",{className:"text-[10px] font-bold text-stone-200 block",children:"Registro de Pesquisa:"}),a.jsx("p",{children:p.description})]}),a.jsxs("div",{className:"bg-stone-900 p-2.5 rounded border border-stone-700 text-[10px] space-y-1",children:[a.jsxs("div",{className:"flex items-center gap-1 text-stone-200 font-bold text-[10px]",children:[a.jsx(On,{size:12,className:"text-stone-200"})," Efeito Global Ativo:"]}),a.jsx("div",{className:"text-stone-200 font-semibold pl-4",children:p.effectText}),a.jsx(or,{techId:p.id})]}),a.jsxs("div",{className:"bg-stone-950 p-2.5 rounded border border-stone-700 flex flex-col gap-2",children:[a.jsx("span",{className:"text-[10px] font-bold text-stone-200",children:"Custos de Pesquisa:"}),a.jsxs("div",{className:"flex flex-col gap-0.5 text-[10px]",children:[a.jsxs("div",{className:"flex justify-between",children:[a.jsx("span",{className:"text-stone-200",children:"Sucata Metálica:"}),a.jsxs("span",{className:e.scrap>=p.cost.scrap?"text-emerald-400 font-bold":"text-red-400 font-bold",children:[e.scrap," / ",p.cost.scrap]})]}),a.jsx("div",{className:"w-full bg-stone-900 h-1.5 rounded overflow-hidden border border-stone-700",children:a.jsx("div",{className:`h-full transition-all ${e.scrap>=p.cost.scrap?"bg-amber-600":"bg-red-700"}`,style:{width:`${Math.min(100,e.scrap/Math.max(1,p.cost.scrap)*100)}%`}})})]}),a.jsxs("div",{className:"flex flex-col gap-0.5 text-[10px]",children:[a.jsxs("div",{className:"flex justify-between",children:[a.jsx("span",{className:"text-emerald-400",children:"Água de Amêndoa:"}),a.jsxs("span",{className:e.almondWater>=p.cost.almondWater?"text-emerald-400 font-bold":"text-red-400 font-bold",children:[e.almondWater," / ",p.cost.almondWater]})]}),a.jsx("div",{className:"w-full bg-stone-900 h-1.5 rounded overflow-hidden border border-stone-700",children:a.jsx("div",{className:`h-full transition-all ${e.almondWater>=p.cost.almondWater?"bg-emerald-500":"bg-red-700"}`,style:{width:`${Math.min(100,e.almondWater/Math.max(1,p.cost.almondWater)*100)}%`}})})]}),a.jsxs("div",{className:"flex flex-col gap-0.5 text-[10px]",children:[a.jsxs("div",{className:"flex justify-between",children:[a.jsx("span",{className:"text-stone-200",children:"Peças de Anomalia:"}),a.jsxs("span",{className:e.anomalyParts>=p.cost.anomalyParts?"text-emerald-400 font-bold":"text-red-400 font-bold",children:[e.anomalyParts," / ",p.cost.anomalyParts]})]}),a.jsx("div",{className:"w-full bg-stone-900 h-1.5 rounded overflow-hidden border border-stone-700",children:a.jsx("div",{className:`h-full transition-all ${e.anomalyParts>=p.cost.anomalyParts?"bg-amber-600":"bg-red-700"}`,style:{width:`${Math.min(100,e.anomalyParts/Math.max(1,p.cost.anomalyParts)*100)}%`}})})]})]}),a.jsx("div",{className:"pt-1",children:u?a.jsxs("div",{className:"w-full py-2.5 px-4 rounded border border-emerald-500 bg-stone-900 text-emerald-400 font-bold text-xs flex items-center justify-center gap-2",children:[a.jsx(Kn,{size:16})," Pesquisa Concluída & Ativa"]}):S?a.jsxs("div",{className:"w-full py-2.5 px-4 rounded border border-red-800 bg-red-950 text-red-400 font-bold text-xs flex items-center justify-center gap-2 text-center",children:[a.jsx(dn,{size:14})," Bloqueado: Alcance o Andar ",p.minFloor]}):w?a.jsxs("button",{onClick:s,className:"w-full py-2.5 px-4 rounded border border-amber-600 bg-stone-900 hover:bg-stone-800 text-stone-200 font-bold text-xs flex items-center justify-center gap-2 text-center",children:[a.jsx(dn,{size:14,"aria-hidden":!0})," Conter ",w.name]}):a.jsxs("button",{onClick:()=>r(p.id),disabled:!D,className:`w-full py-2.5 px-4 rounded text-xs font-bold flex items-center justify-center gap-2 transition-colors ${D?"bg-amber-600 hover:bg-amber-500 text-stone-950 border-2 border-amber-500 cursor-pointer":"bg-stone-950 text-stone-300 border border-stone-700 cursor-not-allowed"}`,children:[a.jsx(On,{size:14})," Iniciar Pesquisa"]})})]})})():a.jsx("div",{className:"py-8 text-center text-xs text-stone-300",children:"Selecione uma tecnologia para inspecionar seus parâmetros."})]})]})]})},ss=[{floor:2,title:"Sifão Criogênico",description:"Drena a resistência elemental das anomalias liminares.",effect:"-25% Resistência ao Gelo de Inimigos",category:"Combate",icon:a.jsx(uu,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:10,title:"Isca de Almond Water",description:"Utiliza néctar de amêndoa para atrair peixes míticos.",effect:"+15% Chance de Pesca Lendária",category:"Minijogos",icon:a.jsx(hu,{size:16}),color:"text-emerald-400 border-stone-700 bg-stone-900"},{floor:18,title:"Estandarte de Combate M.E.G.",description:"Bandeira tática para defesa territorial em guerras.",effect:"+5% de defesa em todos os seus territórios",category:"Guilda",icon:a.jsx(js,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:30,title:"Injetor de Ocultamento Quântico",description:"Campos de invisibilidade que amplificam o impacto crítico.",effect:"+100% Dano Crítico ao Atacar em Furtividade",category:"Combate",icon:a.jsx(fu,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:38,title:"Sobrecarga de Pulso Cinético",description:"Vibrações ressonantes que duplicam impactos minerais.",effect:"Dobra o acúmulo de combo no Mining Clicker (2x)",category:"Minijogos",icon:a.jsx(Ul,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:45,title:"Gerador de Escudo Territorial",description:"Bateria de campo de força avançado para esquadrões de guilda.",effect:"+15% de defesa em todos os seus territórios",category:"Guilda",icon:a.jsx(js,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:55,title:"Acelerador Temporal da Realidade",description:"Distorce os segundos para recarga quase instantânea de magias.",effect:"-30% Tempo de Recarga das Habilidades de Heróis",category:"Combate",icon:a.jsx(On,{size:16}),color:"text-yellow-400 border-stone-700 bg-stone-900"},{floor:65,title:"Sorte Estabilizada por Dados",description:"Previsão quântica de probabilidades de cassino e apostas.",effect:"+12% Modificador de Sorte no Dice Game",category:"Minijogos",icon:a.jsx(pu,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:72,title:"Drones de Cerco GvG",description:"Aparelhos automatizados que abrem caminhos rápidos em território hostil.",effect:"+20% Aceleração de Expedições de Guilda",category:"Guilda",icon:a.jsx(Sn,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:85,title:"Supercompressor de Matéria Escura",description:"Armazena vácuo denso para detonações singulares em combate.",effect:"10% de Chance de Explosão de Vácuo em Ataques",category:"Combate",icon:a.jsx(Si,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:92,title:"Solo Hipercorrompido do Vazio",description:"Nutrientes de dimensões esquecidas que revitalizam a botânica.",effect:"Desbloqueia aprimoramentos do Vazio no Jardim Místico",category:"Minijogos",icon:a.jsx(Fl,{size:16}),color:"text-emerald-400 border-stone-700 bg-stone-900"},{floor:100,title:"Protocolo de Comando de Titãs",description:"Acesso total à autoridade suprema contra monstros cósmicos.",effect:"+20% Dano Adicional contra Chefes Mundiais (World Boss)",category:"Combate",icon:a.jsx(Is,{size:16}),color:"text-red-400 border-red-800 bg-red-950"}],zu=({floor:i,isUnlocked:e=!0})=>{const t=ad(i,e),{scalars:n}=t,s=ss.filter(l=>i>=l.floor).length,r=ss.length,o=ss.find(l=>i<l.floor);return a.jsxs("div",{className:"flex flex-col gap-5 tabular-nums text-stone-300",children:[a.jsxs("div",{className:"bg-stone-900 border border-stone-700 rounded p-4 flex flex-col gap-3",children:[a.jsxs("div",{className:"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-stone-700 pb-2",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx(cu,{size:18,className:"text-stone-200"}),a.jsxs("h3",{className:"text-xs md:text-sm font-bold text-stone-200",children:["Escalares Contínuos Globais (Andar ",i,"/100)"]})]}),a.jsx("span",{className:"text-[10px] text-stone-300 font-bold bg-stone-950 px-2 py-0.5 rounded border border-stone-700",children:"Crescimento Passivo por Profundidade"})]}),a.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-3",children:[a.jsxs("div",{className:"bg-stone-950 border border-red-800 p-3 rounded flex flex-col gap-1.5",children:[a.jsxs("div",{className:"flex justify-between items-center text-[10px] text-red-400 font-bold",children:[a.jsx("span",{children:"Dano Elemental Global"}),a.jsxs("span",{className:"text-xs text-red-300 font-bold",children:["+",(n.globalElementalDamage*100).toFixed(2),"%"]})]}),a.jsx("div",{className:"w-full bg-red-950 h-2 rounded overflow-hidden border border-red-800 p-0.5",children:a.jsx("div",{className:"bg-red-600 h-full rounded transition-all duration-300",style:{width:`${Math.min(100,n.globalElementalDamage/.25*100)}%`}})}),a.jsx("span",{className:"text-[10px] text-red-400",children:"Máximo: +25.0% no Andar 100"})]}),a.jsxs("div",{className:"bg-stone-950 border border-stone-700 p-3 rounded flex flex-col gap-1.5",children:[a.jsxs("div",{className:"flex justify-between items-center text-[10px] text-stone-200 font-bold",children:[a.jsx("span",{children:"Velocidade Industrial"}),a.jsxs("span",{className:"text-xs text-stone-200 font-bold",children:["+",(n.industrialSpeed*100).toFixed(2),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-900 h-2 rounded overflow-hidden border border-stone-700 p-0.5",children:a.jsx("div",{className:"bg-amber-600 h-full rounded transition-all duration-300",style:{width:`${Math.min(100,n.industrialSpeed/.5*100)}%`}})}),a.jsx("span",{className:"text-[10px] text-stone-300",children:"Máximo: +50.0% no Andar 100"})]}),a.jsxs("div",{className:"bg-stone-950 border border-stone-700 p-3 rounded flex flex-col gap-1.5",children:[a.jsxs("div",{className:"flex justify-between items-center text-[10px] text-yellow-400 font-bold",children:[a.jsx("span",{children:"Ouro Offline Passivo"}),a.jsxs("span",{className:"text-xs text-yellow-400 font-bold",children:["+",(n.offlineGoldBonus*100).toFixed(2),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-900 h-2 rounded overflow-hidden border border-stone-700 p-0.5",children:a.jsx("div",{className:"bg-yellow-400 h-full rounded transition-all duration-300",style:{width:`${Math.min(100,n.offlineGoldBonus/.3*100)}%`}})}),a.jsx("span",{className:"text-[10px] text-yellow-400",children:"Máximo: +30.0% no Andar 100"})]})]})]}),a.jsxs("div",{className:"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx(du,{size:18,className:"text-stone-200"}),a.jsxs("h3",{className:"text-xs md:text-sm font-bold text-stone-200",children:["Marcos de Exploração Liminar (",s,"/",r," Desbloqueados)"]})]}),o&&a.jsxs("div",{className:"bg-stone-900 border border-stone-700 px-3 py-1 rounded flex items-center gap-2 text-[10px]",children:[a.jsx("span",{className:"text-stone-200 font-bold",children:"Próximo Marco:"}),a.jsxs("span",{className:"text-stone-200 font-bold",children:["Andar ",o.floor]}),a.jsxs("span",{className:"text-stone-300",children:["(",o.title,")"]})]})]}),a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[55vh] overflow-y-auto custom-scroll pr-1",children:ss.map(l=>{const c=i>=l.floor;return a.jsxs("div",{className:`rounded border-2 p-3.5 flex flex-col justify-between gap-3 transition-colors ${c?"border-stone-700 bg-stone-900":"border-stone-700 bg-stone-950 opacity-60"}`,children:[a.jsxs("div",{className:"flex justify-between items-start gap-2",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("div",{className:`p-1.5 rounded border ${c?"border-emerald-600 bg-stone-900 text-emerald-400":"border-stone-700 bg-stone-950 text-stone-400"}`,children:l.icon}),a.jsxs("div",{children:[a.jsx("h4",{className:`text-xs font-bold ${c?"text-emerald-400":"text-stone-400"}`,children:l.title}),a.jsx("span",{className:"text-[10px] text-stone-300 font-semibold",children:l.category})]})]}),a.jsxs("span",{className:`text-[10px] font-bold px-1.5 py-0.5 rounded border flex items-center gap-1 ${c?"bg-stone-900 text-emerald-400 border-emerald-600":"bg-stone-950 text-stone-400 border-stone-700"}`,children:[c?a.jsx(Kn,{size:10}):a.jsx(dn,{size:10}),"Andar ",l.floor]})]}),a.jsx("p",{className:"text-[10px] text-stone-300 leading-relaxed min-h-[32px]",children:l.description}),a.jsxs("div",{className:`p-2 rounded border text-[10px] font-bold flex items-center gap-1.5 ${c?"bg-stone-950 border-stone-700 text-emerald-400":"bg-stone-950 border-stone-700 text-stone-400"}`,children:[a.jsx(Si,{size:11,className:c?"text-emerald-400 flex-shrink-0":"text-stone-400 flex-shrink-0"}),a.jsx("span",{children:l.effect})]})]},l.floor)})})]})};const Ca="188",Gu=0,bo=1,ku=2,Us=1,Hu=2,ki=3,Zn=0,Ft=1,ln=2,bi=0,Vi=1,Mo=2,So=3,Eo=4,ju=5,xi=100,Vu=101,Wu=102,Xu=103,qu=104,$u=200,Yu=201,Ku=202,Zu=203,Hl=204,jl=205,Ju=206,Qu=207,eh=208,th=209,nh=210,ih=211,sh=212,rh=213,ah=214,Hr=0,jr=1,Vr=2,qi=3,Wr=4,Xr=5,qr=6,$r=7,Vl=0,oh=1,lh=2,Tn=0,Wl=1,Xl=2,ql=3,La=4,$l=5,Yl=6,Kl=7,Zl=300,zn=301,Jn=302,Fs=303,Os=304,Yr=1e3,En=1001,Kr=1002,_t=1003,lr=1004,yo=1005,Ut=1006,ch=1007,Ei=1008,Ht=1009,Jl=1010,Ql=1011,$i=1012,Pa=1013,hn=1014,Qt=1015,fn=1016,Da=1017,Ia=1018,yi=1020,ec=35902,tc=35899,nc=1021,ic=1022,cn=1023,Rn=1026,bn=1027,sc=1028,Ua=1029,Qn=1030,Fa=1031,Oa=1033,Bs=33776,zs=33777,Gs=33778,ks=33779,Zr=35840,Jr=35841,Qr=35842,ea=35843,ta=36196,na=37492,ia=37496,sa=37488,ra=37489,Ws=37490,aa=37491,oa=37808,la=37809,ca=37810,da=37811,ua=37812,ha=37813,fa=37814,pa=37815,ma=37816,xa=37817,ga=37818,_a=37819,va=37820,ba=37821,Ma=36492,Sa=36494,Ea=36495,ya=36283,Ta=36284,Xs=36285,Aa=36286,dh=3200,wa=0,uh=1,Un="",Gt="srgb",qs="srgb-linear",$s="linear",at="srgb",cr=7680,hh=519,fh=512,ph=513,mh=514,rc=515,xh=516,gh=517,ac=518,oc=519,_h=35044,To="300 es",en=2e3,Yi=2001;function vh(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Ki(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function bh(){const i=Ki("canvas");return i.style.display="block",i}const Ao={};function wo(...i){const e="THREE."+i.shift();console.log(e,...i)}function lc(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Be(...i){i=lc(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function rt(...i){i=lc(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function yn(...i){const e=i.join(" ");e in Ao||(Ao[e]=!0,Be(...i))}function Mh(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const Sh={[Hr]:Hr,[Vr]:qr,[Wr]:Wr,[qi]:Xr,[jr]:jr,[qr]:Vr,[$r]:$r,[Xr]:qi};class ti{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}}const Lt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ro=1234567;const Wi=Math.PI/180,Ti=180/Math.PI;function Ri(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Lt[i&255]+Lt[i>>8&255]+Lt[i>>16&255]+Lt[i>>24&255]+"-"+Lt[e&255]+Lt[e>>8&255]+"-"+Lt[e>>16&15|64]+Lt[e>>24&255]+"-"+Lt[t&63|128]+Lt[t>>8&255]+"-"+Lt[t>>16&255]+Lt[t>>24&255]+Lt[n&255]+Lt[n>>8&255]+Lt[n>>16&255]+Lt[n>>24&255]).toLowerCase()}function Ke(i,e,t){return Math.max(e,Math.min(t,i))}function Ba(i,e){return(i%e+e)%e}function Eh(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function yh(i,e,t){return i!==e?(t-i)/(e-i):0}function Xi(i,e,t){return(1-t)*i+t*e}function Th(i,e,t,n){return Xi(i,e,1-Math.exp(-t*n))}function Ah(i,e=1){return e-Math.abs(Ba(i,e*2)-e)}function wh(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Rh(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Nh(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Ch(i,e){return i+Math.random()*(e-i)}function Lh(i){return i*(.5-Math.random())}function Ph(i){i!==void 0&&(Ro=i);let e=Ro+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Dh(i){return i*Wi}function Ih(i){return i*Ti}function Uh(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Fh(i){return Math.pow(2,Math.ceil(Math.log2(i)))}function Ys(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Oh(i,e,t,n,s){const r=Math.cos,o=Math.sin,l=r(t/2),c=o(t/2),d=r((e+n)/2),f=o((e+n)/2),m=r((e-n)/2),h=o((e-n)/2),x=r((n-e)/2),_=o((n-e)/2);switch(s){case"XYX":i.set(l*f,c*m,c*h,l*d);break;case"YZY":i.set(c*h,l*f,c*m,l*d);break;case"ZXZ":i.set(c*m,c*h,l*f,l*d);break;case"XZX":i.set(l*f,c*_,c*x,l*d);break;case"YXY":i.set(c*x,l*f,c*_,l*d);break;case"ZYZ":i.set(c*_,c*x,l*f,l*d);break;default:Be("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function za(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function cc(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=za(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function dc(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=za(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}const jt={DEG2RAD:Wi,RAD2DEG:Ti,generateUUID:Ri,clamp:Ke,euclideanModulo:Ba,mapLinear:Eh,inverseLerp:yh,lerp:Xi,damp:Th,pingpong:Ah,smoothstep:wh,smootherstep:Rh,randInt:Nh,randFloat:Ch,randFloatSpread:Lh,seededRandom:Ph,degToRad:Dh,radToDeg:Ih,isPowerOfTwo:Uh,ceilPowerOfTwo:Fh,floorPowerOfTwo:Ys,setQuaternionFromProperEuler:Oh,normalize:dc,denormalize:cc},$a=class $a{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};$a.prototype.isVector2=!0;let qe=$a;class Ni{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,l){let c=n[s+0],d=n[s+1],f=n[s+2],m=n[s+3],h=r[o+0],x=r[o+1],_=r[o+2],y=r[o+3];if(m!==y||c!==h||d!==x||f!==_){let g=c*h+d*x+f*_+m*y;g<0&&(h=-h,x=-x,_=-_,y=-y,g=-g);let p=1-l;if(g<.9995){const T=Math.acos(g),L=Math.sin(T);p=Math.sin(p*T)/L,l=Math.sin(l*T)/L,c=c*p+h*l,d=d*p+x*l,f=f*p+_*l,m=m*p+y*l}else{c=c*p+h*l,d=d*p+x*l,f=f*p+_*l,m=m*p+y*l;const T=1/Math.sqrt(c*c+d*d+f*f+m*m);c*=T,d*=T,f*=T,m*=T}}e[t]=c,e[t+1]=d,e[t+2]=f,e[t+3]=m}static multiplyQuaternionsFlat(e,t,n,s,r,o){const l=n[s],c=n[s+1],d=n[s+2],f=n[s+3],m=r[o],h=r[o+1],x=r[o+2],_=r[o+3];return e[t]=l*_+f*m+c*x-d*h,e[t+1]=c*_+f*h+d*m-l*x,e[t+2]=d*_+f*x+l*h-c*m,e[t+3]=f*_-l*m-c*h-d*x,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,o=e._order,l=Math.cos,c=Math.sin,d=l(n/2),f=l(s/2),m=l(r/2),h=c(n/2),x=c(s/2),_=c(r/2);switch(o){case"XYZ":this._x=h*f*m+d*x*_,this._y=d*x*m-h*f*_,this._z=d*f*_+h*x*m,this._w=d*f*m-h*x*_;break;case"YXZ":this._x=h*f*m+d*x*_,this._y=d*x*m-h*f*_,this._z=d*f*_-h*x*m,this._w=d*f*m+h*x*_;break;case"ZXY":this._x=h*f*m-d*x*_,this._y=d*x*m+h*f*_,this._z=d*f*_+h*x*m,this._w=d*f*m-h*x*_;break;case"ZYX":this._x=h*f*m-d*x*_,this._y=d*x*m+h*f*_,this._z=d*f*_-h*x*m,this._w=d*f*m+h*x*_;break;case"YZX":this._x=h*f*m+d*x*_,this._y=d*x*m+h*f*_,this._z=d*f*_-h*x*m,this._w=d*f*m-h*x*_;break;case"XZY":this._x=h*f*m-d*x*_,this._y=d*x*m-h*f*_,this._z=d*f*_+h*x*m,this._w=d*f*m+h*x*_;break;default:Be("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],l=t[5],c=t[9],d=t[2],f=t[6],m=t[10],h=n+l+m;if(h>0){const x=.5/Math.sqrt(h+1);this._w=.25/x,this._x=(f-c)*x,this._y=(r-d)*x,this._z=(o-s)*x}else if(n>l&&n>m){const x=2*Math.sqrt(1+n-l-m);this._w=(f-c)/x,this._x=.25*x,this._y=(s+o)/x,this._z=(r+d)/x}else if(l>m){const x=2*Math.sqrt(1+l-n-m);this._w=(r-d)/x,this._x=(s+o)/x,this._y=.25*x,this._z=(c+f)/x}else{const x=2*Math.sqrt(1+m-n-l);this._w=(o-s)/x,this._x=(r+d)/x,this._y=(c+f)/x,this._z=.25*x}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ke(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,o=e._w,l=t._x,c=t._y,d=t._z,f=t._w;return this._x=n*f+o*l+s*d-r*c,this._y=s*f+o*c+r*l-n*d,this._z=r*f+o*d+n*c-s*l,this._w=o*f-n*l-s*c-r*d,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,l=this.dot(e);l<0&&(n=-n,s=-s,r=-r,o=-o,l=-l);let c=1-t;if(l<.9995){const d=Math.acos(l),f=Math.sin(d);c=Math.sin(c*d)/f,t=Math.sin(t*d)/f,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Ya=class Ya{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(No.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(No.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,l=e.z,c=e.w,d=2*(o*s-l*n),f=2*(l*t-r*s),m=2*(r*n-o*t);return this.x=t+c*d+o*m-l*f,this.y=n+c*f+l*d-r*m,this.z=s+c*m+r*f-o*d,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,o=t.x,l=t.y,c=t.z;return this.x=s*c-r*l,this.y=r*o-n*c,this.z=n*l-s*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return dr.copy(this).projectOnVector(e),this.sub(dr)}reflect(e){return this.sub(dr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Ya.prototype.isVector3=!0;let W=Ya;const dr=new W,No=new Ni,Ka=class Ka{constructor(e,t,n,s,r,o,l,c,d){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,l,c,d)}set(e,t,n,s,r,o,l,c,d){const f=this.elements;return f[0]=e,f[1]=s,f[2]=l,f[3]=t,f[4]=r,f[5]=c,f[6]=n,f[7]=o,f[8]=d,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],l=n[3],c=n[6],d=n[1],f=n[4],m=n[7],h=n[2],x=n[5],_=n[8],y=s[0],g=s[3],p=s[6],T=s[1],L=s[4],b=s[7],R=s[2],E=s[5],u=s[8];return r[0]=o*y+l*T+c*R,r[3]=o*g+l*L+c*E,r[6]=o*p+l*b+c*u,r[1]=d*y+f*T+m*R,r[4]=d*g+f*L+m*E,r[7]=d*p+f*b+m*u,r[2]=h*y+x*T+_*R,r[5]=h*g+x*L+_*E,r[8]=h*p+x*b+_*u,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],l=e[5],c=e[6],d=e[7],f=e[8];return t*o*f-t*l*d-n*r*f+n*l*c+s*r*d-s*o*c}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],l=e[5],c=e[6],d=e[7],f=e[8],m=f*o-l*d,h=l*c-f*r,x=d*r-o*c,_=t*m+n*h+s*x;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const y=1/_;return e[0]=m*y,e[1]=(s*d-f*n)*y,e[2]=(l*n-s*o)*y,e[3]=h*y,e[4]=(f*t-s*c)*y,e[5]=(s*r-l*t)*y,e[6]=x*y,e[7]=(n*c-d*t)*y,e[8]=(o*t-n*r)*y,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,l){const c=Math.cos(r),d=Math.sin(r);return this.set(n*c,n*d,-n*(c*o+d*l)+o+e,-s*d,s*c,-s*(-d*o+c*l)+l+t,0,0,1),this}scale(e,t){return yn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ur.makeScale(e,t)),this}rotate(e){return yn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ur.makeRotation(-e)),this}translate(e,t){return yn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ur.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Ka.prototype.isMatrix3=!0;let ze=Ka;const ur=new ze,Co=new ze().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Lo=new ze().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bh(){const i={enabled:!0,workingColorSpace:qs,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===at&&(s.r=An(s.r),s.g=An(s.g),s.b=An(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===at&&(s.r=Mi(s.r),s.g=Mi(s.g),s.b=Mi(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Un?$s:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[qs]:{primaries:e,whitePoint:n,transfer:$s,toXYZ:Co,fromXYZ:Lo,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Gt},outputColorSpaceConfig:{drawingBufferColorSpace:Gt}},[Gt]:{primaries:e,whitePoint:n,transfer:at,toXYZ:Co,fromXYZ:Lo,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Gt}}}),i}const Qe=Bh();function An(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Mi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let ii;class zh{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ii===void 0&&(ii=Ki("canvas")),ii.width=e.width,ii.height=e.height;const s=ii.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=ii}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Ki("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=An(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(An(t[n]/255)*255):t[n]=An(t[n]);return{data:t,width:e.width,height:e.height}}else return Be("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Gh=0;class Ga{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Gh++}),this.uuid=Ri(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,l=s.length;o<l;o++)s[o].isDataTexture?r.push(hr(s[o].image)):r.push(hr(s[o]))}else r=hr(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function hr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?zh.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Be("Texture: Unable to serialize Texture."),{})}let kh=0;const fr=new W;class Rt extends ti{constructor(e=Rt.DEFAULT_IMAGE,t=Rt.DEFAULT_MAPPING,n=En,s=En,r=Ut,o=Ei,l=cn,c=Ht,d=Rt.DEFAULT_ANISOTROPY,f=Un){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:kh++}),this.uuid=Ri(),this.name="",this.source=new Ga(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=d,this.format=l,this.internalFormat=null,this.type=c,this.offset=new qe(0,0),this.repeat=new qe(1,1),this.center=new qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ze,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(fr).x}get height(){return this.source.getSize(fr).y}get depth(){return this.source.getSize(fr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){Be(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Be(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Zl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Yr:e.x=e.x-Math.floor(e.x);break;case En:e.x=e.x<0?0:1;break;case Kr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Yr:e.y=e.y-Math.floor(e.y);break;case En:e.y=e.y<0?0:1;break;case Kr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Rt.DEFAULT_IMAGE=null;Rt.DEFAULT_MAPPING=Zl;Rt.DEFAULT_ANISOTROPY=1;const Za=class Za{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=Ke(e.w,-1,1);this.w=2*Math.acos(t);const n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const c=e.elements,d=c[0],f=c[4],m=c[8],h=c[1],x=c[5],_=c[9],y=c[2],g=c[6],p=c[10];if(Math.abs(f-h)<.01&&Math.abs(m-y)<.01&&Math.abs(_-g)<.01){if(Math.abs(f+h)<.1&&Math.abs(m+y)<.1&&Math.abs(_+g)<.1&&Math.abs(d+x+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const L=(d+1)/2,b=(x+1)/2,R=(p+1)/2,E=(f+h)/4,u=(m+y)/4,S=(_+g)/4;return L>b&&L>R?L<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(L),s=E/n,r=u/n):b>R?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=E/s,r=S/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=u/r,s=S/r),this.set(n,s,r,t),this}let T=Math.sqrt((g-_)*(g-_)+(m-y)*(m-y)+(h-f)*(h-f));return Math.abs(T)<.001&&(T=1),this.x=(g-_)/T,this.y=(m-y)/T,this.z=(h-f)/T,this.w=Math.acos((d+x+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this.w=Ke(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this.w=Ke(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Za.prototype.isVector4=!0;let ft=Za;class Hh extends ti{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ut,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ft(0,0,e,t),this.scissorTest=!1,this.viewport=new ft(0,0,e,t),this.textures=[];const s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Rt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:Ut,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){const l=this.textures[r],c=l.images?l.images[0]:l.image;c.width=e,c.height=t,c.depth=n,l.isData3DTexture!==!0&&(l.isArrayTexture=c.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ga(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class un extends Hh{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class uc extends Rt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=_t,this.minFilter=_t,this.wrapR=En,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class jh extends Rt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=_t,this.minFilter=_t,this.wrapR=En,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Qs=class Qs{constructor(e,t,n,s,r,o,l,c,d,f,m,h,x,_,y,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,l,c,d,f,m,h,x,_,y,g)}set(e,t,n,s,r,o,l,c,d,f,m,h,x,_,y,g){const p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=l,p[13]=c,p[2]=d,p[6]=f,p[10]=m,p[14]=h,p[3]=x,p[7]=_,p[11]=y,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Qs().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,s=1/si.setFromMatrixColumn(e,0).length(),r=1/si.setFromMatrixColumn(e,1).length(),o=1/si.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),l=Math.sin(n),c=Math.cos(s),d=Math.sin(s),f=Math.cos(r),m=Math.sin(r);if(e.order==="XYZ"){const h=o*f,x=o*m,_=l*f,y=l*m;t[0]=c*f,t[4]=-c*m,t[8]=d,t[1]=x+_*d,t[5]=h-y*d,t[9]=-l*c,t[2]=y-h*d,t[6]=_+x*d,t[10]=o*c}else if(e.order==="YXZ"){const h=c*f,x=c*m,_=d*f,y=d*m;t[0]=h+y*l,t[4]=_*l-x,t[8]=o*d,t[1]=o*m,t[5]=o*f,t[9]=-l,t[2]=x*l-_,t[6]=y+h*l,t[10]=o*c}else if(e.order==="ZXY"){const h=c*f,x=c*m,_=d*f,y=d*m;t[0]=h-y*l,t[4]=-o*m,t[8]=_+x*l,t[1]=x+_*l,t[5]=o*f,t[9]=y-h*l,t[2]=-o*d,t[6]=l,t[10]=o*c}else if(e.order==="ZYX"){const h=o*f,x=o*m,_=l*f,y=l*m;t[0]=c*f,t[4]=_*d-x,t[8]=h*d+y,t[1]=c*m,t[5]=y*d+h,t[9]=x*d-_,t[2]=-d,t[6]=l*c,t[10]=o*c}else if(e.order==="YZX"){const h=o*c,x=o*d,_=l*c,y=l*d;t[0]=c*f,t[4]=y-h*m,t[8]=_*m+x,t[1]=m,t[5]=o*f,t[9]=-l*f,t[2]=-d*f,t[6]=x*m+_,t[10]=h-y*m}else if(e.order==="XZY"){const h=o*c,x=o*d,_=l*c,y=l*d;t[0]=c*f,t[4]=-m,t[8]=d*f,t[1]=h*m+y,t[5]=o*f,t[9]=x*m-_,t[2]=_*m-x,t[6]=l*f,t[10]=y*m+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Vh,e,Wh)}lookAt(e,t,n){const s=this.elements;return Bt.subVectors(e,t),Bt.lengthSq()===0&&(Bt.z=1),Bt.normalize(),Cn.crossVectors(n,Bt),Cn.lengthSq()===0&&(Math.abs(n.z)===1?Bt.x+=1e-4:Bt.z+=1e-4,Bt.normalize(),Cn.crossVectors(n,Bt)),Cn.normalize(),rs.crossVectors(Bt,Cn),s[0]=Cn.x,s[4]=rs.x,s[8]=Bt.x,s[1]=Cn.y,s[5]=rs.y,s[9]=Bt.y,s[2]=Cn.z,s[6]=rs.z,s[10]=Bt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],l=n[4],c=n[8],d=n[12],f=n[1],m=n[5],h=n[9],x=n[13],_=n[2],y=n[6],g=n[10],p=n[14],T=n[3],L=n[7],b=n[11],R=n[15],E=s[0],u=s[4],S=s[8],D=s[12],w=s[1],N=s[5],B=s[9],I=s[13],O=s[2],V=s[6],$=s[10],X=s[14],te=s[3],z=s[7],K=s[11],le=s[15];return r[0]=o*E+l*w+c*O+d*te,r[4]=o*u+l*N+c*V+d*z,r[8]=o*S+l*B+c*$+d*K,r[12]=o*D+l*I+c*X+d*le,r[1]=f*E+m*w+h*O+x*te,r[5]=f*u+m*N+h*V+x*z,r[9]=f*S+m*B+h*$+x*K,r[13]=f*D+m*I+h*X+x*le,r[2]=_*E+y*w+g*O+p*te,r[6]=_*u+y*N+g*V+p*z,r[10]=_*S+y*B+g*$+p*K,r[14]=_*D+y*I+g*X+p*le,r[3]=T*E+L*w+b*O+R*te,r[7]=T*u+L*N+b*V+R*z,r[11]=T*S+L*B+b*$+R*K,r[15]=T*D+L*I+b*X+R*le,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],l=e[5],c=e[9],d=e[13],f=e[2],m=e[6],h=e[10],x=e[14],_=e[3],y=e[7],g=e[11],p=e[15],T=c*x-d*h,L=l*x-d*m,b=l*h-c*m,R=o*x-d*f,E=o*h-c*f,u=o*m-l*f;return t*(y*T-g*L+p*b)-n*(_*T-g*R+p*E)+s*(_*L-y*R+p*u)-r*(_*b-y*E+g*u)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],l=e[9],c=e[2],d=e[6],f=e[10];return t*(o*f-l*d)-n*(r*f-l*c)+s*(r*d-o*c)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],l=e[5],c=e[6],d=e[7],f=e[8],m=e[9],h=e[10],x=e[11],_=e[12],y=e[13],g=e[14],p=e[15],T=t*l-n*o,L=t*c-s*o,b=t*d-r*o,R=n*c-s*l,E=n*d-r*l,u=s*d-r*c,S=f*y-m*_,D=f*g-h*_,w=f*p-x*_,N=m*g-h*y,B=m*p-x*y,I=h*p-x*g,O=T*I-L*B+b*N+R*w-E*D+u*S;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const V=1/O;return e[0]=(l*I-c*B+d*N)*V,e[1]=(s*B-n*I-r*N)*V,e[2]=(y*u-g*E+p*R)*V,e[3]=(h*E-m*u-x*R)*V,e[4]=(c*w-o*I-d*D)*V,e[5]=(t*I-s*w+r*D)*V,e[6]=(g*b-_*u-p*L)*V,e[7]=(f*u-h*b+x*L)*V,e[8]=(o*B-l*w+d*S)*V,e[9]=(n*w-t*B-r*S)*V,e[10]=(_*E-y*b+p*T)*V,e[11]=(m*b-f*E-x*T)*V,e[12]=(l*D-o*N-c*S)*V,e[13]=(t*N-n*D+s*S)*V,e[14]=(y*L-_*R-g*T)*V,e[15]=(f*R-m*L+h*T)*V,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,l=e.y,c=e.z,d=r*o,f=r*l;return this.set(d*o+n,d*l-s*c,d*c+s*l,0,d*l+s*c,f*l+n,f*c-s*o,0,d*c-s*l,f*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,o=t._y,l=t._z,c=t._w,d=r+r,f=o+o,m=l+l,h=r*d,x=r*f,_=r*m,y=o*f,g=o*m,p=l*m,T=c*d,L=c*f,b=c*m,R=n.x,E=n.y,u=n.z;return s[0]=(1-(y+p))*R,s[1]=(x+b)*R,s[2]=(_-L)*R,s[3]=0,s[4]=(x-b)*E,s[5]=(1-(h+p))*E,s[6]=(g+T)*E,s[7]=0,s[8]=(_+L)*u,s[9]=(g-T)*u,s[10]=(1-(h+y))*u,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=si.set(s[0],s[1],s[2]).length();const l=si.set(s[4],s[5],s[6]).length(),c=si.set(s[8],s[9],s[10]).length();r<0&&(o=-o),$t.copy(this);const d=1/o,f=1/l,m=1/c;return $t.elements[0]*=d,$t.elements[1]*=d,$t.elements[2]*=d,$t.elements[4]*=f,$t.elements[5]*=f,$t.elements[6]*=f,$t.elements[8]*=m,$t.elements[9]*=m,$t.elements[10]*=m,t.setFromRotationMatrix($t),n.x=o,n.y=l,n.z=c,this}makePerspective(e,t,n,s,r,o,l=en,c=!1){const d=this.elements,f=2*r/(t-e),m=2*r/(n-s),h=(t+e)/(t-e),x=(n+s)/(n-s);let _,y;if(c)_=r/(o-r),y=o*r/(o-r);else if(l===en)_=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(l===Yi)_=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return d[0]=f,d[4]=0,d[8]=h,d[12]=0,d[1]=0,d[5]=m,d[9]=x,d[13]=0,d[2]=0,d[6]=0,d[10]=_,d[14]=y,d[3]=0,d[7]=0,d[11]=-1,d[15]=0,this}makeOrthographic(e,t,n,s,r,o,l=en,c=!1){const d=this.elements,f=2/(t-e),m=2/(n-s),h=-(t+e)/(t-e),x=-(n+s)/(n-s);let _,y;if(c)_=1/(o-r),y=o/(o-r);else if(l===en)_=-2/(o-r),y=-(o+r)/(o-r);else if(l===Yi)_=-1/(o-r),y=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return d[0]=f,d[4]=0,d[8]=0,d[12]=h,d[1]=0,d[5]=m,d[9]=0,d[13]=x,d[2]=0,d[6]=0,d[10]=_,d[14]=y,d[3]=0,d[7]=0,d[11]=0,d[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Qs.prototype.isMatrix4=!0;let mt=Qs;const si=new W,$t=new mt,Vh=new W(0,0,0),Wh=new W(1,1,1),Cn=new W,rs=new W,Bt=new W,Po=new mt,Do=new Ni;class Gn{constructor(e=0,t=0,n=0,s=Gn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],o=s[4],l=s[8],c=s[1],d=s[5],f=s[9],m=s[2],h=s[6],x=s[10];switch(t){case"XYZ":this._y=Math.asin(Ke(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,x),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(h,d),this._z=0);break;case"YXZ":this._x=Math.asin(-Ke(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(l,x),this._z=Math.atan2(c,d)):(this._y=Math.atan2(-m,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ke(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-m,x),this._z=Math.atan2(-o,d)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ke(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(h,x),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,d));break;case"YZX":this._z=Math.asin(Ke(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-f,d),this._y=Math.atan2(-m,r)):(this._x=0,this._y=Math.atan2(l,x));break;case"XZY":this._z=Math.asin(-Ke(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,d),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-f,x),this._y=0);break;default:Be("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Po.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Po,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Do.setFromEuler(this),this.setFromQuaternion(Do,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Gn.DEFAULT_ORDER="XYZ";class hc{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Xh=0;const Io=new W,ri=new Ni,pn=new mt,as=new W,Fi=new W,qh=new W,$h=new Ni,Uo=new W(1,0,0),Fo=new W(0,1,0),Oo=new W(0,0,1),Bo={type:"added"},Yh={type:"removed"},ai={type:"childadded",child:null},pr={type:"childremoved",child:null};let mr=!0,xr=!0;class Ot extends ti{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Xh++}),this.uuid=Ri(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ot.DEFAULT_UP.clone();const e=new W,t=new Gn,n=new Ni,s=new W(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new mt},normalMatrix:{value:new ze}}),this.matrix=new mt,this.matrixWorld=new mt,this.matrixAutoUpdate=mr,this.matrixWorldAutoUpdate=xr,this.matrixWorldNeedsUpdate=!1,this.layers=new hc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ri.setFromAxisAngle(e,t),this.quaternion.multiply(ri),this}rotateOnWorldAxis(e,t){return ri.setFromAxisAngle(e,t),this.quaternion.premultiply(ri),this}rotateX(e){return this.rotateOnAxis(Uo,e)}rotateY(e){return this.rotateOnAxis(Fo,e)}rotateZ(e){return this.rotateOnAxis(Oo,e)}translateOnAxis(e,t){return Io.copy(e).applyQuaternion(this.quaternion),this.position.add(Io.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Uo,e)}translateY(e){return this.translateOnAxis(Fo,e)}translateZ(e){return this.translateOnAxis(Oo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(pn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?as.copy(e):as.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Fi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?pn.lookAt(Fi,as,this.up):pn.lookAt(as,Fi,this.up),this.quaternion.setFromRotationMatrix(pn),s&&(pn.extractRotation(s.matrixWorld),ri.setFromRotationMatrix(pn),this.quaternion.premultiply(ri.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(rt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Bo),ai.child=e,this.dispatchEvent(ai),ai.child=null):rt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Yh),pr.child=e,this.dispatchEvent(pr),pr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),pn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),pn.multiply(e.parent.matrixWorld)),e.applyMatrix4(pn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Bo),ai.child=e,this.dispatchEvent(ai),ai.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fi,e,qh),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fi,$h,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const r=this.children;for(let o=0,l=r.length;o<l;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(l=>({...l})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(l,c){return l[c.uuid]===void 0&&(l[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){const c=l.shapes;if(Array.isArray(c))for(let d=0,f=c.length;d<f;d++){const m=c[d];r(e.shapes,m)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const l=[];for(let c=0,d=this.material.length;c<d;c++)l.push(r(e.materials,this.material[c]));s.material=l}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let l=0;l<this.children.length;l++)s.children.push(this.children[l].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let l=0;l<this.animations.length;l++){const c=this.animations[l];s.animations.push(r(e.animations,c))}}if(t){const l=o(e.geometries),c=o(e.materials),d=o(e.textures),f=o(e.images),m=o(e.shapes),h=o(e.skeletons),x=o(e.animations),_=o(e.nodes);l.length>0&&(n.geometries=l),c.length>0&&(n.materials=c),d.length>0&&(n.textures=d),f.length>0&&(n.images=f),m.length>0&&(n.shapes=m),h.length>0&&(n.skeletons=h),x.length>0&&(n.animations=x),_.length>0&&(n.nodes=_)}return n.object=s,n;function o(l){const c=[];for(const d in l){const f=l[d];delete f.metadata,c.push(f)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return yn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),mr}static set DEFAULT_MATRIX_AUTO_UPDATE(e){yn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),mr=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return yn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),xr}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){yn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),xr=e}}Ot.DEFAULT_UP=new W(0,1,0);class Jt extends Ot{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Kh={type:"move"};class gr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Jt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Jt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new W,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new W),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Jt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new W,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new W,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null;const l=this._targetRay,c=this._grip,d=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(d&&e.hand){o=!0;for(const y of e.hand.values()){const g=t.getJointPose(y,n),p=this._getHandJoint(d,y);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}const f=d.joints["index-finger-tip"],m=d.joints["thumb-tip"],h=f.position.distanceTo(m.position),x=.02,_=.005;d.inputState.pinching&&h>x+_?(d.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!d.inputState.pinching&&h<=x-_&&(d.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));l!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(Kh)))}return l!==null&&(l.visible=s!==null),c!==null&&(c.visible=r!==null),d!==null&&(d.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Jt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const fc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Yt={h:0,s:0,l:0},Vn={h:0,s:0,l:0};function _r(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ze{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Gt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Qe.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Qe.workingColorSpace){return this.r=e,this.g=t,this.b=n,Qe.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Qe.workingColorSpace){if(e=Ba(e,1),t=Ke(t,0,1),n=Ke(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=_r(o,r,e+1/3),this.g=_r(o,r,e),this.b=_r(o,r,e-1/3)}return Qe.colorSpaceToWorking(this,s),this}setStyle(e,t=Gt){function n(r){r!==void 0&&parseFloat(r)<1&&Be("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const o=s[1],l=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Be("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Be("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Gt){const n=fc[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Be("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=An(e.r),this.g=An(e.g),this.b=An(e.b),this}copyLinearToSRGB(e){return this.r=Mi(e.r),this.g=Mi(e.g),this.b=Mi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Gt){return Qe.workingToColorSpace(Pt.copy(this),e),Math.round(Ke(Pt.r*255,0,255))*65536+Math.round(Ke(Pt.g*255,0,255))*256+Math.round(Ke(Pt.b*255,0,255))}getHexString(e=Gt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Qe.workingColorSpace){Qe.workingToColorSpace(Pt.copy(this),t);const n=Pt.r,s=Pt.g,r=Pt.b,o=Math.max(n,s,r),l=Math.min(n,s,r);let c,d;const f=(l+o)/2;if(l===o)c=0,d=0;else{const m=o-l;switch(d=f<=.5?m/(o+l):m/(2-o-l),o){case n:c=(s-r)/m+(s<r?6:0);break;case s:c=(r-n)/m+2;break;case r:c=(n-s)/m+4;break}c/=6}return e.h=c,e.s=d,e.l=f,e}getRGB(e,t=Qe.workingColorSpace){return Qe.workingToColorSpace(Pt.copy(this),t),e.r=Pt.r,e.g=Pt.g,e.b=Pt.b,e}getStyle(e=Gt){Qe.workingToColorSpace(Pt.copy(this),e);const t=Pt.r,n=Pt.g,s=Pt.b;return e!==Gt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Yt),this.setHSL(Yt.h+e,Yt.s+t,Yt.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Yt),e.getHSL(Vn),Yt.s===0&&(Yt.h=Vn.h),Vn.s===0&&(Vn.h=Yt.h);const n=Xi(Yt.h,Vn.h,t),s=Xi(Yt.s,Vn.s,t),r=Xi(Yt.l,Vn.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Pt=new Ze;Ze.NAMES=fc;class ka{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ze(e),this.density=t}clone(){return new ka(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Zh extends Ot{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Gn,this.environmentIntensity=1,this.environmentRotation=new Gn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Kt=new W,mn=new W,vr=new W,xn=new W,oi=new W,li=new W,zo=new W,br=new W,Mr=new W,Sr=new W,Er=new ft,yr=new ft,Tr=new ft;class Fn{constructor(e=new W,t=new W,n=new W){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Kt.subVectors(e,t),s.cross(Kt);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Kt.subVectors(s,t),mn.subVectors(n,t),vr.subVectors(e,t);const o=Kt.dot(Kt),l=Kt.dot(mn),c=Kt.dot(vr),d=mn.dot(mn),f=mn.dot(vr),m=o*d-l*l;if(m===0)return r.set(0,0,0),null;const h=1/m,x=(d*c-l*f)*h,_=(o*f-l*c)*h;return r.set(1-x-_,_,x)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,xn)===null?!1:xn.x>=0&&xn.y>=0&&xn.x+xn.y<=1}static getInterpolation(e,t,n,s,r,o,l,c){return this.getBarycoord(e,t,n,s,xn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,xn.x),c.addScaledVector(o,xn.y),c.addScaledVector(l,xn.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return Er.setScalar(0),yr.setScalar(0),Tr.setScalar(0),Er.fromBufferAttribute(e,t),yr.fromBufferAttribute(e,n),Tr.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Er,r.x),o.addScaledVector(yr,r.y),o.addScaledVector(Tr,r.z),o}static isFrontFacing(e,t,n,s){return Kt.subVectors(n,t),mn.subVectors(e,t),Kt.cross(mn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Kt.subVectors(this.c,this.b),mn.subVectors(this.a,this.b),Kt.cross(mn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Fn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Fn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return Fn.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return Fn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Fn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let o,l;oi.subVectors(s,n),li.subVectors(r,n),br.subVectors(e,n);const c=oi.dot(br),d=li.dot(br);if(c<=0&&d<=0)return t.copy(n);Mr.subVectors(e,s);const f=oi.dot(Mr),m=li.dot(Mr);if(f>=0&&m<=f)return t.copy(s);const h=c*m-f*d;if(h<=0&&c>=0&&f<=0&&c-f>0)return o=c/(c-f),t.copy(n).addScaledVector(oi,o);Sr.subVectors(e,r);const x=oi.dot(Sr),_=li.dot(Sr);if(_>=0&&x<=_)return t.copy(r);const y=x*d-c*_;if(y<=0&&d>=0&&_<=0)return l=d/(d-_),t.copy(n).addScaledVector(li,l);const g=f*_-x*m;if(g<=0&&m-f>=0&&x-_>=0)return zo.subVectors(r,s),l=(m-f)/(m-f+(x-_)),t.copy(s).addScaledVector(zo,l);const p=1/(g+y+h);return o=y*p,l=h*p,t.copy(n).addScaledVector(oi,o).addScaledVector(li,l)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Ji{constructor(e=new W(1/0,1/0,1/0),t=new W(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Zt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Zt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Zt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,l=r.count;o<l;o++)e.isMesh===!0?e.getVertexPosition(o,Zt):Zt.fromBufferAttribute(r,o),Zt.applyMatrix4(e.matrixWorld),this.expandByPoint(Zt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),os.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),os.copy(n.boundingBox)),os.applyMatrix4(e.matrixWorld),this.union(os)}const s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Zt),Zt.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Oi),ls.subVectors(this.max,Oi),ci.subVectors(e.a,Oi),di.subVectors(e.b,Oi),ui.subVectors(e.c,Oi),!Ar(Jh,ci,di,ui,ls)))return!1;Ln.subVectors(di,ci),Pn.subVectors(ui,di),Wn.subVectors(ci,ui);let t=[0,-Ln.z,Ln.y,0,-Pn.z,Pn.y,0,-Wn.z,Wn.y,Ln.z,0,-Ln.x,Pn.z,0,-Pn.x,Wn.z,0,-Wn.x,-Ln.y,Ln.x,0,-Pn.y,Pn.x,0,-Wn.y,Wn.x,0];return Ar(t,ci,di,ui,ls)?(cs.crossVectors(Ln,Pn),t=[cs.x,cs.y,cs.z],Ar(t,ci,di,ui,ls)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Zt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Zt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(gn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),gn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),gn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),gn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),gn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),gn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),gn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),gn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(gn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const gn=[new W,new W,new W,new W,new W,new W,new W,new W],Zt=new W,os=new Ji,ci=new W,di=new W,ui=new W,Ln=new W,Pn=new W,Wn=new W,Oi=new W,ls=new W,cs=new W,Xn=new W,Jh=[1,0,0,0,1,0,0,0,1];function Ar(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Xn.fromArray(i,r);const l=s.x*Math.abs(Xn.x)+s.y*Math.abs(Xn.y)+s.z*Math.abs(Xn.z),c=e.dot(Xn),d=t.dot(Xn),f=n.dot(Xn);if(Math.max(-Math.max(c,d,f),Math.min(c,d,f))>l)return!1}return!0}const Mt=new W,ds=new qe;let Qh=0;class Bn extends ti{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Qh++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=_h,this.updateRanges=[],this.gpuType=Qt,this.version=0,this._normalizationScale=e!==void 0?za(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ds.fromBufferAttribute(this,t),ds.applyMatrix3(e),this.setXY(t,ds.x,ds.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyMatrix3(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyMatrix4(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyNormalMatrix(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.transformDirection(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):cc(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):dc(e,this.array)}}class pc extends Bn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class mc extends Bn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class wt extends Bn{constructor(e,t,n){super(new Float32Array(e),t,n)}}const ef=new Ji,Bi=new W,wr=new W;class er{constructor(e=new W,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):ef.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Bi.subVectors(e,this.center);const t=Bi.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Bi,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(wr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Bi.copy(e.center).add(wr)),this.expandByPoint(Bi.copy(e.center).sub(wr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let tf=0;const Vt=new mt,Rr=new Ot,hi=new W,zt=new Ji,zi=new Ji,nn=new W,us=new W,hs=new W;class Wt extends ti{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:tf++}),this.uuid=Ri(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(vh(e)?mc:pc)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new ze().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Vt.makeRotationFromQuaternion(e),this.applyMatrix4(Vt),this}rotateX(e){return Vt.makeRotationX(e),this.applyMatrix4(Vt),this}rotateY(e){return Vt.makeRotationY(e),this.applyMatrix4(Vt),this}rotateZ(e){return Vt.makeRotationZ(e),this.applyMatrix4(Vt),this}translate(e,t,n){return Vt.makeTranslation(e,t,n),this.applyMatrix4(Vt),this}scale(e,t,n){return Vt.makeScale(e,t,n),this.applyMatrix4(Vt),this}lookAt(e){return Rr.lookAt(e),Rr.updateMatrix(),this.applyMatrix4(Rr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hi).negate(),this.translate(hi.x,hi.y,hi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new wt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Be("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ji);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){rt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new W(-1/0,-1/0,-1/0),new W(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];zt.setFromBufferAttribute(r),this.morphTargetsRelative?(us.addVectors(this.boundingBox.min,zt.min),hs.addVectors(this.boundingBox.max,zt.max),this.boundingBox.expandByPoint(us),this.boundingBox.expandByPoint(hs)):(this.boundingBox.expandByPoint(zt.min),this.boundingBox.expandByPoint(zt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&rt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new er);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){rt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new W,1/0);return}if(e){const n=this.boundingSphere.center;if(zt.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){const l=t[r];zi.setFromBufferAttribute(l),this.morphTargetsRelative?(us.addVectors(zt.min,zi.min),hs.addVectors(zt.max,zi.max),zt.expandByPoint(us),zt.expandByPoint(hs)):(zt.expandByPoint(zi.min),zt.expandByPoint(zi.max))}zt.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)nn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(nn));if(t)for(let r=0,o=t.length;r<o;r++){const l=t[r],c=this.morphTargetsRelative;for(let d=0,f=l.count;d<f;d++)nn.fromBufferAttribute(l,d),c&&(hi.fromBufferAttribute(e,d),nn.add(hi)),s=Math.max(s,n.distanceToSquared(nn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&rt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){rt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;let o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Bn(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));const l=[],c=[],d=new Uint8Array(n.count);for(let D=0;D<n.count;D++)l[D]=new W,c[D]=new W;const f=new W,m=new W,h=new W,x=new qe,_=new qe,y=new qe,g=new W,p=new W;function T(D,w,N){d[D]=d[w]=d[N]=1,f.fromBufferAttribute(n,D),m.fromBufferAttribute(n,w),h.fromBufferAttribute(n,N),x.fromBufferAttribute(r,D),_.fromBufferAttribute(r,w),y.fromBufferAttribute(r,N),m.sub(f),h.sub(f),_.sub(x),y.sub(x);const B=1/(_.x*y.y-y.x*_.y);isFinite(B)&&(g.copy(m).multiplyScalar(y.y).addScaledVector(h,-_.y).multiplyScalar(B),p.copy(h).multiplyScalar(_.x).addScaledVector(m,-y.x).multiplyScalar(B),l[D].add(g),l[w].add(g),l[N].add(g),c[D].add(p),c[w].add(p),c[N].add(p))}let L=this.groups;L.length===0&&(L=[{start:0,count:e.count}]);for(let D=0,w=L.length;D<w;++D){const N=L[D],B=N.start,I=N.count;for(let O=B,V=Math.min(e.count,B+I);O<V;O+=3)T(e.getX(O+0),e.getX(O+1),e.getX(O+2))}const b=new W,R=new W,E=new W,u=new W;function S(D){E.fromBufferAttribute(s,D),u.copy(E);const w=l[D];b.copy(w),b.sub(E.multiplyScalar(E.dot(w))).normalize(),b.lengthSq()===0&&(Math.abs(u.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(u,b).normalize()),R.crossVectors(u,w);const B=R.dot(c[D])<0?-1:1;o.setXYZW(D,b.x,b.y,b.z,B)}for(let D=0,w=n.count;D<w;++D)d[D]&&S(D);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Bn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let h=0,x=n.count;h<x;h++)n.setXYZ(h,0,0,0);const s=new W,r=new W,o=new W,l=new W,c=new W,d=new W,f=new W,m=new W;if(e)for(let h=0,x=e.count;h<x;h+=3){const _=e.getX(h+0),y=e.getX(h+1),g=e.getX(h+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,y),o.fromBufferAttribute(t,g),f.subVectors(o,r),m.subVectors(s,r),f.cross(m),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,y),d.fromBufferAttribute(n,g),l.add(f),c.add(f),d.add(f),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(y,c.x,c.y,c.z),n.setXYZ(g,d.x,d.y,d.z)}else for(let h=0,x=t.count;h<x;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),o.fromBufferAttribute(t,h+2),f.subVectors(o,r),m.subVectors(s,r),f.cross(m),n.setXYZ(h+0,f.x,f.y,f.z),n.setXYZ(h+1,f.x,f.y,f.z),n.setXYZ(h+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)nn.fromBufferAttribute(e,t),nn.normalize(),e.setXYZ(t,nn.x,nn.y,nn.z)}toNonIndexed(){function e(l,c){const d=l.array,f=l.itemSize,m=l.normalized,h=new d.constructor(c.length*f);let x=0,_=0;for(let y=0,g=c.length;y<g;y++){l.isInterleavedBufferAttribute?x=c[y]*l.data.stride+l.offset:x=c[y]*f;for(let p=0;p<f;p++)h[_++]=d[x++]}return new Bn(h,f,m)}if(this.index===null)return Be("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Wt,n=this.index.array,s=this.attributes;for(const l in s){const c=s[l],d=e(c,n);t.setAttribute(l,d)}const r=this.morphAttributes;for(const l in r){const c=[],d=r[l];for(let f=0,m=d.length;f<m;f++){const h=d[f],x=e(h,n);c.push(x)}t.morphAttributes[l]=c}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let l=0,c=o.length;l<c;l++){const d=o[l];t.addGroup(d.start,d.count,d.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const c=this.parameters;for(const d in c)c[d]!==void 0&&(e[d]=c[d]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const d=n[c];e.data.attributes[c]=d.toJSON(e.data)}const s={};let r=!1;for(const c in this.morphAttributes){const d=this.morphAttributes[c],f=[];for(let m=0,h=d.length;m<h;m++){const x=d[m];f.push(x.toJSON(e.data))}f.length>0&&(s[c]=f,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const l=this.boundingSphere;return l!==null&&(e.data.boundingSphere=l.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const d in s){const f=s[d];this.setAttribute(d,f.clone(t))}const r=e.morphAttributes;for(const d in r){const f=[],m=r[d];for(let h=0,x=m.length;h<x;h++)f.push(m[h].clone(t));this.morphAttributes[d]=f}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let d=0,f=o.length;d<f;d++){const m=o[d];this.addGroup(m.start,m.count,m.materialIndex)}const l=e.boundingBox;l!==null&&(this.boundingBox=l.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Nr=new W,nf=new W,sf=new ze;class In{constructor(e=new W(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=Nr.subVectors(n,t).cross(nf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const s=e.delta(Nr),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||sf.getNormalMatrix(e),s=this.coplanarPoint(Nr).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let rf=0;class Ci extends ti{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:rf++}),this.uuid=Ri(),this.name="",this.type="Material",this.blending=Vi,this.side=Zn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Hl,this.blendDst=jl,this.blendEquation=xi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=qi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=hh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=cr,this.stencilZFail=cr,this.stencilZPass=cr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){Be(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Be(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const l in r){const c=r[l];delete c.metadata,o.push(c)}return o}if(t){const r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new In().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new qe().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new qe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const _n=new W,Cr=new W,fs=new W,ps=new W;class xc{constructor(e=new W,t=new W(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,_n)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=_n.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(_n.copy(this.origin).addScaledVector(this.direction,t),_n.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Cr.copy(e).add(t).multiplyScalar(.5),fs.copy(t).sub(e).normalize(),ps.copy(this.origin).sub(Cr);const r=e.distanceTo(t)*.5,o=-this.direction.dot(fs),l=ps.dot(this.direction),c=-ps.dot(fs),d=ps.lengthSq(),f=Math.abs(1-o*o);let m,h,x,_;if(f>0)if(m=o*c-l,h=o*l-c,_=r*f,m>=0)if(h>=-_)if(h<=_){const y=1/f;m*=y,h*=y,x=m*(m+o*h+2*l)+h*(o*m+h+2*c)+d}else h=r,m=Math.max(0,-(o*h+l)),x=-m*m+h*(h+2*c)+d;else h=-r,m=Math.max(0,-(o*h+l)),x=-m*m+h*(h+2*c)+d;else h<=-_?(m=Math.max(0,-(-o*r+l)),h=m>0?-r:Math.min(Math.max(-r,-c),r),x=-m*m+h*(h+2*c)+d):h<=_?(m=0,h=Math.min(Math.max(-r,-c),r),x=h*(h+2*c)+d):(m=Math.max(0,-(o*r+l)),h=m>0?r:Math.min(Math.max(-r,-c),r),x=-m*m+h*(h+2*c)+d);else h=o>0?-r:r,m=Math.max(0,-(o*h+l)),x=-m*m+h*(h+2*c)+d;return n&&n.copy(this.origin).addScaledVector(this.direction,m),s&&s.copy(Cr).addScaledVector(fs,h),x}intersectSphere(e,t){if(e.radius<0)return null;_n.subVectors(e.center,this.origin);const n=_n.dot(this.direction),s=_n.dot(_n)-n*n,r=e.radius*e.radius;if(s>r)return null;const o=Math.sqrt(r-s),l=n-o,c=n+o;return c<0?null:l<0?this.at(c,t):this.at(l,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,l,c;const d=1/this.direction.x,f=1/this.direction.y,m=1/this.direction.z,h=this.origin;return d>=0?(n=(e.min.x-h.x)*d,s=(e.max.x-h.x)*d):(n=(e.max.x-h.x)*d,s=(e.min.x-h.x)*d),f>=0?(r=(e.min.y-h.y)*f,o=(e.max.y-h.y)*f):(r=(e.max.y-h.y)*f,o=(e.min.y-h.y)*f),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),m>=0?(l=(e.min.z-h.z)*m,c=(e.max.z-h.z)*m):(l=(e.max.z-h.z)*m,c=(e.min.z-h.z)*m),n>c||l>s)||((l>n||n!==n)&&(n=l),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,_n)!==null}intersectTriangle(e,t,n,s,r){const o=this.origin,l=this.direction,c=l.x,d=l.y,f=l.z,m=e.x-o.x,h=e.y-o.y,x=e.z-o.z,_=t.x-o.x,y=t.y-o.y,g=t.z-o.z,p=n.x-o.x,T=n.y-o.y,L=n.z-o.z,b=Math.abs(c),R=Math.abs(d),E=Math.abs(f);let u,S,D,w,N,B,I,O,V,$,X,te;if(b>=R&&b>=E?(D=c,B=m,V=_,te=p,c>=0?(u=d,S=f,w=h,N=x,I=y,O=g,$=T,X=L):(u=f,S=d,w=x,N=h,I=g,O=y,$=L,X=T)):R>=E?(D=d,B=h,V=y,te=T,d>=0?(u=f,S=c,w=x,N=m,I=g,O=_,$=L,X=p):(u=c,S=f,w=m,N=x,I=_,O=g,$=p,X=L)):(D=f,B=x,V=g,te=L,f>=0?(u=c,S=d,w=m,N=h,I=_,O=y,$=p,X=T):(u=d,S=c,w=h,N=m,I=y,O=_,$=T,X=p)),D===0)return null;const z=u/D,K=S/D,le=1/D,_e=w-z*B,Ge=N-K*B,Z=I-z*V,de=O-K*V,be=$-z*te,Ae=X-K*te,ue=be*de-Ae*Z,Ce=_e*Ae-Ge*be,tt=Z*Ge-de*_e;if(s){if(ue<0||Ce<0||tt<0)return null}else if((ue<0||Ce<0||tt<0)&&(ue>0||Ce>0||tt>0))return null;const Ee=ue+Ce+tt;if(Ee===0)return null;const He=le*(ue*B+Ce*V+tt*te);return(Ee>0?He<0:He>0)?null:this.at(He/Ee,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class gi extends Ci{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Gn,this.combine=Vl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Go=new mt,qn=new xc,ms=new er,ko=new W,xs=new W,gs=new W,_s=new W,Ho=new W,jo=new W,Vo=new W,vs=new qe,bs=new qe,Ms=new qe,Lr=new ft,Ss=new ft,Wo=new W,Es=new W;class ct extends Ot{constructor(e=new Wt,t=new gi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){const s=this.geometry,r=s.attributes[e],o=s.morphAttributes[e],l=s.morphTargetsRelative;n.fromBufferAttribute(r,t);const c=this.morphTargetInfluences;if(o&&c){Ss.setScalar(0);for(let d=0,f=o.length;d<f;d++){const m=c[d];m!==0&&(Lr.fromBufferAttribute(o[d],t),l?Ss.addScaledVector(Lr,m):Ss.addScaledVector(Lr.sub(n),m))}n.add(Ss)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ms.copy(n.boundingSphere),ms.applyMatrix4(r),qn.copy(e.ray).recast(e.near),!(ms.containsPoint(qn.origin)===!1&&(qn.intersectSphere(ms,ko)===null||qn.origin.distanceToSquared(ko)>(e.far-e.near)**2))&&(Go.copy(r).invert(),qn.copy(e.ray).applyMatrix4(Go),!(n.boundingBox!==null&&qn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,qn)))}_computeIntersections(e,t,n){let s;const r=this.geometry,o=this.material,l=r.index,c=r.attributes.position,d=r.attributes.uv,f=r.attributes.uv1,m=r.attributes.normal,h=r.groups,x=r.drawRange;if(l!==null)if(Array.isArray(o))for(let _=0,y=h.length;_<y;_++){const g=h[_],p=o[g.materialIndex],T=Math.max(g.start,x.start),L=Math.min(l.count,Math.min(g.start+g.count,x.start+x.count));for(let b=T,R=L;b<R;b+=3){const E=l.getX(b),u=l.getX(b+1),S=l.getX(b+2);s=ys(this,p,e,n,d,f,m,E,u,S),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const _=Math.max(0,x.start),y=Math.min(l.count,x.start+x.count);for(let g=_,p=y;g<p;g+=3){const T=l.getX(g),L=l.getX(g+1),b=l.getX(g+2);s=ys(this,o,e,n,d,f,m,T,L,b),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let _=0,y=h.length;_<y;_++){const g=h[_],p=o[g.materialIndex],T=Math.max(g.start,x.start),L=Math.min(c.count,Math.min(g.start+g.count,x.start+x.count));for(let b=T,R=L;b<R;b+=3){const E=b,u=b+1,S=b+2;s=ys(this,p,e,n,d,f,m,E,u,S),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const _=Math.max(0,x.start),y=Math.min(c.count,x.start+x.count);for(let g=_,p=y;g<p;g+=3){const T=g,L=g+1,b=g+2;s=ys(this,o,e,n,d,f,m,T,L,b),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}}function af(i,e,t,n,s,r,o,l){let c;if(e.side===Ft?c=n.intersectTriangle(o,r,s,!0,l):c=n.intersectTriangle(s,r,o,e.side===Zn,l),c===null)return null;Es.copy(l),Es.applyMatrix4(i.matrixWorld);const d=t.ray.origin.distanceTo(Es);return d<t.near||d>t.far?null:{distance:d,point:Es.clone(),object:i}}function ys(i,e,t,n,s,r,o,l,c,d){i.getVertexAttribute("position",l,xs),i.getVertexAttribute("position",c,gs),i.getVertexAttribute("position",d,_s);const f=af(i,e,t,n,xs,gs,_s,Wo);if(f){const m=new W;Fn.getBarycoord(Wo,xs,gs,_s,m),s&&(i.getVertexAttribute("uv",l,vs),i.getVertexAttribute("uv",c,bs),i.getVertexAttribute("uv",d,Ms),f.uv=new qe().addScaledVector(vs,m.x).addScaledVector(bs,m.y).addScaledVector(Ms,m.z)),r&&(i.getVertexAttribute("uv1",l,vs),i.getVertexAttribute("uv1",c,bs),i.getVertexAttribute("uv1",d,Ms),f.uv1=new qe().addScaledVector(vs,m.x).addScaledVector(bs,m.y).addScaledVector(Ms,m.z)),o&&(i.getVertexAttribute("normal",l,Ho),i.getVertexAttribute("normal",c,jo),i.getVertexAttribute("normal",d,Vo),f.normal=new W().addScaledVector(Ho,m.x).addScaledVector(jo,m.y).addScaledVector(Vo,m.z),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));const h={a:l,b:c,c:d,normal:new W,materialIndex:0};Fn.getNormal(xs,gs,_s,h.normal),f.face=h,f.barycoord=m}return f}class of extends Rt{constructor(e=null,t=1,n=1,s,r,o,l,c,d=_t,f=_t,m,h){super(null,o,l,c,d,f,s,r,m,h),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const $n=new er,lf=new qe(.5,.5),Ts=new W;class Zi{constructor(e=new In,t=new In,n=new In,s=new In,r=new In,o=new In){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){const l=this.planes;return l[0].copy(e),l[1].copy(t),l[2].copy(n),l[3].copy(s),l[4].copy(r),l[5].copy(o),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=en,n=!1){const s=this.planes,r=e.elements,o=r[0],l=r[1],c=r[2],d=r[3],f=r[4],m=r[5],h=r[6],x=r[7],_=r[8],y=r[9],g=r[10],p=r[11],T=r[12],L=r[13],b=r[14],R=r[15];if(s[0].setComponents(d-o,x-f,p-_,R-T).normalize(),s[1].setComponents(d+o,x+f,p+_,R+T).normalize(),s[2].setComponents(d+l,x+m,p+y,R+L).normalize(),s[3].setComponents(d-l,x-m,p-y,R-L).normalize(),n)s[4].setComponents(c,h,g,b).normalize(),s[5].setComponents(d-c,x-h,p-g,R-b).normalize();else if(s[4].setComponents(d-c,x-h,p-g,R-b).normalize(),t===en)s[5].setComponents(d+c,x+h,p+g,R+b).normalize();else if(t===Yi)s[5].setComponents(c,h,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),$n.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),$n.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere($n)}intersectsSprite(e){$n.center.set(0,0,0);const t=lf.distanceTo(e.center);return $n.radius=.7071067811865476+t,$n.applyMatrix4(e.matrixWorld),this.intersectsSphere($n)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(Ts.x=s.normal.x>0?e.max.x:e.min.x,Ts.y=s.normal.y>0?e.max.y:e.min.y,Ts.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ts)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Xo=new mt;class Ha{constructor(){this.coordinateSystem=en,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];Xo.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Zi),n[s].setFromProjectionMatrix(Xo,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Zi),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new Ha().copy(this)}}class gc extends Ci{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ze(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const qo=new mt,Ra=new xc,As=new er,ws=new W;class cf extends Ot{constructor(e=new Wt,t=new gc){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),As.copy(n.boundingSphere),As.applyMatrix4(s),As.radius+=r,e.ray.intersectsSphere(As)===!1)return;qo.copy(s).invert(),Ra.copy(e.ray).applyMatrix4(qo);const l=r/s.getMaxScaleOnAxis(),c=l*l,d=n.index,m=n.attributes.position;if(d!==null){const h=Math.max(0,o.start),x=Math.min(d.count,o.start+o.count);for(let _=h,y=x;_<y;_++){const g=d.getX(_);ws.fromBufferAttribute(m,g),$o(ws,g,c,s,e,t,this)}}else{const h=Math.max(0,o.start),x=Math.min(m.count,o.start+o.count);for(let _=h,y=x;_<y;_++)ws.fromBufferAttribute(m,_),$o(ws,_,c,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}}function $o(i,e,t,n,s,r,o){const l=Ra.distanceSqToPoint(i);if(l<t){const c=new W;Ra.closestPointToPoint(i,c),c.applyMatrix4(n);const d=s.ray.origin.distanceTo(c);if(d<s.near||d>s.far)return;r.push({distance:d,distanceToRay:Math.sqrt(l),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}class _c extends Rt{constructor(e=[],t=zn,n,s,r,o,l,c,d,f){super(e,t,n,s,r,o,l,c,d,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class df extends Rt{constructor(e,t,n,s,r,o,l,c,d){super(e,t,n,s,r,o,l,c,d),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ai extends Rt{constructor(e,t,n=hn,s,r,o,l=_t,c=_t,d,f=Rn,m=1){if(f!==Rn&&f!==bn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const h={width:e,height:t,depth:m};super(h,s,r,o,l,c,f,n,d),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ga(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class vc extends Ai{constructor(e,t=hn,n=zn,s,r,o=_t,l=_t,c,d=Rn){const f={width:e,height:e,depth:1},m=[f,f,f,f,f,f];super(e,e,t,n,s,r,o,l,c,d),this.image=m,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class bc extends Rt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class wn extends Wt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const l=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],d=[],f=[],m=[];let h=0,x=0;_("z","y","x",-1,-1,n,t,e,o,r,0),_("z","y","x",1,-1,n,t,-e,o,r,1),_("x","z","y",1,1,e,n,t,s,o,2),_("x","z","y",1,-1,e,n,-t,s,o,3),_("x","y","z",1,-1,e,t,n,s,r,4),_("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new wt(d,3)),this.setAttribute("normal",new wt(f,3)),this.setAttribute("uv",new wt(m,2));function _(y,g,p,T,L,b,R,E,u,S,D){const w=b/u,N=R/S,B=b/2,I=R/2,O=E/2,V=u+1,$=S+1;let X=0,te=0;const z=new W;for(let K=0;K<$;K++){const le=K*N-I;for(let _e=0;_e<V;_e++){const Ge=_e*w-B;z[y]=Ge*T,z[g]=le*L,z[p]=O,d.push(z.x,z.y,z.z),z[y]=0,z[g]=0,z[p]=E>0?1:-1,f.push(z.x,z.y,z.z),m.push(_e/u),m.push(1-K/S),X+=1}}for(let K=0;K<S;K++)for(let le=0;le<u;le++){const _e=h+le+V*K,Ge=h+le+V*(K+1),Z=h+(le+1)+V*(K+1),de=h+(le+1)+V*K;c.push(_e,Ge,de),c.push(Ge,Z,de),te+=6}l.addGroup(x,te,D),x+=te,h+=X}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new wn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class ja extends Wt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);const r=[],o=[],l=[],c=[],d=new W,f=new qe;o.push(0,0,0),l.push(0,0,1),c.push(.5,.5);for(let m=0,h=3;m<=t;m++,h+=3){const x=n+m/t*s;d.x=e*Math.cos(x),d.y=e*Math.sin(x),o.push(d.x,d.y,d.z),l.push(0,0,1),f.x=(o[h]/e+1)/2,f.y=(o[h+1]/e+1)/2,c.push(f.x,f.y)}for(let m=1;m<=t;m++)r.push(m,m+1,0);this.setIndex(r),this.setAttribute("position",new wt(o,3)),this.setAttribute("normal",new wt(l,3)),this.setAttribute("uv",new wt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ja(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class _i extends Wt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,l=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:l,thetaLength:c};const d=this;s=Math.floor(s),r=Math.floor(r);const f=[],m=[],h=[],x=[];let _=0;const y=[],g=n/2;let p=0;T(),o===!1&&(e>0&&L(!0),t>0&&L(!1)),this.setIndex(f),this.setAttribute("position",new wt(m,3)),this.setAttribute("normal",new wt(h,3)),this.setAttribute("uv",new wt(x,2));function T(){const b=new W,R=new W;let E=0;const u=(t-e)/n;for(let S=0;S<=r;S++){const D=[],w=S/r,N=w*(t-e)+e;for(let B=0;B<=s;B++){const I=B/s,O=I*c+l,V=Math.sin(O),$=Math.cos(O);R.x=N*V,R.y=-w*n+g,R.z=N*$,m.push(R.x,R.y,R.z),b.set(V,u,$).normalize(),h.push(b.x,b.y,b.z),x.push(I,1-w),D.push(_++)}y.push(D)}for(let S=0;S<s;S++)for(let D=0;D<r;D++){const w=y[D][S],N=y[D+1][S],B=y[D+1][S+1],I=y[D][S+1];(e>0||D!==0)&&(f.push(w,N,I),E+=3),(t>0||D!==r-1)&&(f.push(N,B,I),E+=3)}d.addGroup(p,E,0),p+=E}function L(b){const R=_,E=new qe,u=new W;let S=0;const D=b===!0?e:t,w=b===!0?1:-1;for(let B=1;B<=s;B++)m.push(0,g*w,0),h.push(0,w,0),x.push(.5,.5),_++;const N=_;for(let B=0;B<=s;B++){const O=B/s*c+l,V=Math.cos(O),$=Math.sin(O);u.x=D*$,u.y=g*w,u.z=D*V,m.push(u.x,u.y,u.z),h.push(0,w,0),E.x=V*.5+.5,E.y=$*.5*w+.5,x.push(E.x,E.y),_++}for(let B=0;B<s;B++){const I=R+B,O=N+B;b===!0?f.push(O,O+1,I):f.push(O+1,O,I),S+=3}d.addGroup(p,S,b===!0?1:2),p+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new _i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Mn extends Wt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,o=t/2,l=Math.floor(n),c=Math.floor(s),d=l+1,f=c+1,m=e/l,h=t/c,x=[],_=[],y=[],g=[];for(let p=0;p<f;p++){const T=p*h-o;for(let L=0;L<d;L++){const b=L*m-r;_.push(b,-T,0),y.push(0,0,1),g.push(L/l),g.push(1-p/c)}}for(let p=0;p<c;p++)for(let T=0;T<l;T++){const L=T+d*p,b=T+d*(p+1),R=T+1+d*(p+1),E=T+1+d*p;x.push(L,b,E),x.push(b,R,E)}this.setIndex(x),this.setAttribute("position",new wt(_,3)),this.setAttribute("normal",new wt(y,3)),this.setAttribute("uv",new wt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Mn(e.width,e.height,e.widthSegments,e.heightSegments)}}class Ks extends Wt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,l=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:l},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(o+l,Math.PI);let d=0;const f=[],m=new W,h=new W,x=[],_=[],y=[],g=[];for(let p=0;p<=n;p++){const T=[],L=p/n,b=o+L*l,R=e*Math.cos(b),E=Math.sqrt(e*e-R*R);let u=0;p===0&&o===0?u=.5/t:p===n&&c===Math.PI&&(u=-.5/t);for(let S=0;S<=t;S++){const D=S/t,w=s+D*r;m.x=-E*Math.cos(w),m.y=R,m.z=E*Math.sin(w),_.push(m.x,m.y,m.z),h.copy(m).normalize(),y.push(h.x,h.y,h.z),g.push(D+u,1-L),T.push(d++)}f.push(T)}for(let p=0;p<n;p++)for(let T=0;T<t;T++){const L=f[p][T+1],b=f[p][T],R=f[p+1][T],E=f[p+1][T+1];(p!==0||o>0)&&x.push(L,b,E),(p!==n-1||c<Math.PI)&&x.push(b,R,E)}this.setIndex(x),this.setAttribute("position",new wt(_,3)),this.setAttribute("normal",new wt(y,3)),this.setAttribute("uv",new wt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ks(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function wi(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];if(Yo(s))s.isRenderTargetTexture?(Be("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Yo(s[0])){const r=[];for(let o=0,l=s.length;o<l;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function It(i){const e={};for(let t=0;t<i.length;t++){const n=wi(i[t]);for(const s in n)e[s]=n[s]}return e}function Yo(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function uf(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Mc(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Qe.workingColorSpace}const hf={clone:wi,merge:It};var ff=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,pf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ei extends Ci{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ff,this.fragmentShader=pf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=wi(e.uniforms),this.uniformsGroups=uf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Ze().setHex(s.value);break;case"v2":this.uniforms[n].value=new qe().fromArray(s.value);break;case"v3":this.uniforms[n].value=new W().fromArray(s.value);break;case"v4":this.uniforms[n].value=new ft().fromArray(s.value);break;case"m3":this.uniforms[n].value=new ze().fromArray(s.value);break;case"m4":this.uniforms[n].value=new mt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class mf extends ei{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Yn extends Ci{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ze(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=wa,this.normalScale=new qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Gn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class xf extends Ci{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=dh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class gf extends Ci{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const Pr={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(Ko(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!Ko(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Ko(i){try{const e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}class _f{constructor(e,t,n){const s=this;let r=!1,o=0,l=0,c;const d=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(f){l++,r===!1&&s.onStart!==void 0&&s.onStart(f,o,l),r=!0},this.itemEnd=function(f){o++,s.onProgress!==void 0&&s.onProgress(f,o,l),o===l&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return f=f.normalize("NFC"),c?c(f):f},this.setURLModifier=function(f){return c=f,this},this.addHandler=function(f,m){return d.push(f,m),this},this.removeHandler=function(f){const m=d.indexOf(f);return m!==-1&&d.splice(m,2),this},this.getHandler=function(f){for(let m=0,h=d.length;m<h;m+=2){const x=d[m],_=d[m+1];if(x.global&&(x.lastIndex=0),x.test(f))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const vf=new _f;class Va{constructor(e){this.manager=e!==void 0?e:vf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){const n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}}Va.DEFAULT_MATERIAL_NAME="__DEFAULT";const fi=new WeakMap;class bf extends Va{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,o=Pr.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let m=fi.get(o);m===void 0&&(m=[],fi.set(o,m)),m.push({onLoad:t,onError:s})}return o}const l=Ki("img");function c(){f(),t&&t(this);const m=fi.get(this)||[];for(let h=0;h<m.length;h++){const x=m[h];x.onLoad&&x.onLoad(this)}fi.delete(this),r.manager.itemEnd(e)}function d(m){f(),s&&s(m),Pr.remove(`image:${e}`);const h=fi.get(this)||[];for(let x=0;x<h.length;x++){const _=h[x];_.onError&&_.onError(m)}fi.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function f(){l.removeEventListener("load",c,!1),l.removeEventListener("error",d,!1)}return l.addEventListener("load",c,!1),l.addEventListener("error",d,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(l.crossOrigin=this.crossOrigin),Pr.add(`image:${e}`,l),r.manager.itemStart(e),l.fetchPriority=this.priority,l.src=e,l}}class Mf extends Va{constructor(e){super(e)}load(e,t,n,s){const r=new Rt,o=new bf(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(l){r.image=l,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}}class Wa extends Ot{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ze(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}const Dr=new mt,Zo=new W,Jo=new W;class Sc{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new qe(512,512),this.mapType=Ht,this.map=null,this.mapPass=null,this.matrix=new mt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Zi,this._frameExtents=new qe(1,1),this._viewportCount=1,this._viewports=[new ft(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;Zo.setFromMatrixPosition(e.matrixWorld),t.position.copy(Zo),Jo.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Jo),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Dr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Dr,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,o=s?s.z/r.x:1,l=s?s.w/r.y:1,c=s?s.x/r.x:0,d=s?s.y/r.y:0;e.coordinateSystem===Yi||e.reversedDepth?t.set(.5*o,0,0,.5*o+c,0,.5*l,0,.5*l+d,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+c,0,.5*l,0,.5*l+d,0,0,.5,.5,0,0,0,1),t.multiply(Dr)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Rs=new W,Ns=new Ni,sn=new W;class Ec extends Ot{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new mt,this.projectionMatrix=new mt,this.projectionMatrixInverse=new mt,this.coordinateSystem=en,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Rs,Ns,sn),sn.x===1&&sn.y===1&&sn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Rs,Ns,sn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){const s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(Rs,Ns,sn),sn.x===1&&sn.y===1&&sn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Rs,Ns,sn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const Dn=new W,Qo=new qe,el=new qe;class kt extends Ec{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Ti*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Wi*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ti*2*Math.atan(Math.tan(Wi*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Dn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Dn.x,Dn.y).multiplyScalar(-e/Dn.z),Dn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Dn.x,Dn.y).multiplyScalar(-e/Dn.z)}getViewSize(e,t){return this.getViewBounds(e,Qo,el),t.subVectors(el,Qo)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Wi*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,d=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/d,s*=o.width/c,n*=o.height/d}const l=this.filmOffset;l!==0&&(r+=e*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Sf extends Sc{constructor(){super(new kt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){const t=this.camera,n=Ti*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){const e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}}class Ef extends Wa{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.target=new Ot,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Sf}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}}class yf extends Sc{constructor(){super(new kt(90,1,.5,500)),this.isPointLightShadow=!0}}class Tf extends Wa{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new yf}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}}class Af extends Ec{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,o=n+e,l=s+t,c=s-t;if(this.view!==null&&this.view.enabled){const d=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=d*this.view.offsetX,o=r+d*this.view.width,l-=f*this.view.offsetY,c=l-f*this.view.height}this.projectionMatrix.makeOrthographic(r,o,l,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class wf extends Wa{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}const pi=-90,mi=1;class Xa extends Ot{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new kt(pi,mi,e,t);s.layers=this.layers,this.add(s);const r=new kt(pi,mi,e,t);r.layers=this.layers,this.add(r);const o=new kt(pi,mi,e,t);o.layers=this.layers,this.add(o);const l=new kt(pi,mi,e,t);l.layers=this.layers,this.add(l);const c=new kt(pi,mi,e,t);c.layers=this.layers,this.add(c);const d=new kt(pi,mi,e,t);d.layers=this.layers,this.add(d)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,l,c]=t;for(const d of t)this.remove(d);if(e===en)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Yi)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const d of t)this.add(d),d.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,o,l,c,d,f]=this.children,m=e.getRenderTarget(),h=e.getActiveCubeFace(),x=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),n.texture.mipmapsAutoUpdate=y,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,f),e.setRenderTarget(m,h,x),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class Rf extends kt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}class Nf{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Be("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}}function tl(i,e,t,n){const s=Cf(n);switch(t){case nc:return i*e;case sc:return i*e/s.components*s.byteLength;case Ua:return i*e/s.components*s.byteLength;case Qn:return i*e*2/s.components*s.byteLength;case Fa:return i*e*2/s.components*s.byteLength;case ic:return i*e*3/s.components*s.byteLength;case cn:return i*e*4/s.components*s.byteLength;case Oa:return i*e*4/s.components*s.byteLength;case Bs:case zs:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Gs:case ks:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Jr:case ea:return Math.max(i,16)*Math.max(e,8)/4;case Zr:case Qr:return Math.max(i,8)*Math.max(e,8)/2;case ta:case na:case sa:case ra:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ia:case Ws:case aa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case oa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case la:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ca:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case da:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case ua:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case ha:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case fa:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case pa:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ma:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case xa:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case ga:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case _a:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case va:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case ba:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Ma:case Sa:case Ea:return Math.ceil(i/4)*Math.ceil(e/4)*16;case ya:case Ta:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Xs:case Aa:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Cf(i){switch(i){case Ht:case Jl:return{byteLength:1,components:1};case $i:case Ql:case fn:return{byteLength:2,components:1};case Da:case Ia:return{byteLength:2,components:4};case hn:case Pa:case Qt:return{byteLength:4,components:1};case ec:case tc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ca}}));typeof window<"u"&&(window.__THREE__?Be("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ca);function yc(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Lf(i){const e=new WeakMap;function t(c,d){const f=c.array,m=c.usage,h=f.byteLength,x=i.createBuffer();i.bindBuffer(d,x),i.bufferData(d,f,m),c.onUploadCallback();let _;if(f instanceof Float32Array)_=i.FLOAT;else if(typeof Float16Array<"u"&&f instanceof Float16Array)_=i.HALF_FLOAT;else if(f instanceof Uint16Array)_=i.UNSIGNED_SHORT;else if(f instanceof Int16Array)_=i.SHORT;else if(f instanceof Uint32Array)_=i.UNSIGNED_INT;else if(f instanceof Int32Array)_=i.INT;else if(f instanceof Int8Array)_=i.BYTE;else if(f instanceof Uint8Array)_=i.UNSIGNED_BYTE;else if(f instanceof Uint8ClampedArray)_=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+f);return{buffer:x,type:_,bytesPerElement:f.BYTES_PER_ELEMENT,version:c.version,size:h}}function n(c,d,f){const m=d.array,h=d.updateRanges;if(i.bindBuffer(f,c),h.length===0)i.bufferSubData(f,0,m);else{h.sort(s);let x=0;for(let _=1;_<h.length;_++){const y=h[x],g=h[_];g.start<=y.start+y.count+1?y.count=Math.max(y.count,g.start+g.count-y.start):(++x,h[x]=g)}h.length=x+1;for(let _=0,y=h.length;_<y;_++){const g=h[_];i.bufferSubData(f,g.start*m.BYTES_PER_ELEMENT,m,g.start,g.count)}d.clearUpdateRanges()}d.onUploadCallback()}function s(c,d){return c.start-d.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);const d=e.get(c);d&&(i.deleteBuffer(d.buffer),e.delete(c))}function l(c,d){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){const m=e.get(c);(!m||m.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}const f=e.get(c);if(f===void 0)e.set(c,t(c,d));else if(f.version<c.version){if(f.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(f.buffer,c,d),f.version=c.version}}return{get:r,remove:o,update:l}}var Pf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Df=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,If=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Uf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ff=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Of=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Bf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,zf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Gf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,kf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Hf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,jf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Vf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Wf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Xf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,qf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,$f=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Yf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Kf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Zf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Jf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Qf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,ep=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,tp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,np=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,ip=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,sp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,rp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ap=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,op="gl_FragColor = linearToOutputTexel( gl_FragColor );",lp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,cp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,dp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,up=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,hp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,fp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,pp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,mp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,xp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,gp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,_p=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,vp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,bp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Mp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Sp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Ep=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,yp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Tp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ap=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,wp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Rp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Np=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Cp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Lp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Pp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Dp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Ip=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Up=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Fp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Op=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Bp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,zp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Gp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,kp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,jp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Vp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Wp=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Xp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,$p=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Yp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Kp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Zp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Qp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,em=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,tm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,nm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,im=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,sm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,rm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,am=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,om=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,lm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,cm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,um=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,hm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,fm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,pm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,mm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,xm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,gm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,_m=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,vm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,bm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Mm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Sm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Em=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ym=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Tm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Am=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Rm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Nm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Cm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Lm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Pm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Im=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Um=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Fm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Om=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Bm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,zm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Gm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,km=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Hm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Vm=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Wm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Xm=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,$m=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ym=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Km=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Jm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Qm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,e0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,t0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,n0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,i0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,s0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,r0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,a0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,o0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,l0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,c0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,d0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xe={alphahash_fragment:Pf,alphahash_pars_fragment:Df,alphamap_fragment:If,alphamap_pars_fragment:Uf,alphatest_fragment:Ff,alphatest_pars_fragment:Of,aomap_fragment:Bf,aomap_pars_fragment:zf,batching_pars_vertex:Gf,batching_vertex:kf,begin_vertex:Hf,beginnormal_vertex:jf,bsdfs:Vf,iridescence_fragment:Wf,bumpmap_pars_fragment:Xf,clipping_planes_fragment:qf,clipping_planes_pars_fragment:$f,clipping_planes_pars_vertex:Yf,clipping_planes_vertex:Kf,color_fragment:Zf,color_pars_fragment:Jf,color_pars_vertex:Qf,color_vertex:ep,common:tp,defaultnormal_vertex:np,displacementmap_pars_vertex:ip,displacementmap_vertex:sp,emissivemap_fragment:rp,emissivemap_pars_fragment:ap,colorspace_fragment:op,colorspace_pars_fragment:lp,envmap_fragment:cp,envmap_common_pars_fragment:dp,envmap_pars_fragment:up,envmap_pars_vertex:hp,envmap_physical_pars_fragment:Ep,envmap_vertex:fp,fog_vertex:pp,fog_pars_vertex:mp,fog_fragment:xp,fog_pars_fragment:gp,gradientmap_pars_fragment:_p,lightmap_pars_fragment:vp,lights_lambert_fragment:bp,lights_lambert_pars_fragment:Mp,lights_pars_begin:Sp,lights_toon_fragment:yp,lights_toon_pars_fragment:Tp,lights_phong_fragment:Ap,lights_phong_pars_fragment:wp,lights_physical_fragment:Rp,lights_physical_pars_fragment:Np,lights_fragment_begin:Cp,lights_fragment_maps:Lp,lights_fragment_end:Pp,lightprobes_pars_fragment:Dp,logdepthbuf_fragment:Ip,logdepthbuf_pars_fragment:Up,logdepthbuf_pars_vertex:Fp,logdepthbuf_vertex:Op,map_fragment:Bp,map_pars_fragment:zp,map_particle_fragment:Gp,map_particle_pars_fragment:kp,metalnessmap_fragment:Hp,metalnessmap_pars_fragment:jp,morphinstance_vertex:Vp,morphcolor_vertex:Wp,morphnormal_vertex:Xp,morphtarget_pars_vertex:qp,morphtarget_vertex:$p,normal_fragment_begin:Yp,normal_fragment_maps:Kp,normal_pars_fragment:Zp,normal_pars_vertex:Jp,normal_vertex:Qp,normalmap_pars_fragment:em,clearcoat_normal_fragment_begin:tm,clearcoat_normal_fragment_maps:nm,clearcoat_pars_fragment:im,iridescence_pars_fragment:sm,opaque_fragment:rm,packing:am,premultiplied_alpha_fragment:om,project_vertex:lm,dithering_fragment:cm,dithering_pars_fragment:dm,roughnessmap_fragment:um,roughnessmap_pars_fragment:hm,shadowmap_pars_fragment:fm,shadowmap_pars_vertex:pm,shadowmap_vertex:mm,shadowmask_pars_fragment:xm,skinbase_vertex:gm,skinning_pars_vertex:_m,skinning_vertex:vm,skinnormal_vertex:bm,specularmap_fragment:Mm,specularmap_pars_fragment:Sm,tonemapping_fragment:Em,tonemapping_pars_fragment:ym,transmission_fragment:Tm,transmission_pars_fragment:Am,uv_pars_fragment:wm,uv_pars_vertex:Rm,uv_vertex:Nm,worldpos_vertex:Cm,background_vert:Lm,background_frag:Pm,backgroundCube_vert:Dm,backgroundCube_frag:Im,cube_vert:Um,cube_frag:Fm,depth_vert:Om,depth_frag:Bm,distance_vert:zm,distance_frag:Gm,equirect_vert:km,equirect_frag:Hm,linedashed_vert:jm,linedashed_frag:Vm,meshbasic_vert:Wm,meshbasic_frag:Xm,meshlambert_vert:qm,meshlambert_frag:$m,meshmatcap_vert:Ym,meshmatcap_frag:Km,meshnormal_vert:Zm,meshnormal_frag:Jm,meshphong_vert:Qm,meshphong_frag:e0,meshphysical_vert:t0,meshphysical_frag:n0,meshtoon_vert:i0,meshtoon_frag:s0,points_vert:r0,points_frag:a0,shadow_vert:o0,shadow_frag:l0,sprite_vert:c0,sprite_frag:d0};class qa extends un{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new _c(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new wn(5,5,5),r=new ei({name:"CubemapFromEquirect",uniforms:wi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ft,blending:bi});r.uniforms.tEquirect.value=t;const o=new ct(s,r),l=t.minFilter;return t.minFilter===Ei&&(t.minFilter=Ut),new Xa(1,10,this).update(e,o),t.minFilter=l,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}}class Tc{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Xa(1,10,null),this._boxMesh=new ct(new wn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===zn||e.mapping===Jn?(this._cubemapMaterial===null&&(this._cubemapMaterial=il(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=nl(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){const s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;const o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=il(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=nl(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Zs(i,e,t){return new qa(i,{minFilter:Ei,generateMipmaps:e,type:fn,colorSpace:qs,depthBuffer:t})}function Li(i,e,t){return new ei({name:i,uniforms:e,vertexShader:Xe.cube_vert,fragmentShader:t,side:Ft,blending:bi,depthTest:!1,depthWrite:!1})}function nl(i){return Li(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function il(i){return Li(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const u0=256,sl=256,h0=512;class f0{constructor(e){this._cubeMapGenerator=new Tc(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(Ys(6/r),16),u0),l=Math.min(2*o,sl),c=2/l,d=2/o,f=Math.max(Math.sqrt(Math.max(r*r-d*d/3-c*c/6,0)),.25*d);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=Zs(o,!1,!1),n.texture.minFilter=Ut);const m=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=p0());const h=this._blurMaterial.uniforms;return h.envMap.value=m.texture,h.falloff.value=-.5/(f*f),h.level.value=Math.log2(m.width/l),h.sourceSize.value=l,h.radius.value=o>16?Math.ceil(4*f/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===zn||e.mapping===Jn?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Ys(s),sl),h0);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Zs(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function p0(){return Li("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}const ge={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ze}},envmap:{envMap:{value:null},envMapRotation:{value:new ze},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ze},normalScale:{value:new qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0},uvTransform:{value:new ze}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}}},on={basic:{uniforms:It([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:It([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,ge.lights,{emissive:{value:new Ze(0)},envMapIntensity:{value:1}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:It([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,ge.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:It([ge.common,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.roughnessmap,ge.metalnessmap,ge.fog,ge.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:It([ge.common,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.gradientmap,ge.fog,ge.lights,{emissive:{value:new Ze(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:It([ge.common,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:It([ge.points,ge.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:It([ge.common,ge.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:It([ge.common,ge.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:It([ge.common,ge.bumpmap,ge.normalmap,ge.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:It([ge.sprite,ge.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ze}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distance:{uniforms:It([ge.common,ge.displacementmap,{referencePosition:{value:new W},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distance_vert,fragmentShader:Xe.distance_frag},shadow:{uniforms:It([ge.lights,ge.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};on.physical={uniforms:It([on.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ze},clearcoatNormalScale:{value:new qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ze},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ze},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ze},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ze},transmissionSamplerSize:{value:new qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ze},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ze},anisotropyVector:{value:new qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ze}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};const Cs={r:0,b:0,g:0},m0=new mt,Ac=new ze;Ac.set(-1,0,0,0,1,0,0,0,1);function x0(i,e,t,n,s,r){const o=new Ze(0);let l=s===!0?0:1,c,d,f=null,m=0,h=null,x=new WeakMap,_=null;function y(R){let E=R.isScene===!0?R.background:null;if(E&&E.isTexture){const u=E.mapping;(u===zn||u===Jn||u===Fs||u===Os)&&R.backgroundBlurriness>0&&E.isPMREMTexture===!1?E=g(R):E=e.get(E)}return E}function g(R){const E=R.background;let u=x.get(R);u===void 0&&(u={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){u.texture.removeEventListener("dispose",u.onTextureDispose),u.texture=null,u.renderTarget.dispose(),u.renderTarget=null}},x.set(R,u));const S=R.backgroundBlurriness;if(u.texture!==E||u.version!==E.pmremVersion||u.blurriness!==S){const D=E.image;if(!(D&&(E.isCubeTexture===!0?D.length===6&&D.includes(void 0)===!1:D.height>0)))return null;_===null&&(_=new f0(i)),u.renderTarget=_.fromTexture(E,S,u.renderTarget),u.texture!==E&&(u.texture!==null&&u.texture.removeEventListener("dispose",u.onTextureDispose),E.addEventListener("dispose",u.onTextureDispose),u.texture=E),u.version=E.pmremVersion,u.blurriness=S}return u.renderTarget.texture}function p(R){let E=!1;const u=y(R);u===null?L(o,l):u&&u.isColor&&(L(u,1),E=!0);const S=i.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function T(R,E){const u=y(E);u&&u.isCubeTexture?(d===void 0&&(d=new ct(new wn(1,1,1),new ei({name:"BackgroundCubeMaterial",uniforms:wi(on.backgroundCube.uniforms),vertexShader:on.backgroundCube.vertexShader,fragmentShader:on.backgroundCube.fragmentShader,side:Ft,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(S,D,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(d)),d.material.uniforms.envMap.value=u,d.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(m0.makeRotationFromEuler(E.backgroundRotation)).transpose(),u.isRenderTargetTexture===!1&&d.material.uniforms.backgroundRotation.value.premultiply(Ac),d.material.toneMapped=Qe.getTransfer(u.colorSpace)!==at,(f!==u||m!==u.version||h!==i.toneMapping)&&(d.material.needsUpdate=!0,f=u,m=u.version,h=i.toneMapping),d.layers.enableAll(),R.unshift(d,d.geometry,d.material,0,0,null)):u&&u.isTexture&&(c===void 0&&(c=new ct(new Mn(2,2),new ei({name:"BackgroundMaterial",uniforms:wi(on.background.uniforms),vertexShader:on.background.vertexShader,fragmentShader:on.background.fragmentShader,side:Zn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=u,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.toneMapped=Qe.getTransfer(u.colorSpace)!==at,u.matrixAutoUpdate===!0&&u.updateMatrix(),c.material.uniforms.uvTransform.value.copy(u.matrix),(f!==u||m!==u.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,f=u,m=u.version,h=i.toneMapping),c.layers.enableAll(),R.unshift(c,c.geometry,c.material,0,0,null))}function L(R,E){R.getRGB(Cs,Mc(i)),t.buffers.color.setClear(Cs.r,Cs.g,Cs.b,E,r)}function b(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),x=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return o},setClearColor:function(R,E=1){o.set(R),l=E,L(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(R){l=R,L(o,l)},render:p,addToRenderList:T,dispose:b}}function g0(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null);let r=s,o=!1;function l(N,B,I,O,V){let $=!1;const X=m(N,O,I,B);r!==X&&(r=X,d(r.object)),$=x(N,O,I,V),$&&_(N,O,I,V),V!==null&&e.update(V,i.ELEMENT_ARRAY_BUFFER),($||o)&&(o=!1,b(N,B,I,O),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(V).buffer))}function c(){return i.createVertexArray()}function d(N){return i.bindVertexArray(N)}function f(N){return i.deleteVertexArray(N)}function m(N,B,I,O){const V=O.wireframe===!0;let $=n[B.id];$===void 0&&($={},n[B.id]=$);const X=N.isInstancedMesh===!0?N.id:0;let te=$[X];te===void 0&&(te={},$[X]=te);let z=te[I.id];z===void 0&&(z={},te[I.id]=z);let K=z[V];return K===void 0&&(K=h(c()),z[V]=K),K}function h(N){const B=[],I=[],O=[];for(let V=0;V<t;V++)B[V]=0,I[V]=0,O[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:I,attributeDivisors:O,object:N,attributes:{},index:null}}function x(N,B,I,O){const V=r.attributes,$=B.attributes;let X=0;const te=I.getAttributes();for(const z in te)if(te[z].location>=0){const le=V[z];let _e=$[z];if(_e===void 0&&(z==="instanceMatrix"&&N.instanceMatrix&&(_e=N.instanceMatrix),z==="instanceColor"&&N.instanceColor&&(_e=N.instanceColor)),le===void 0||le.attribute!==_e||_e&&le.data!==_e.data)return!0;X++}return r.attributesNum!==X||r.index!==O}function _(N,B,I,O){const V={},$=B.attributes;let X=0;const te=I.getAttributes();for(const z in te)if(te[z].location>=0){let le=$[z];le===void 0&&(z==="instanceMatrix"&&N.instanceMatrix&&(le=N.instanceMatrix),z==="instanceColor"&&N.instanceColor&&(le=N.instanceColor));const _e={};_e.attribute=le,le&&le.data&&(_e.data=le.data),V[z]=_e,X++}r.attributes=V,r.attributesNum=X,r.index=O}function y(){const N=r.newAttributes;for(let B=0,I=N.length;B<I;B++)N[B]=0}function g(N){p(N,0)}function p(N,B){const I=r.newAttributes,O=r.enabledAttributes,V=r.attributeDivisors;I[N]=1,O[N]===0&&(i.enableVertexAttribArray(N),O[N]=1),V[N]!==B&&(i.vertexAttribDivisor(N,B),V[N]=B)}function T(){const N=r.newAttributes,B=r.enabledAttributes;for(let I=0,O=B.length;I<O;I++)B[I]!==N[I]&&(i.disableVertexAttribArray(I),B[I]=0)}function L(N,B,I,O,V,$,X){X===!0?i.vertexAttribIPointer(N,B,I,V,$):i.vertexAttribPointer(N,B,I,O,V,$)}function b(N,B,I,O){y();const V=O.attributes,$=I.getAttributes(),X=B.defaultAttributeValues;for(const te in $){const z=$[te];if(z.location>=0){let K=V[te];if(K===void 0&&(te==="instanceMatrix"&&N.instanceMatrix&&(K=N.instanceMatrix),te==="instanceColor"&&N.instanceColor&&(K=N.instanceColor)),K!==void 0){const le=K.normalized,_e=K.itemSize,Ge=e.get(K);if(Ge===void 0)continue;const Z=Ge.buffer,de=Ge.type,be=Ge.bytesPerElement,Ae=de===i.INT||de===i.UNSIGNED_INT||K.gpuType===Pa;if(K.isInterleavedBufferAttribute){const ue=K.data,Ce=ue.isInterleavedBuffer===!0?ue.stride:ue.itemSize,tt=K.offset;if(ue.isInstancedInterleavedBuffer||ue.isInstancedBufferAttribute){for(let Ee=0;Ee<z.locationSize;Ee++)p(z.location+Ee,ue.meshPerAttribute);N.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=ue.meshPerAttribute*ue.count)}else for(let Ee=0;Ee<z.locationSize;Ee++)g(z.location+Ee);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let Ee=0;Ee<z.locationSize;Ee++)L(z.location+Ee,_e/z.locationSize,de,le,Ce*be,(tt+_e/z.locationSize*Ee)*be,Ae)}else{if(K.isInstancedBufferAttribute){for(let ue=0;ue<z.locationSize;ue++)p(z.location+ue,K.meshPerAttribute);N.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let ue=0;ue<z.locationSize;ue++)g(z.location+ue);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let ue=0;ue<z.locationSize;ue++)L(z.location+ue,_e/z.locationSize,de,le,_e*be,_e/z.locationSize*ue*be,Ae)}}else if(X!==void 0){const le=X[te];if(le!==void 0)switch(le.length){case 2:i.vertexAttrib2fv(z.location,le);break;case 3:i.vertexAttrib3fv(z.location,le);break;case 4:i.vertexAttrib4fv(z.location,le);break;default:i.vertexAttrib1fv(z.location,le)}}}}T()}function R(){D();for(const N in n){const B=n[N];for(const I in B){const O=B[I];for(const V in O){const $=O[V];for(const X in $)f($[X].object),delete $[X];delete O[V]}}delete n[N]}}function E(N){if(n[N.id]===void 0)return;const B=n[N.id];for(const I in B){const O=B[I];for(const V in O){const $=O[V];for(const X in $)f($[X].object),delete $[X];delete O[V]}}delete n[N.id]}function u(N){for(const B in n){const I=n[B];for(const O in I){const V=I[O];if(V[N.id]===void 0)continue;const $=V[N.id];for(const X in $)f($[X].object),delete $[X];delete V[N.id]}}}function S(N){for(const B in n){const I=n[B],O=N.isInstancedMesh===!0?N.id:0,V=I[O];if(V!==void 0){for(const $ in V){const X=V[$];for(const te in X)f(X[te].object),delete X[te];delete V[$]}delete I[O],Object.keys(I).length===0&&delete n[B]}}}function D(){w(),o=!0,r!==s&&(r=s,d(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:l,reset:D,resetDefaultState:w,dispose:R,releaseStatesOfGeometry:E,releaseStatesOfObject:S,releaseStatesOfProgram:u,initAttributes:y,enableAttribute:g,disableUnusedAttributes:T}}function _0(i,e,t){let n;function s(c){n=c}function r(c,d){i.drawArrays(n,c,d),t.update(d,n,1)}function o(c,d,f){f!==0&&(i.drawArraysInstanced(n,c,d,f),t.update(d,n,f))}function l(c,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,d,0,f);let h=0;for(let x=0;x<f;x++)h+=d[x];t.update(h,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=l}function v0(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const u=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(u.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(u){return!(u!==cn&&n.convert(u)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(u){const S=u===fn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(u!==Ht&&u!==Qt&&!S&&n.convert(u)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(u){if(u==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";u="mediump"}return u==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let d=t.precision!==void 0?t.precision:"highp";const f=c(d);f!==d&&(Be("WebGLRenderer:",d,"not supported, using",f,"instead."),d=f);const m=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),h=t.logarithmicDepthBuffer===!0&&m===!1;t.reversedDepthBuffer===!0&&m===!1&&Be("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&m===!0&&Be("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const x=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),T=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),L=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=i.getParameter(i.MAX_SAMPLES),E=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:l,precision:d,logarithmicDepthBuffer:h,reversedDepthBuffer:m,maxTextures:x,maxVertexTextures:_,maxTextureSize:y,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:T,maxVaryings:L,maxFragmentUniforms:b,maxSamples:R,samples:E}}function b0(i){const e=this;let t=null,n=0,s=!1,r=!1;const o=new In,l=new ze,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(m,h){const x=m.length!==0||h||n!==0||s;return s=h,n=m.length,x},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(m,h){t=f(m,h,0)},this.setState=function(m,h,x){const _=m.clippingPlanes,y=m.clipIntersection,g=m.clipShadows,p=i.get(m);if(!s||_===null||_.length===0||r&&!g)r?f(null):d();else{const T=r?0:n,L=T*4;let b=p.clippingState||null;c.value=b,b=f(_,h,L,x);for(let R=0;R!==L;++R)b[R]=t[R];p.clippingState=b,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=T}};function d(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function f(m,h,x,_){const y=m!==null?m.length:0;let g=null;if(y!==0){if(g=c.value,_!==!0||g===null){const p=x+y*4,T=h.matrixWorldInverse;l.getNormalMatrix(T),(g===null||g.length<p)&&(g=new Float32Array(p));for(let L=0,b=x;L!==y;++L,b+=4)o.copy(m[L]).applyMatrix4(T,l),o.normal.toArray(g,b),g[b+3]=o.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,g}}const rl=256,M0=3,S0=20,wc=256,Rc=16,E0=3,y0=new W,T0=new Ze;class Js{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Tc(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){const{size:o=256,position:l=y0}=r,c=this._renderer;this._setSize(o);const d=this._allocateTarget(),f=this._getSourceTarget(!0);t>0&&(f.texture.mipmapsAutoUpdate=!1);const m=c.autoClear,h=c.autoClearColor,x=c.autoClearDepth,_=c.autoClearStencil,y=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,y===null&&(e.background=c.getClearColor(T0));const g=new Xa(n,s,f);return g.position.copy(l),g.update(c,e),c.autoClear=m,c.autoClearColor=h,c.autoClearDepth=x,c.autoClearStencil=_,e.background=y,t>0&&(f.texture.mipmapsAutoUpdate=!0,this._blur(d,t)),this._applyPMREM(d),d}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(rl,Ys(e))}_fromTexture(e,t){e.mapping===zn||e.mapping===Jn?this._setSize(e.image.length===0?rl:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=Zs(e,!1,!1),n=Math.log2(e)-M0;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Zs(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=A0(),this._integrationMaterial=w0());const t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Rc);for(let o=0;o<=n;o++){const l=Js.lodToRoughness(o,n);if(o>n-E0)r.roughness.value=l,this._cubeMapGenerator.render(e,o,this._integrationMaterial);else{const c=l>0?Math.log2(t)+.5*Math.log2(6/(wc*Math.pow(l,4)))+.5:0;s.roughness.value=l,s.lodBias.value=c,this._cubeMapGenerator.render(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=R0());const n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}}function A0(){return Li("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${wc}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function w0(){return Li("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Rc}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function R0(){return Li("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${S0}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function N0(i){let e=new WeakMap,t=new WeakMap,n=null;function s(h,x=!1){return h==null?null:x?o(h):r(h)}function r(h){if(h&&h.isTexture){const x=h.mapping;if(x===Fs||x===Os)if(e.has(h)){const _=e.get(h).texture;return l(_,h.mapping)}else{const _=h.image;if(_&&_.height>0){const y=new qa(_.height);return y.fromEquirectangularTexture(i,h),e.set(h,y),h.addEventListener("dispose",d),l(y.texture,h.mapping)}else return null}}return h}function o(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){const x=h.mapping,_=x===Fs||x===Os,y=x===zn||x===Jn;if(_||y){let g=t.get(h);const p=g!==void 0?g.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==p)return n===null&&(n=new Js(i)),g=_?n.fromEquirectangular(h,g):n.fromCubemap(h,g),g.texture.pmremVersion=h.pmremVersion,t.set(h,g),g.texture;if(g!==void 0)return g.texture;{const T=h.image;return _&&T&&T.height>0||y&&T&&c(T)?(n===null&&(n=new Js(i)),g=_?n.fromEquirectangular(h):n.fromCubemap(h),g.texture.pmremVersion=h.pmremVersion,t.set(h,g),h.addEventListener("dispose",f),g.texture):null}}}return h}function l(h,x){return x===Fs?h.mapping=zn:x===Os&&(h.mapping=Jn),h}function c(h){let x=0;const _=6;for(let y=0;y<_;y++)h[y]!==void 0&&x++;return x===_}function d(h){const x=h.target;x.removeEventListener("dispose",d);const _=e.get(x);_!==void 0&&(e.delete(x),_.dispose())}function f(h){const x=h.target;x.removeEventListener("dispose",f);const _=t.get(x);_!==void 0&&(t.delete(x),_.dispose())}function m(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:m}}function C0(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&yn("WebGLRenderer: "+n+" extension not supported."),s}}}function L0(i,e,t,n){const s={},r=new WeakMap,o=new FinalizationRegistry(_=>delete s[_]);function l(_){c(_.target)}function c(_){_.index!==null&&e.remove(_.index);for(const g in _.attributes)e.remove(_.attributes[g]);_.removeEventListener("dispose",l),delete s[_.id],o.unregister(_);const y=r.get(_);y&&(e.remove(y),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function d(_,y){return s[y.id]!==void 0||(y.addEventListener("dispose",l),s[y.id]=new WeakRef(y),o.register(y,y.id,y),t.memory.geometries++),y}function f(_){const y=_.attributes;for(const g in y)e.update(y[g],i.ARRAY_BUFFER)}function m(_){const y=_.index,g=_.attributes.position;let p=0;if(g===void 0)return;const T=y!==null?y.count:g.count-1,L=g.count>=65535?mc:pc,b=new L(Math.ceil(T/3)*6,1),R=b.array;if(y!==null){const u=y.array;p=y.version;for(let S=0,D=0;S<T;S+=3){const w=u[S+0],N=u[S+1],B=u[S+2];R[D++]=w,R[D++]=N,R[D++]=N,R[D++]=B,R[D++]=B,R[D++]=w}}else{p=g.version;for(let u=0,S=0;u<T;u+=3){const D=u+0,w=u+1,N=u+2;R[S++]=D,R[S++]=w,R[S++]=w,R[S++]=N,R[S++]=N,R[S++]=D}}b.version=p;const E=r.get(_);E&&e.remove(E),r.set(_,b)}function h(_){const y=r.get(_);if(y){const g=_.index;g!==null&&y.version<g.version&&m(_)}else m(_);return r.get(_)}function x(){for(const _ in s){const y=s[_].deref();y!==void 0&&c(y)}}return{get:d,update:f,getWireframeAttribute:h,dispose:x}}function P0(i,e,t){let n;function s(m){n=m}let r,o;function l(m){r=m.type,o=m.bytesPerElement}function c(m,h){i.drawElements(n,h,r,m*o),t.update(h,n,1)}function d(m,h,x){x!==0&&(i.drawElementsInstanced(n,h,r,m*o,x),t.update(h,n,x))}function f(m,h,x){if(x===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,m,0,x);let y=0;for(let g=0;g<x;g++)y+=h[g];t.update(y,n,1)}this.setMode=s,this.setIndex=l,this.render=c,this.renderInstances=d,this.renderMultiDraw=f}function D0(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,l){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=l*(r/3);break;case i.LINES:t.lines+=l*(r/2);break;case i.LINE_STRIP:t.lines+=l*(r-1);break;case i.LINE_LOOP:t.lines+=l*r;break;case i.POINTS:t.points+=l*r;break;default:rt("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function I0(i,e,t){const n=new WeakMap,s=new ft;function r(o,l,c){const d=o.morphTargetInfluences,f=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,m=f!==void 0?f.length:0;let h=n.get(l);if(h===void 0||h.count!==m){let D=function(){u.dispose(),n.delete(l),l.removeEventListener("dispose",D)};h!==void 0&&h.texture.dispose();const x=l.morphAttributes.position!==void 0,_=l.morphAttributes.normal!==void 0,y=l.morphAttributes.color!==void 0,g=l.morphAttributes.position||[],p=l.morphAttributes.normal||[],T=l.morphAttributes.color||[];let L=0;x===!0&&(L=1),_===!0&&(L=2),y===!0&&(L=3);let b=l.attributes.position.count*L,R=1;b>e.maxTextureSize&&(R=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);const E=new Float32Array(b*R*4*m),u=new uc(E,b,R,m);u.type=Qt,u.needsUpdate=!0;const S=L*4;for(let w=0;w<m;w++){const N=g[w],B=p[w],I=T[w],O=b*R*4*w;for(let V=0;V<N.count;V++){const $=V*S;x===!0&&(s.fromBufferAttribute(N,V),E[O+$+0]=s.x,E[O+$+1]=s.y,E[O+$+2]=s.z,E[O+$+3]=0),_===!0&&(s.fromBufferAttribute(B,V),E[O+$+4]=s.x,E[O+$+5]=s.y,E[O+$+6]=s.z,E[O+$+7]=0),y===!0&&(s.fromBufferAttribute(I,V),E[O+$+8]=s.x,E[O+$+9]=s.y,E[O+$+10]=s.z,E[O+$+11]=I.itemSize===4?s.w:1)}}h={count:m,texture:u,size:new qe(b,R)},n.set(l,h),l.addEventListener("dispose",D)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let x=0;for(let y=0;y<d.length;y++)x+=d[y];const _=l.morphTargetsRelative?1:1-x;c.getUniforms().setValue(i,"morphTargetBaseInfluence",_),c.getUniforms().setValue(i,"morphTargetInfluences",d)}c.getUniforms().setValue(i,"morphTargetsTexture",h.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:r}}function U0(i,e,t,n,s){let r=new WeakMap;function o(d){const f=s.render.frame,m=d.geometry,h=e.get(d,m);if(r.get(h)!==f&&(e.update(h),r.set(h,f)),d.isInstancedMesh&&(d.hasEventListener("dispose",c)===!1&&d.addEventListener("dispose",c),r.get(d)!==f&&(t.update(d.instanceMatrix,i.ARRAY_BUFFER),d.instanceColor!==null&&t.update(d.instanceColor,i.ARRAY_BUFFER),r.set(d,f))),d.isSkinnedMesh){const x=d.skeleton;r.get(x)!==f&&(x.update(),r.set(x,f))}return h}function l(){r=new WeakMap}function c(d){const f=d.target;f.removeEventListener("dispose",c),n.releaseStatesOfObject(f),t.remove(f.instanceMatrix),f.instanceColor!==null&&t.remove(f.instanceColor)}return{update:o,dispose:l}}const F0={[Wl]:"LINEAR_TONE_MAPPING",[Xl]:"REINHARD_TONE_MAPPING",[ql]:"CINEON_TONE_MAPPING",[La]:"ACES_FILMIC_TONE_MAPPING",[Yl]:"AGX_TONE_MAPPING",[Kl]:"NEUTRAL_TONE_MAPPING",[$l]:"CUSTOM_TONE_MAPPING"};function O0(i,e,t,n,s,r){const o=new un(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let l=null,c=null,d=null;const f=new Wt;f.setAttribute("position",new wt([-1,3,0,-1,-1,0,3,-1,0],3)),f.setAttribute("uv",new wt([0,2,0,0,2,0],2));const m=new mf({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new ct(f,m),x=new Af(-1,1,1,-1,0,1);let _=null,y=null,g=!1,p,T=null,L=[],b=!1,R=performance.now();this.setSize=function(E,u){o.setSize(E,u),l!==null&&l.setSize(E,u),c!==null&&c.setSize(E,u);for(let S=0;S<L.length;S++){const D=L[S];D.setSize&&D.setSize(E,u)}},this.setEffects=function(E){L=E,b=L.length>0&&L[0].isRenderPass===!0;const u=o.width,S=o.height;L.length>0&&l===null&&(l=new un(u,S,{type:fn,depthBuffer:!1,stencilBuffer:!1}),c=new un(u,S,{type:fn,depthBuffer:!1,stencilBuffer:!1}));const D=s===!0&&L.some(w=>w.needsDepthTexture===!0);D!==(o.depthTexture!==null)&&(D===!0&&d===null&&(d=new Ai(u,S),r===!0&&(d.format=bn,d.type=yi)),o.dispose(),o.depthTexture=D?d:null,o.resolveDepthBuffer=D,o.storeMultisampledDepthBuffer=D);for(let w=0;w<L.length;w++){const N=L[w];N.setSize&&N.setSize(u,S),D&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(d)}},this.begin=function(E,u){if(g||E.toneMapping===Tn&&L.length===0)return!1;if(T=u,u!==null){const S=u.width,D=u.height;(o.width!==S||o.height!==D)&&this.setSize(S,D)}return b===!1&&E.setRenderTarget(o),p=E.toneMapping,E.toneMapping=Tn,!0},this.hasRenderPass=function(){return b},this.end=function(E){E.toneMapping=p,g=!0;const u=performance.now(),S=(u-R)/1e3;R=u;let D=o,w=l;for(let N=0;N<L.length;N++){const B=L[N];B.enabled!==!1&&(B.render(E,w,D,S),B.needsSwap!==!1&&(D=w,w=w===l?c:l))}if(_!==E.outputColorSpace||y!==E.toneMapping){_=E.outputColorSpace,y=E.toneMapping,m.defines={},Qe.getTransfer(_)===at&&(m.defines.SRGB_TRANSFER="");const N=F0[y];N&&(m.defines[N]=""),m.needsUpdate=!0}m.uniforms.tDiffuse.value=D.texture,E.setRenderTarget(T),E.render(h,x),T=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),d!==null&&d.dispose(),f.dispose(),m.dispose()}}const Nc=new Rt,Cc=new Ai(1,1),Lc=new vc(1),Pc=new uc,Dc=new jh,Ic=new _c,al=[],ol=[],ll=new Float32Array(16),cl=new Float32Array(9),dl=new Float32Array(4);function Pi(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=al[s];if(r===void 0&&(r=new Float32Array(s),al[s]=r),e!==0){n.toArray(r,0);for(let o=1,l=0;o!==e;++o)l+=t,i[o].toArray(r,l)}return r}function yt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Tt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function tr(i,e){let t=ol[e];t===void 0&&(t=new Int32Array(e),ol[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function B0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function z0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2fv(this.addr,e),Tt(t,e)}}function G0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(yt(t,e))return;i.uniform3fv(this.addr,e),Tt(t,e)}}function k0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4fv(this.addr,e),Tt(t,e)}}function H0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Tt(t,e)}else{if(yt(t,n))return;dl.set(n),i.uniformMatrix2fv(this.addr,!1,dl),Tt(t,n)}}function j0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Tt(t,e)}else{if(yt(t,n))return;cl.set(n),i.uniformMatrix3fv(this.addr,!1,cl),Tt(t,n)}}function V0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Tt(t,e)}else{if(yt(t,n))return;ll.set(n),i.uniformMatrix4fv(this.addr,!1,ll),Tt(t,n)}}function W0(i,e){const t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function X0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2iv(this.addr,e),Tt(t,e)}}function q0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;i.uniform3iv(this.addr,e),Tt(t,e)}}function $0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4iv(this.addr,e),Tt(t,e)}}function Y0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function K0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2uiv(this.addr,e),Tt(t,e)}}function Z0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;i.uniform3uiv(this.addr,e),Tt(t,e)}}function J0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4uiv(this.addr,e),Tt(t,e)}}function nr(i){return i.version===0&&(i.compareFunction=oc,i.needsUpdate=!0),i}function Q0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=nr(Cc):r=Nc,t.setTexture2D(e||r,s)}function ex(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Dc,s)}function tx(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=nr(Lc):r=Ic,t.setTextureCube(e||r,s)}function nx(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Pc,s)}function ix(i){switch(i){case 5126:return B0;case 35664:return z0;case 35665:return G0;case 35666:return k0;case 35674:return H0;case 35675:return j0;case 35676:return V0;case 5124:case 35670:return W0;case 35667:case 35671:return X0;case 35668:case 35672:return q0;case 35669:case 35673:return $0;case 5125:return Y0;case 36294:return K0;case 36295:return Z0;case 36296:return J0;case 35678:case 36198:case 36298:case 36306:case 35682:return Q0;case 35679:case 36299:case 36307:return ex;case 35680:case 36300:case 36308:case 36293:return tx;case 36289:case 36303:case 36311:case 36292:return nx}}function sx(i,e){i.uniform1fv(this.addr,e)}function rx(i,e){const t=Pi(e,this.size,2);i.uniform2fv(this.addr,t)}function ax(i,e){const t=Pi(e,this.size,3);i.uniform3fv(this.addr,t)}function ox(i,e){const t=Pi(e,this.size,4);i.uniform4fv(this.addr,t)}function lx(i,e){const t=Pi(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function cx(i,e){const t=Pi(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function dx(i,e){const t=Pi(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function ux(i,e){i.uniform1iv(this.addr,e)}function hx(i,e){i.uniform2iv(this.addr,e)}function fx(i,e){i.uniform3iv(this.addr,e)}function px(i,e){i.uniform4iv(this.addr,e)}function mx(i,e){i.uniform1uiv(this.addr,e)}function xx(i,e){i.uniform2uiv(this.addr,e)}function gx(i,e){i.uniform3uiv(this.addr,e)}function _x(i,e){i.uniform4uiv(this.addr,e)}function vx(i,e,t){const n=this.cache,s=e.length,r=tr(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=nr(Cc):o=Nc;for(let l=0;l!==s;++l)t.setTexture2D(e[l]||o,r[l])}function bx(i,e,t){const n=this.cache,s=e.length,r=tr(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Dc,r[o])}function Mx(i,e,t){const n=this.cache,s=e.length,r=tr(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=nr(Lc):o=Ic;for(let l=0;l!==s;++l)t.setTextureCube(e[l]||o,r[l])}function Sx(i,e,t){const n=this.cache,s=e.length,r=tr(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Pc,r[o])}function Ex(i){switch(i){case 5126:return sx;case 35664:return rx;case 35665:return ax;case 35666:return ox;case 35674:return lx;case 35675:return cx;case 35676:return dx;case 5124:case 35670:return ux;case 35667:case 35671:return hx;case 35668:case 35672:return fx;case 35669:case 35673:return px;case 5125:return mx;case 36294:return xx;case 36295:return gx;case 36296:return _x;case 35678:case 36198:case 36298:case 36306:case 35682:return vx;case 35679:case 36299:case 36307:return bx;case 35680:case 36300:case 36308:case 36293:return Mx;case 36289:case 36303:case 36311:case 36292:return Sx}}class yx{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ix(t.type)}}class Tx{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Ex(t.type)}}class Ax{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const l=s[r];l.setValue(e,t[l.id],n)}}}const Ir=/(\w+)(\])?(\[|\.)?/g;function ul(i,e){i.seq.push(e),i.map[e.id]=e}function wx(i,e,t){const n=i.name,s=n.length;for(Ir.lastIndex=0;;){const r=Ir.exec(n),o=Ir.lastIndex;let l=r[1];const c=r[2]==="]",d=r[3];if(c&&(l=l|0),d===void 0||d==="["&&o+2===s){ul(t,d===void 0?new yx(l,i,e):new Tx(l,i,e));break}else{let m=t.map[l];m===void 0&&(m=new Ax(l),ul(t,m)),t=m}}}class Hs{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){const l=e.getActiveUniform(t,o),c=e.getUniformLocation(t,l.name);wx(l,c,this)}const s=[],r=[];for(const o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){const l=t[r],c=n[l.id];c.needsUpdate!==!1&&l.setValue(e,c.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const o=e[s];o.id in t&&n.push(o)}return n}}function hl(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const Rx=37297;let Nx=0;function Cx(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){const l=o+1;n.push(`${l===e?">":" "} ${l}: ${t[o]}`)}return n.join(`
`)}const fl=new ze;function Lx(i){Qe._getMatrix(fl,Qe.workingColorSpace,i);const e=`mat3( ${fl.elements.map(t=>t.toFixed(4))} )`;switch(Qe.getTransfer(i)){case $s:return[e,"LinearTransferOETF"];case at:return[e,"sRGBTransferOETF"];default:return Be("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function pl(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const l=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+Cx(i.getShaderSource(e),l)}else return r}function Px(i,e){const t=Lx(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Dx={[Wl]:"Linear",[Xl]:"Reinhard",[ql]:"Cineon",[La]:"ACESFilmic",[Yl]:"AgX",[Kl]:"Neutral",[$l]:"Custom"};function Ix(i,e){const t=Dx[e];return t===void 0?(Be("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Ls=new W;function Ux(){Qe.getLuminanceCoefficients(Ls);const i=Ls.x.toFixed(4),e=Ls.y.toFixed(4),t=Ls.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Fx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Hi).join(`
`)}function Ox(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Bx(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),o=r.name;let l=1;r.type===i.FLOAT_MAT2&&(l=2),r.type===i.FLOAT_MAT3&&(l=3),r.type===i.FLOAT_MAT4&&(l=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:l}}return t}function Hi(i){return i!==""}function ml(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function xl(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const zx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Na(i){return i.replace(zx,Gx)}function Gx(i,e){const t=Xe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Na(t)}const kx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function gl(i){return i.replace(kx,Hx)}function Hx(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function _l(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const jx={[Us]:"SHADOWMAP_TYPE_PCF",[ki]:"SHADOWMAP_TYPE_VSM"};function Vx(i){return jx[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Wx={[Jn]:"ENVMAP_MODE_REFRACTION"};function Xx(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Wx[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const qx={[Vl]:"ENVMAP_BLENDING_MULTIPLY",[oh]:"ENVMAP_BLENDING_MIX",[lh]:"ENVMAP_BLENDING_ADD"};function $x(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":qx[i.combine]||"ENVMAP_BLENDING_NONE"}function Yx(i,e,t,n){const s=i.getContext(),r=t.defines;let o=t.vertexShader,l=t.fragmentShader;const c=Vx(t),d=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",f=Xx(t),m=$x(t),h=Fx(t),x=Ox(r),_=s.createProgram();let y,g,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(Hi).join(`
`),y.length>0&&(y+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(Hi).join(`
`),g.length>0&&(g+=`
`)):(y=[_l(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+f:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Hi).join(`
`),g=[_l(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.envMap?"#define "+f:"",t.envMap?"#define "+m:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Tn?"#define TONE_MAPPING":"",t.toneMapping!==Tn?Xe.tonemapping_pars_fragment:"",t.toneMapping!==Tn?Ix("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,Px("linearToOutputTexel",t.outputColorSpace),Ux(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Hi).join(`
`)),o=Na(o),o=ml(o,t),o=xl(o,t),l=Na(l),l=ml(l,t),l=xl(l,t),o=gl(o),l=gl(l),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,y=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,g=["#define varying in",t.glslVersion===To?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===To?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);const T=p+y+o,L=p+g+l,b=hl(s,s.VERTEX_SHADER,T),R=hl(s,s.FRAGMENT_SHADER,L);s.attachShader(_,b),s.attachShader(_,R),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function E(w){if(i.debug.checkShaderErrors){const N=s.getProgramInfoLog(_)||"",B=s.getShaderInfoLog(b)||"",I=s.getShaderInfoLog(R)||"",O=N.trim(),V=B.trim(),$=I.trim();let X=!0,te=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(X=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,b,R);else{const z=pl(s,b,"vertex"),K=pl(s,R,"fragment");rt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+O+`
`+z+`
`+K)}else O!==""?Be("WebGLProgram: Program Info Log:",O):(V===""||$==="")&&(te=!1);te&&(w.diagnostics={runnable:X,programLog:O,vertexShader:{log:V,prefix:y},fragmentShader:{log:$,prefix:g}})}s.deleteShader(b),s.deleteShader(R),u=new Hs(s,_),S=Bx(s,_)}let u;this.getUniforms=function(){return u===void 0&&E(this),u};let S;this.getAttributes=function(){return S===void 0&&E(this),S};let D=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=s.getProgramParameter(_,Rx)),D},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Nx++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=b,this.fragmentShader=R,this}let Kx=0;class Zx{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Jx(e),t.set(e,n)),n}}class Jx{constructor(e){this.id=Kx++,this.code=e,this.usedTimes=0}}function Qx(i){return i===Qn||i===Ws||i===Xs}function eg(i,e,t,n,s,r){const o=new hc,l=new Zx,c=new Set,d=[],f=new Map,m=n.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(u){return c.add(u),u===0?"uv":`uv${u}`}function _(u,S,D,w,N,B){const I=w.fog,O=N.geometry,V=u.isMeshStandardMaterial||u.isMeshLambertMaterial||u.isMeshPhongMaterial?w.environment:null,$=u.isMeshStandardMaterial||u.isMeshLambertMaterial&&!u.envMap||u.isMeshPhongMaterial&&!u.envMap,X=e.get(u.envMap||V,$),te=h[u.type];let z=n.precision;u.precision!==null&&(z=n.getMaxPrecision(u.precision),z!==u.precision&&Be("WebGLProgram.getParameters:",u.precision,"not supported, using",z,"instead."));const K=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,le=K!==void 0?K.length:0;let _e=0;O.morphAttributes.position!==void 0&&(_e=1),O.morphAttributes.normal!==void 0&&(_e=2),O.morphAttributes.color!==void 0&&(_e=3);let Ge,Z,de,be;if(te){const xe=on[te];Ge=xe.vertexShader,Z=xe.fragmentShader}else{Ge=u.vertexShader,Z=u.fragmentShader;const xe=l.getVertexShaderStage(u),We=l.getFragmentShaderStage(u);l.update(u,xe,We),de=xe.id,be=We.id}const Ae=i.getRenderTarget(),ue=i.state.buffers.depth.getReversed(),Ce=N.isInstancedMesh===!0,tt=N.isBatchedMesh===!0,Ee=!!u.map,He=!!u.matcap,nt=!!X,Ie=nt&&X.isPMREMTexture===!0,pt=!!u.aoMap,ot=!!u.lightMap,St=!!u.bumpMap&&u.wireframe===!1,it=!!u.normalMap,vt=!!u.displacementMap,xt=!!u.emissiveMap,U=!!u.metalnessMap,Me=!!u.roughnessMap,je=u.anisotropy>0,P=u.clearcoat>0,ut=u.diffuseRoughness>0,ke=u.dispersion>0,Ye=u.retroreflectivity>0,re=u.iridescence>0,Ue=u.sheen>0,we=u.transmission>0,Re=je&&!!u.anisotropyMap,A=P&&!!u.clearcoatMap,v=P&&!!u.clearcoatNormalMap,G=P&&!!u.clearcoatRoughnessMap,ne=ut&&!!u.diffuseRoughnessMap,Q=re&&!!u.iridescenceMap,ce=re&&!!u.iridescenceThicknessMap,ee=Ue&&!!u.sheenColorMap,H=Ue&&!!u.sheenRoughnessMap,Y=!!u.specularMap,ae=!!u.specularColorMap,Se=!!u.specularIntensityMap,C=we&&!!u.transmissionMap,J=we&&!!u.thicknessMap,ie=!!u.gradientMap,oe=!!u.alphaMap,pe=u.alphaTest>0,me=!!u.alphaHash,Fe=!!u.extensions;let se=Tn;u.toneMapped&&(Ae===null||Ae.isXRRenderTarget===!0)&&(se=i.toneMapping);const Ve=Ie?X.isCompressedCubeTexture?X.image[0].mipmaps:X.mipmaps:null,Le={shaderID:te,shaderType:u.type,shaderName:u.name,vertexShader:Ge,fragmentShader:Z,defines:u.defines,customVertexShaderID:de,customFragmentShaderID:be,isRawShaderMaterial:u.isRawShaderMaterial===!0,glslVersion:u.glslVersion,precision:z,batching:tt,batchingColor:tt&&N._colorsTexture!==null,instancing:Ce,instancingColor:Ce&&N.instanceColor!==null,instancingMorph:Ce&&N.morphTexture!==null,outputColorSpace:Ae===null?i.outputColorSpace:Ae.isXRRenderTarget===!0?Ae.texture.colorSpace:Qe.workingColorSpace,alphaToCoverage:!!u.alphaToCoverage,map:Ee,matcap:He,envMap:nt,envMapMode:nt&&X.mapping,envMapPMREM:Ie,envMapMaxLod:Ie?Ve.length-1:null,envMapSize:Ie?Ve[0].width:null,aoMap:pt,lightMap:ot,bumpMap:St,normalMap:it,displacementMap:vt,emissiveMap:xt,normalMapObjectSpace:it&&u.normalMapType===uh,normalMapTangentSpace:it&&u.normalMapType===wa,packedNormalMap:it&&u.normalMapType===wa&&Qx(u.normalMap.format),metalnessMap:U,roughnessMap:Me,anisotropy:je,anisotropyMap:Re,clearcoat:P,clearcoatMap:A,clearcoatNormalMap:v,clearcoatRoughnessMap:G,diffuseRoughness:ut,diffuseRoughnessMap:ne,dispersion:ke,retroreflection:Ye,iridescence:re,iridescenceMap:Q,iridescenceThicknessMap:ce,sheen:Ue,sheenColorMap:ee,sheenRoughnessMap:H,specularMap:Y,specularColorMap:ae,specularIntensityMap:Se,transmission:we,transmissionMap:C,thicknessMap:J,gradientMap:ie,opaque:u.transparent===!1&&u.blending===Vi&&u.alphaToCoverage===!1,alphaMap:oe,alphaTest:pe,alphaHash:me,combine:u.combine,mapUv:Ee&&x(u.map.channel),aoMapUv:pt&&x(u.aoMap.channel),lightMapUv:ot&&x(u.lightMap.channel),bumpMapUv:St&&x(u.bumpMap.channel),normalMapUv:it&&x(u.normalMap.channel),displacementMapUv:vt&&x(u.displacementMap.channel),emissiveMapUv:xt&&x(u.emissiveMap.channel),metalnessMapUv:U&&x(u.metalnessMap.channel),roughnessMapUv:Me&&x(u.roughnessMap.channel),anisotropyMapUv:Re&&x(u.anisotropyMap.channel),clearcoatMapUv:A&&x(u.clearcoatMap.channel),clearcoatNormalMapUv:v&&x(u.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&x(u.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ne&&x(u.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&x(u.iridescenceMap.channel),iridescenceThicknessMapUv:ce&&x(u.iridescenceThicknessMap.channel),sheenColorMapUv:ee&&x(u.sheenColorMap.channel),sheenRoughnessMapUv:H&&x(u.sheenRoughnessMap.channel),specularMapUv:Y&&x(u.specularMap.channel),specularColorMapUv:ae&&x(u.specularColorMap.channel),specularIntensityMapUv:Se&&x(u.specularIntensityMap.channel),transmissionMapUv:C&&x(u.transmissionMap.channel),thicknessMapUv:J&&x(u.thicknessMap.channel),alphaMapUv:oe&&x(u.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(it||je),vertexNormals:!!O.attributes.normal,vertexColors:u.vertexColors,vertexAlphas:u.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!O.attributes.uv&&(Ee||oe),fog:!!I,useFog:u.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:u.wireframe===!1&&(u.flatShading===!0||O.attributes.normal===void 0&&it===!1&&(u.isMeshLambertMaterial||u.isMeshPhongMaterial||u.isMeshStandardMaterial||u.isMeshPhysicalMaterial)),sizeAttenuation:u.sizeAttenuation===!0,logarithmicDepthBuffer:m,reversedDepthBuffer:ue,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:le,morphTextureStride:_e,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(xe=>xe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:u.dithering,shadowMapEnabled:i.shadowMap.enabled&&D.length>0,shadowMapType:i.shadowMap.type,toneMapping:se,decodeVideoTexture:Ee&&u.map.isVideoTexture===!0&&Qe.getTransfer(u.map.colorSpace)===at,decodeVideoTextureEmissive:xt&&u.emissiveMap.isVideoTexture===!0&&Qe.getTransfer(u.emissiveMap.colorSpace)===at,premultipliedAlpha:u.premultipliedAlpha,doubleSided:u.side===ln,flipSided:u.side===Ft,useDepthPacking:u.depthPacking>=0,depthPacking:u.depthPacking||0,index0AttributeName:u.index0AttributeName,extensionClipCullDistance:Fe&&u.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Fe&&u.extensions.multiDraw===!0||tt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:u.customProgramCacheKey()};return Le.vertexUv1s=c.has(1),Le.vertexUv2s=c.has(2),Le.vertexUv3s=c.has(3),c.clear(),Le}function y(u){const S=[];if(u.shaderID?S.push(u.shaderID):(S.push(u.customVertexShaderID),S.push(u.customFragmentShaderID)),u.defines!==void 0)for(const D in u.defines)S.push(D),S.push(u.defines[D]);return u.isRawShaderMaterial===!1&&(g(S,u),p(S,u)),S.push(u.customProgramCacheKey),S.join()}function g(u,S){u.push(S.precision),u.push(S.outputColorSpace),u.push(S.envMapMode),u.push(S.envMapPMREM),u.push(S.envMapMaxLod),u.push(S.envMapSize),u.push(S.mapUv),u.push(S.alphaMapUv),u.push(S.lightMapUv),u.push(S.aoMapUv),u.push(S.bumpMapUv),u.push(S.normalMapUv),u.push(S.displacementMapUv),u.push(S.emissiveMapUv),u.push(S.metalnessMapUv),u.push(S.roughnessMapUv),u.push(S.anisotropyMapUv),u.push(S.clearcoatMapUv),u.push(S.clearcoatNormalMapUv),u.push(S.clearcoatRoughnessMapUv),u.push(S.diffuseRoughnessMapUv),u.push(S.iridescenceMapUv),u.push(S.iridescenceThicknessMapUv),u.push(S.sheenColorMapUv),u.push(S.sheenRoughnessMapUv),u.push(S.specularMapUv),u.push(S.specularColorMapUv),u.push(S.specularIntensityMapUv),u.push(S.transmissionMapUv),u.push(S.thicknessMapUv),u.push(S.combine),u.push(S.fogExp2),u.push(S.sizeAttenuation),u.push(S.morphTargetsCount),u.push(S.numSunLights),u.push(S.numDirLights),u.push(S.numPointLights),u.push(S.numSpotLights),u.push(S.numSpotLightMaps),u.push(S.numHemiLights),u.push(S.numRectAreaLights),u.push(S.numSunLightShadows),u.push(S.numDirLightShadows),u.push(S.numPointLightShadows),u.push(S.numSpotLightShadows),u.push(S.numSpotLightShadowsWithMaps),u.push(S.numLightProbeGrids),u.push(S.shadowMapType),u.push(S.toneMapping),u.push(S.numClippingPlanes),u.push(S.numClipIntersection),u.push(S.depthPacking)}function p(u,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),u.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),u.push(o.mask)}function T(u){const S=h[u.type];let D;if(S){const w=on[S];D=hf.clone(w.uniforms)}else D=u.uniforms;return D}function L(u,S){let D=f.get(S);return D!==void 0?++D.usedTimes:(D=new Yx(i,S,u,s),d.push(D),f.set(S,D)),D}function b(u){if(--u.usedTimes===0){const S=d.indexOf(u);d[S]=d[d.length-1],d.pop(),f.delete(u.cacheKey),u.destroy()}}function R(u){l.remove(u)}function E(){l.dispose()}return{getParameters:_,getProgramCacheKey:y,getUniforms:T,acquireProgram:L,releaseProgram:b,releaseShaderCache:R,programs:d,dispose:E}}function tg(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let l=i.get(o);return l===void 0&&(l={},i.set(o,l)),l}function n(o){i.delete(o)}function s(o,l,c){i.get(o)[l]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function ng(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function vl(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function bl(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(h){let x=0;return h.isInstancedMesh&&(x+=2),h.isSkinnedMesh&&(x+=1),x}function l(h,x,_,y,g,p){let T=i[e];return T===void 0?(T={id:h.id,object:h,geometry:x,material:_,materialVariant:o(h),groupOrder:y,renderOrder:h.renderOrder,z:g,group:p},i[e]=T):(T.id=h.id,T.object=h,T.geometry=x,T.material=_,T.materialVariant=o(h),T.groupOrder=y,T.renderOrder=h.renderOrder,T.z=g,T.group=p),e++,T}function c(h,x,_,y,g,p,T){T.reversedDepth===!0&&(g=-g);const L=l(h,x,_,y,g,p);_.transmission>0?n.push(L):_.transparent===!0?s.push(L):t.push(L)}function d(h,x,_,y,g,p){const T=l(h,x,_,y,g,p);_.transmission>0?n.unshift(T):_.transparent===!0?s.unshift(T):t.unshift(T)}function f(h,x){t.length>1&&t.sort(h||ng),n.length>1&&n.sort(x||vl),s.length>1&&s.sort(x||vl)}function m(){for(let h=e,x=i.length;h<x;h++){const _=i[h];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:d,finish:m,sort:f}}function ig(){let i=new WeakMap;function e(n,s){const r=i.get(n);let o;return r===void 0?(o=new bl,i.set(n,[o])):s>=r.length?(o=new bl,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function sg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new W,color:new Ze};break;case"SpotLight":t={position:new W,direction:new W,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new W,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new W,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":t={color:new Ze,position:new W,halfWidth:new W,halfHeight:new W};break}return i[e.id]=t,t}}}function rg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let ag=0;function og(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function lg(i){const e=new sg,t=rg(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new W,r=new mt,o=new mt;function l(d){let f=0,m=0,h=0,x=0,_=0,y=0,g=0,p=0,T=0,L=0,b=0,R=0,E=0,u=0,S=0,D=0;d.sort(og);for(let N=0,B=d.length;N<B;N++){const I=d[N],O=I.color,V=I.intensity,$=I.distance;let X=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Qn?X=I.shadow.map.texture:X=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)f+=O.r*V,m+=O.g*V,h+=O.b*V;else if(I.isSunLight){const te=e.get(I);if(te.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){const z=I.shadow,K=t.get(I);K.shadowIntensity=z.intensity,K.shadowBias=z.bias,K.shadowNormalBias=z.normalBias,K.shadowRadius=z.radius,K.shadowMapSize.copy(z.mapSize).multiply(z.getFrameExtents()),n.sunShadow[_]=K,n.sunShadowMap[_]=X;const le=z.getViewportCount();for(let _e=0;_e<le;_e++)n.sunShadowMatrix[y+_e]=z.getMatrix(_e),n.sunShadowCascade[y+_e]=z._cascadeData[_e];y+=le,_++}n.sun[x]=te,x++}else if(I.isDirectionalLight){const te=e.get(I);if(te.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){const z=I.shadow,K=t.get(I);K.shadowIntensity=z.intensity,K.shadowBias=z.bias,K.shadowNormalBias=z.normalBias,K.shadowRadius=z.radius,K.shadowMapSize=z.mapSize,n.directionalShadow[g]=K,n.directionalShadowMap[g]=X,n.directionalShadowMatrix[g]=I.shadow.matrix,R++}n.directional[g]=te,g++}else if(I.isSpotLight){const te=e.get(I);te.position.setFromMatrixPosition(I.matrixWorld),te.color.copy(O).multiplyScalar(V),te.distance=$,te.coneCos=Math.cos(I.angle),te.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),te.decay=I.decay,n.spot[T]=te;const z=I.shadow;if(I.map&&(n.spotLightMap[S]=I.map,S++,z.updateMatrices(I),I.castShadow&&D++),n.spotLightMatrix[T]=z.matrix,I.castShadow){const K=t.get(I);K.shadowIntensity=z.intensity,K.shadowBias=z.bias,K.shadowNormalBias=z.normalBias,K.shadowRadius=z.radius,K.shadowMapSize=z.mapSize,n.spotShadow[T]=K,n.spotShadowMap[T]=X,u++}T++}else if(I.isRectAreaLight){const te=e.get(I);te.color.copy(O).multiplyScalar(V),te.halfWidth.set(I.width*.5,0,0),te.halfHeight.set(0,I.height*.5,0),n.rectArea[L]=te,L++}else if(I.isPointLight){const te=e.get(I);if(te.color.copy(I.color).multiplyScalar(I.intensity),te.distance=I.distance,te.decay=I.decay,I.castShadow){const z=I.shadow,K=t.get(I);K.shadowIntensity=z.intensity,K.shadowBias=z.bias,K.shadowNormalBias=z.normalBias,K.shadowRadius=z.radius,K.shadowMapSize=z.mapSize,K.shadowCameraNear=z.camera.near,K.shadowCameraFar=z.camera.far,n.pointShadow[p]=K,n.pointShadowMap[p]=X,n.pointShadowMatrix[p]=I.shadow.matrix,E++}n.point[p]=te,p++}else if(I.isHemisphereLight){const te=e.get(I);te.skyColor.copy(I.color).multiplyScalar(V),te.groundColor.copy(I.groundColor).multiplyScalar(V),n.hemi[b]=te,b++}}L>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ge.LTC_FLOAT_1,n.rectAreaLTC2=ge.LTC_FLOAT_2):(n.rectAreaLTC1=ge.LTC_HALF_1,n.rectAreaLTC2=ge.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=m,n.ambient[2]=h;const w=n.hash;(w.sunLength!==x||w.directionalLength!==g||w.pointLength!==p||w.spotLength!==T||w.rectAreaLength!==L||w.hemiLength!==b||w.numSunShadows!==_||w.numDirectionalShadows!==R||w.numPointShadows!==E||w.numSpotShadows!==u||w.numSpotMaps!==S)&&(n.sun.length=x,n.directional.length=g,n.spot.length=T,n.rectArea.length=L,n.point.length=p,n.hemi.length=b,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=R,n.directionalShadowMap.length=R,n.directionalShadowMatrix.length=R,n.pointShadow.length=E,n.pointShadowMap.length=E,n.pointShadowMatrix.length=E,n.spotShadow.length=u,n.spotShadowMap.length=u,n.spotLightMatrix.length=u+S-D,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=D,w.sunLength=x,w.directionalLength=g,w.pointLength=p,w.spotLength=T,w.rectAreaLength=L,w.hemiLength=b,w.numSunShadows=_,w.numDirectionalShadows=R,w.numPointShadows=E,w.numSpotShadows=u,w.numSpotMaps=S,n.version=ag++)}function c(d,f){let m=0,h=0,x=0,_=0,y=0,g=0;const p=f.matrixWorldInverse;for(let T=0,L=d.length;T<L;T++){const b=d[T];if(b.isSunLight){const R=n.sun[m];R.direction.setFromMatrixPosition(b.matrixWorld),R.direction.transformDirection(p),m++}else if(b.isDirectionalLight){const R=n.directional[h];R.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(p),h++}else if(b.isSpotLight){const R=n.spot[_];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(p),R.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(p),_++}else if(b.isRectAreaLight){const R=n.rectArea[y];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(p),o.identity(),r.copy(b.matrixWorld),r.premultiply(p),o.extractRotation(r),R.halfWidth.set(b.width*.5,0,0),R.halfHeight.set(0,b.height*.5,0),R.halfWidth.applyMatrix4(o),R.halfHeight.applyMatrix4(o),y++}else if(b.isPointLight){const R=n.point[x];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(p),x++}else if(b.isHemisphereLight){const R=n.hemi[g];R.direction.setFromMatrixPosition(b.matrixWorld),R.direction.transformDirection(p),g++}}}return{setup:l,setupView:c,state:n}}function Ml(i){const e=new lg(i),t=[],n=[],s=[];function r(m){f.camera=m,t.length=0,n.length=0,s.length=0}function o(m){m.isLightProbeGrid?s.push(m):t.push(m)}function l(m){n.push(m)}function c(){e.setup(t),s.sort((m,h)=>m.priority-h.priority||m.id-h.id)}function d(m){e.setupView(t,m)}const f={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:f,setupLights:c,setupLightsView:d,pushLight:o,pushShadow:l}}function cg(i){let e=new WeakMap;function t(s,r=0){const o=e.get(s);let l;return o===void 0?(l=new Ml(i),e.set(s,[l])):r>=o.length?(l=new Ml(i),o.push(l)):l=o[r],l}function n(){e=new WeakMap}return{get:t,dispose:n}}const dg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ug=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,hg=[new W(1,0,0),new W(-1,0,0),new W(0,1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1)],fg=[new W(0,-1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1),new W(0,-1,0),new W(0,-1,0)],Sl=new mt,Gi=new W,Ur=new W;function pg(i,e,t){let n=new Zi;const s=new qe,r=new qe,o=new ft,l=new xf,c=new gf,d={},f=t.maxTextureSize,m={[Zn]:Ft,[Ft]:Zn,[ln]:ln},h=new ei({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new qe},radius:{value:4}},vertexShader:dg,fragmentShader:ug}),x=h.clone();x.defines.HORIZONTAL_PASS=1;const _=new Wt;_.setAttribute("position",new Bn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const y=new ct(_,h),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Us;let p=this.type;this.render=function(E,u,S){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;this.type===Hu&&(Be("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Us);const D=i.getRenderTarget(),w=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),B=i.state;B.setBlending(bi),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const I=p!==this.type;I&&u.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(V=>V.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,V=E.length;O<V;O++){const $=E[O],X=$.shadow;if(X===void 0){Be("WebGLShadowMap:",$,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;s.copy(X.mapSize);const te=X.getFrameExtents();s.multiply(te),r.copy(X.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/te.x),s.x=r.x*te.x,X.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/te.y),s.y=r.y*te.y,X.mapSize.y=r.y));const z=i.state.buffers.depth.getReversed();if(X.camera._reversedDepth=z,X.map===null||I===!0){if(X.map!==null&&(X.map.depthTexture!==null&&(X.map.depthTexture.dispose(),X.map.depthTexture=null),X.map.dispose()),this.type===ki){if($.isPointLight){Be("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}X.map=new un(s.x,s.y,{format:Qn,type:fn,minFilter:Ut,magFilter:Ut,generateMipmaps:!1}),X.map.texture.name=$.name+".shadowMap",X.map.depthTexture=new Ai(s.x,s.y,Qt),X.map.depthTexture.name=$.name+".shadowMapDepth",X.map.depthTexture.format=Rn,X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=_t,X.map.depthTexture.magFilter=_t}else $.isPointLight?(X.map=new qa(s.x),X.map.depthTexture=new vc(s.x,hn)):(X.map=new un(s.x,s.y),X.map.depthTexture=new Ai(s.x,s.y,hn)),X.map.depthTexture.name=$.name+".shadowMap",X.map.depthTexture.format=Rn,this.type===Us?(X.map.depthTexture.compareFunction=z?ac:rc,X.map.depthTexture.minFilter=Ut,X.map.depthTexture.magFilter=Ut):(X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=_t,X.map.depthTexture.magFilter=_t);X.camera.updateProjectionMatrix()}X.map.isWebGLCubeRenderTarget!==!0&&(X.map.width!==s.x||X.map.height!==s.y)&&X.map.setSize(s.x,s.y);const K=X.map.isWebGLCubeRenderTarget?6:X.getViewportCount();$.isPointLight!==!0&&X.updateMatrices($,S);const le=(X.camera.layers.mask&4294967294)!==0?X.camera.layers:S.layers;for(let _e=0;_e<K;_e++){const Ge=X.getCamera(_e);if($.isPointLight){const Z=X.camera,de=X.matrix,be=$.distance||Z.far;be!==Z.far&&(Z.far=be,Z.updateProjectionMatrix()),Gi.setFromMatrixPosition($.matrixWorld),Z.position.copy(Gi),Ur.copy(Z.position),Ur.add(hg[_e]),Z.up.copy(fg[_e]),Z.lookAt(Ur),Z.updateMatrixWorld(),de.makeTranslation(-Gi.x,-Gi.y,-Gi.z),Sl.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),X._frustum.setFromProjectionMatrix(Sl,Z.coordinateSystem,Z.reversedDepth)}if(X.map.isWebGLCubeRenderTarget)i.setRenderTarget(X.map,_e),i.clear();else{_e===0&&(i.setRenderTarget(X.map),i.clear());const Z=X.getViewport(_e);o.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),B.viewport(o)}n=X.getFrustum(_e),b(u,S,Ge,$,le,this.type)}X.isPointLightShadow!==!0&&this.type===ki&&T(X,S),X.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(D,w,N)};function T(E,u){const S=e.update(y);h.defines.VSM_SAMPLES!==E.blurSamples&&(h.defines.VSM_SAMPLES=E.blurSamples,x.defines.VSM_SAMPLES=E.blurSamples,h.needsUpdate=!0,x.needsUpdate=!0),E.mapPass===null?E.mapPass=new un(s.x,s.y,{format:Qn,type:fn}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),h.uniforms.shadow_pass.value=E.map.depthTexture,h.uniforms.resolution.value.set(E.map.width,E.map.height),h.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(u,null,S,h,y,null),x.uniforms.shadow_pass.value=E.mapPass.texture,x.uniforms.resolution.value.set(E.map.width,E.map.height),x.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(u,null,S,x,y,null)}function L(E,u,S,D){let w=null;const N=S.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(N!==void 0)w=N;else if(w=S.isPointLight===!0?c:l,i.localClippingEnabled&&u.clipShadows===!0&&Array.isArray(u.clippingPlanes)&&u.clippingPlanes.length!==0||u.displacementMap&&u.displacementScale!==0||u.alphaMap&&u.alphaTest>0||u.map&&u.alphaTest>0||u.alphaToCoverage===!0){const B=w.uuid,I=u.uuid;let O=d[B];O===void 0&&(O={},d[B]=O);let V=O[I];V===void 0&&(V=w.clone(),O[I]=V,u.addEventListener("dispose",R)),w=V}if(w.visible=u.visible,w.wireframe=u.wireframe,D===ki?w.side=u.shadowSide!==null?u.shadowSide:u.side:w.side=u.shadowSide!==null?u.shadowSide:m[u.side],w.alphaMap=u.alphaMap,w.alphaTest=u.alphaToCoverage===!0?.5:u.alphaTest,w.map=u.map,w.clipShadows=u.clipShadows,w.clippingPlanes=u.clippingPlanes,w.clipIntersection=u.clipIntersection,w.displacementMap=u.displacementMap,w.displacementScale=u.displacementScale,w.displacementBias=u.displacementBias,w.wireframeLinewidth=u.wireframeLinewidth,w.linewidth=u.linewidth,S.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const B=i.properties.get(w);B.light=S}return w}function b(E,u,S,D,w,N){if(E.visible===!1)return;if(E.layers.test(w)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&N===ki)&&(!E.frustumCulled||E.intersectsFrustum(n))){E.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,E.matrixWorld);const O=e.update(E),V=E.material;if(Array.isArray(V)){const $=O.groups;for(let X=0,te=$.length;X<te;X++){const z=$[X],K=V[z.materialIndex];if(K&&K.visible){const le=L(E,K,D,N);E.onBeforeShadow(i,E,u,S,O,le,z),i.renderBufferDirect(S,null,O,le,E,z),E.onAfterShadow(i,E,u,S,O,le,z)}}}else if(V.visible){const $=L(E,V,D,N);E.onBeforeShadow(i,E,u,S,O,$,null),i.renderBufferDirect(S,null,O,$,E,null),E.onAfterShadow(i,E,u,S,O,$,null)}}const I=E.children;for(let O=0,V=I.length;O<V;O++)b(I[O],u,S,D,w,N)}function R(E){E.target.removeEventListener("dispose",R);for(const S in d){const D=d[S],w=E.target.uuid;w in D&&(D[w].dispose(),delete D[w])}}}function mg(i,e){function t(){let C=!1;const J=new ft;let ie=null;const oe=new ft(0,0,0,0);return{setMask:function(pe){ie!==pe&&!C&&(i.colorMask(pe,pe,pe,pe),ie=pe)},setLocked:function(pe){C=pe},setClear:function(pe,me,Fe,se,Ve){Ve===!0&&(pe*=se,me*=se,Fe*=se),J.set(pe,me,Fe,se),oe.equals(J)===!1&&(i.clearColor(pe,me,Fe,se),oe.copy(J))},reset:function(){C=!1,ie=null,oe.set(-1,0,0,0)}}}function n(){let C=!1,J=!1,ie=null,oe=null,pe=null;return{setReversed:function(me){if(J!==me){const Fe=e.get("EXT_clip_control");me?Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.ZERO_TO_ONE_EXT):Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.NEGATIVE_ONE_TO_ONE_EXT),J=me;const se=pe;pe=null,this.setClear(se)}},getReversed:function(){return J},setTest:function(me){me?ue(i.DEPTH_TEST):Ce(i.DEPTH_TEST)},setMask:function(me){ie!==me&&!C&&(i.depthMask(me),ie=me)},setFunc:function(me){if(J&&(me=Sh[me]),oe!==me){switch(me){case Hr:i.depthFunc(i.NEVER);break;case jr:i.depthFunc(i.ALWAYS);break;case Vr:i.depthFunc(i.LESS);break;case qi:i.depthFunc(i.LEQUAL);break;case Wr:i.depthFunc(i.EQUAL);break;case Xr:i.depthFunc(i.GEQUAL);break;case qr:i.depthFunc(i.GREATER);break;case $r:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}oe=me}},setLocked:function(me){C=me},setClear:function(me){pe!==me&&(pe=me,J&&(me=1-me),i.clearDepth(me))},reset:function(){C=!1,ie=null,oe=null,pe=null,J=!1}}}function s(){let C=!1,J=null,ie=null,oe=null,pe=null,me=null,Fe=null,se=null,Ve=null;return{setTest:function(Le){C||(Le?ue(i.STENCIL_TEST):Ce(i.STENCIL_TEST))},setMask:function(Le){J!==Le&&!C&&(i.stencilMask(Le),J=Le)},setFunc:function(Le,xe,We){(ie!==Le||oe!==xe||pe!==We)&&(i.stencilFunc(Le,xe,We),ie=Le,oe=xe,pe=We)},setOp:function(Le,xe,We){(me!==Le||Fe!==xe||se!==We)&&(i.stencilOp(Le,xe,We),me=Le,Fe=xe,se=We)},setLocked:function(Le){C=Le},setClear:function(Le){Ve!==Le&&(i.clearStencil(Le),Ve=Le)},reset:function(){C=!1,J=null,ie=null,oe=null,pe=null,me=null,Fe=null,se=null,Ve=null}}}const r=new t,o=new n,l=new s;let c={};const d=new WeakMap;let f={},m={},h={},x=new WeakMap,_=[],y=null,g=!1,p=null,T=null,L=null,b=null,R=null,E=null,u=null,S=new Ze(0,0,0),D=0,w=!1,N=null,B=null,I=null,O=null,V=null;const $=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let X=!1,te=0;const z=i.getParameter(i.VERSION);z.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec(z)[1]),X=te>=1):z.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),X=te>=2);let K=null,le={};const _e=i.getParameter(i.SCISSOR_BOX),Ge=i.getParameter(i.VIEWPORT),Z=new ft().fromArray(_e),de=new ft().fromArray(Ge);function be(C,J,ie,oe){const pe=new Uint8Array(4),me=i.createTexture();i.bindTexture(C,me),i.texParameteri(C,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(C,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Fe=0;Fe<ie;Fe++)C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY?i.texImage3D(J,0,i.RGBA,1,1,oe,0,i.RGBA,i.UNSIGNED_BYTE,pe):i.texImage2D(J+Fe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,pe);return me}const Ae={};Ae[i.TEXTURE_2D]=be(i.TEXTURE_2D,i.TEXTURE_2D,1),Ae[i.TEXTURE_CUBE_MAP]=be(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ae[i.TEXTURE_2D_ARRAY]=be(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ae[i.TEXTURE_3D]=be(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),l.setClear(0),ue(i.DEPTH_TEST),o.setFunc(qi),it(!1),vt(bo),ue(i.CULL_FACE),ot(bi);function ue(C){f[C]!==!0&&(i.enable(C),f[C]=!0)}function Ce(C){f[C]!==!1&&(i.disable(C),f[C]=!1)}function tt(C,J){return C===i.FRAMEBUFFER?h[i.DRAW_FRAMEBUFFER]===J&&h[i.READ_FRAMEBUFFER]===J?!1:(i.bindFramebuffer(i.FRAMEBUFFER,J),h[i.DRAW_FRAMEBUFFER]=J,h[i.READ_FRAMEBUFFER]=J,!0):h[C]===J?!1:(i.bindFramebuffer(C,J),h[C]=J,!0)}function Ee(C){return C===i.FRAMEBUFFER&&(C=i.DRAW_FRAMEBUFFER),h[C]||null}function He(C,J){let ie=_,oe=!1;if(C){ie=x.get(J),ie===void 0&&(ie=[],x.set(J,ie));const pe=C.textures;if(ie.length!==pe.length||ie[0]!==i.COLOR_ATTACHMENT0){for(let me=0,Fe=pe.length;me<Fe;me++)ie[me]=i.COLOR_ATTACHMENT0+me;ie.length=pe.length,oe=!0}}else ie[0]!==i.BACK&&(ie[0]=i.BACK,oe=!0);oe&&i.drawBuffers(ie)}function nt(C){return y!==C?(i.useProgram(C),y=C,!0):!1}const Ie={[xi]:i.FUNC_ADD,[Vu]:i.FUNC_SUBTRACT,[Wu]:i.FUNC_REVERSE_SUBTRACT};Ie[Xu]=i.MIN,Ie[qu]=i.MAX;const pt={[$u]:i.ZERO,[Yu]:i.ONE,[Ku]:i.SRC_COLOR,[Hl]:i.SRC_ALPHA,[nh]:i.SRC_ALPHA_SATURATE,[eh]:i.DST_COLOR,[Ju]:i.DST_ALPHA,[Zu]:i.ONE_MINUS_SRC_COLOR,[jl]:i.ONE_MINUS_SRC_ALPHA,[th]:i.ONE_MINUS_DST_COLOR,[Qu]:i.ONE_MINUS_DST_ALPHA,[ih]:i.CONSTANT_COLOR,[sh]:i.ONE_MINUS_CONSTANT_COLOR,[rh]:i.CONSTANT_ALPHA,[ah]:i.ONE_MINUS_CONSTANT_ALPHA};function ot(C,J,ie,oe,pe,me,Fe,se,Ve,Le){if(C===bi){g===!0&&(Ce(i.BLEND),g=!1);return}if(g===!1&&(ue(i.BLEND),g=!0),C!==ju){if(C!==p||Le!==w){if((T!==xi||R!==xi)&&(i.blendEquation(i.FUNC_ADD),T=xi,R=xi),Le)switch(C){case Vi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Mo:i.blendFunc(i.ONE,i.ONE);break;case So:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Eo:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:rt("WebGLState: Invalid blending: ",C);break}else switch(C){case Vi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Mo:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case So:rt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Eo:rt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:rt("WebGLState: Invalid blending: ",C);break}L=null,b=null,E=null,u=null,S.set(0,0,0),D=0,p=C,w=Le}return}pe=pe||J,me=me||ie,Fe=Fe||oe,(J!==T||pe!==R)&&(i.blendEquationSeparate(Ie[J],Ie[pe]),T=J,R=pe),(ie!==L||oe!==b||me!==E||Fe!==u)&&(i.blendFuncSeparate(pt[ie],pt[oe],pt[me],pt[Fe]),L=ie,b=oe,E=me,u=Fe),(se.equals(S)===!1||Ve!==D)&&(i.blendColor(se.r,se.g,se.b,Ve),S.copy(se),D=Ve),p=C,w=!1}function St(C,J){C.side===ln?Ce(i.CULL_FACE):ue(i.CULL_FACE);let ie=C.side===Ft;J&&(ie=!ie),it(ie),C.blending===Vi&&C.transparent===!1?ot(bi):ot(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),o.setFunc(C.depthFunc),o.setTest(C.depthTest),o.setMask(C.depthWrite),r.setMask(C.colorWrite);const oe=C.stencilWrite;l.setTest(oe),oe&&(l.setMask(C.stencilWriteMask),l.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),l.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),U(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?ue(i.SAMPLE_ALPHA_TO_COVERAGE):Ce(i.SAMPLE_ALPHA_TO_COVERAGE)}function it(C){N!==C&&(C?i.frontFace(i.CW):i.frontFace(i.CCW),N=C)}function vt(C){C!==Gu?(ue(i.CULL_FACE),C!==B&&(C===bo?i.cullFace(i.BACK):C===ku?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ce(i.CULL_FACE),B=C}function xt(C){C!==I&&(X&&i.lineWidth(C),I=C)}function U(C,J,ie){C?(ue(i.POLYGON_OFFSET_FILL),(O!==J||V!==ie)&&(O=J,V=ie,o.getReversed()&&(J=-J,ie=-ie),i.polygonOffset(J,ie))):Ce(i.POLYGON_OFFSET_FILL)}function Me(C){C?ue(i.SCISSOR_TEST):Ce(i.SCISSOR_TEST)}function je(C){C===void 0&&(C=i.TEXTURE0+$-1),K!==C&&(i.activeTexture(C),K=C)}function P(C,J,ie){ie===void 0&&(K===null?ie=i.TEXTURE0+$-1:ie=K);let oe=le[ie];oe===void 0&&(oe={type:void 0,texture:void 0},le[ie]=oe),(oe.type!==C||oe.texture!==J)&&(K!==ie&&(i.activeTexture(ie),K=ie),i.bindTexture(C,J||Ae[C]),oe.type=C,oe.texture=J)}function ut(){const C=le[K];C!==void 0&&C.type!==void 0&&(i.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function ke(){try{i.compressedTexImage2D(...arguments)}catch(C){rt("WebGLState:",C)}}function Ye(){try{i.compressedTexImage3D(...arguments)}catch(C){rt("WebGLState:",C)}}function re(){try{i.texSubImage2D(...arguments)}catch(C){rt("WebGLState:",C)}}function Ue(){try{i.texSubImage3D(...arguments)}catch(C){rt("WebGLState:",C)}}function we(){try{i.compressedTexSubImage2D(...arguments)}catch(C){rt("WebGLState:",C)}}function Re(){try{i.compressedTexSubImage3D(...arguments)}catch(C){rt("WebGLState:",C)}}function A(){try{i.texStorage2D(...arguments)}catch(C){rt("WebGLState:",C)}}function v(){try{i.texStorage3D(...arguments)}catch(C){rt("WebGLState:",C)}}function G(){try{i.texImage2D(...arguments)}catch(C){rt("WebGLState:",C)}}function ne(){try{i.texImage3D(...arguments)}catch(C){rt("WebGLState:",C)}}function Q(C){return m[C]!==void 0?m[C]:i.getParameter(C)}function ce(C,J){m[C]!==J&&(i.pixelStorei(C,J),m[C]=J)}function ee(C){Z.equals(C)===!1&&(i.scissor(C.x,C.y,C.z,C.w),Z.copy(C))}function H(C){de.equals(C)===!1&&(i.viewport(C.x,C.y,C.z,C.w),de.copy(C))}function Y(C,J){let ie=d.get(J);ie===void 0&&(ie=new WeakMap,d.set(J,ie));let oe=ie.get(C);oe===void 0&&(oe=i.getUniformBlockIndex(J,C.name),i.uniformBlockBinding(J,oe,oe),ie.set(C,oe))}function ae(C,J,ie){const pe=d.get(J).get(C);c[pe]!==ie&&(i.bindBufferBase(i.UNIFORM_BUFFER,pe,ie),c[pe]=ie)}function Se(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),f={},m={},K=null,le={},h={},c={},x=new WeakMap,_=[],y=null,g=!1,p=null,T=null,L=null,b=null,R=null,E=null,u=null,S=new Ze(0,0,0),D=0,w=!1,N=null,B=null,I=null,O=null,V=null,Z.set(0,0,i.canvas.width,i.canvas.height),de.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),l.reset()}return{buffers:{color:r,depth:o,stencil:l},enable:ue,disable:Ce,bindFramebuffer:tt,getBoundFramebuffer:Ee,drawBuffers:He,useProgram:nt,setBlending:ot,setMaterial:St,setFlipSided:it,setCullFace:vt,setLineWidth:xt,setPolygonOffset:U,setScissorTest:Me,activeTexture:je,bindTexture:P,unbindTexture:ut,compressedTexImage2D:ke,compressedTexImage3D:Ye,texImage2D:G,texImage3D:ne,pixelStorei:ce,getParameter:Q,updateUBOMapping:Y,uniformBlockBinding:ae,texStorage2D:A,texStorage3D:v,texSubImage2D:re,texSubImage3D:Ue,compressedTexSubImage2D:we,compressedTexSubImage3D:Re,scissor:ee,viewport:H,reset:Se}}function xg(i,e,t,n,s,r,o){const l=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),d=new qe,f=new WeakMap,m=new Set;let h;const x=new WeakMap,_=new Set,y=new FinalizationRegistry(A=>_.delete(A));let g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(A,v){return g?new OffscreenCanvas(A,v):Ki("canvas")}function T(A,v,G){let ne=1;const Q=Re(A);if((Q.width>G||Q.height>G)&&(ne=G/Math.max(Q.width,Q.height)),ne<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const ce=Math.floor(ne*Q.width),ee=Math.floor(ne*Q.height);h===void 0&&(h=p(ce,ee));const H=v?p(ce,ee):h;return H.width=ce,H.height=ee,H.getContext("2d").drawImage(A,0,0,ce,ee),Be("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+ce+"x"+ee+")."),H}else return"data"in A&&Be("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),A;return A}function L(A){return A.type===Qt&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:A.generateMipmaps}function b(A){i.generateMipmap(A)}function R(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(A,v,G,ne,Q,ce=!1){if(A!==null){if(i[A]!==void 0)return i[A];Be("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let ee;ne&&(ee=e.get("EXT_texture_norm16"),ee||Be("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let H=v;if(v===i.RED&&(G===i.FLOAT&&(H=i.R32F),G===i.HALF_FLOAT&&(H=i.R16F),G===i.UNSIGNED_BYTE&&(H=i.R8),G===i.UNSIGNED_SHORT&&ee&&(H=ee.R16_EXT),G===i.SHORT&&ee&&(H=ee.R16_SNORM_EXT)),v===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(H=i.R8UI),G===i.UNSIGNED_SHORT&&(H=i.R16UI),G===i.UNSIGNED_INT&&(H=i.R32UI),G===i.BYTE&&(H=i.R8I),G===i.SHORT&&(H=i.R16I),G===i.INT&&(H=i.R32I)),v===i.RG&&(G===i.FLOAT&&(H=i.RG32F),G===i.HALF_FLOAT&&(H=i.RG16F),G===i.UNSIGNED_BYTE&&(H=i.RG8),G===i.UNSIGNED_SHORT&&ee&&(H=ee.RG16_EXT),G===i.SHORT&&ee&&(H=ee.RG16_SNORM_EXT)),v===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(H=i.RG8UI),G===i.UNSIGNED_SHORT&&(H=i.RG16UI),G===i.UNSIGNED_INT&&(H=i.RG32UI),G===i.BYTE&&(H=i.RG8I),G===i.SHORT&&(H=i.RG16I),G===i.INT&&(H=i.RG32I)),v===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(H=i.RGB8UI),G===i.UNSIGNED_SHORT&&(H=i.RGB16UI),G===i.UNSIGNED_INT&&(H=i.RGB32UI),G===i.BYTE&&(H=i.RGB8I),G===i.SHORT&&(H=i.RGB16I),G===i.INT&&(H=i.RGB32I)),v===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(H=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(H=i.RGBA16UI),G===i.UNSIGNED_INT&&(H=i.RGBA32UI),G===i.BYTE&&(H=i.RGBA8I),G===i.SHORT&&(H=i.RGBA16I),G===i.INT&&(H=i.RGBA32I)),v===i.RGB&&(G===i.UNSIGNED_SHORT&&ee&&(H=ee.RGB16_EXT),G===i.SHORT&&ee&&(H=ee.RGB16_SNORM_EXT),G===i.UNSIGNED_INT_5_9_9_9_REV&&(H=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(H=i.R11F_G11F_B10F)),v===i.RGBA){const Y=ce?$s:Qe.getTransfer(Q);G===i.FLOAT&&(H=i.RGBA32F),G===i.HALF_FLOAT&&(H=i.RGBA16F),G===i.UNSIGNED_BYTE&&(H=Y===at?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT&&ee&&(H=ee.RGBA16_EXT),G===i.SHORT&&ee&&(H=ee.RGBA16_SNORM_EXT),G===i.UNSIGNED_SHORT_4_4_4_4&&(H=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(H=i.RGB5_A1)}return(H===i.R16F||H===i.R32F||H===i.RG16F||H===i.RG32F||H===i.RGBA16F||H===i.RGBA32F)&&e.get("EXT_color_buffer_float"),H}function u(A,v){let G;return A?v===null||v===hn||v===yi?G=i.DEPTH24_STENCIL8:v===Qt?G=i.DEPTH32F_STENCIL8:v===$i&&(G=i.DEPTH24_STENCIL8,Be("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===hn||v===yi?G=i.DEPTH_COMPONENT24:v===Qt?G=i.DEPTH_COMPONENT32F:v===$i&&(G=i.DEPTH_COMPONENT16),G}function S(A,v){return L(A)===!0||A.isFramebufferTexture&&A.minFilter!==_t&&A.minFilter!==Ut?Math.log2(Math.max(v.width,v.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?v.mipmaps.length:1}function D(A){const v=new WeakRef(A);n.get(A).__ref=v,_.add(v),y.register(A,v,v)}function w(A){const v=n.get(A).__ref;v!==void 0&&(_.delete(v),y.unregister(v))}function N(A){I(A.target)}function B(A){O(A.target)}function I(A){A.removeEventListener("dispose",N),w(A),$(A),A.isVideoTexture&&f.delete(A),A.isHTMLTexture&&m.delete(A)}function O(A){A.removeEventListener("dispose",B),w(A),te(A)}function V(){for(const A of _){const v=A.deref();v!==void 0&&(v.isRenderTarget===!0?O(v):I(v))}_.clear(),m.clear()}function $(A){const v=n.get(A);if(v.__webglInit===void 0)return;const G=A.source,ne=x.get(G);if(ne){const Q=ne[v.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&X(A),Object.keys(ne).length===0&&x.delete(G)}n.remove(A)}function X(A){const v=n.get(A);i.deleteTexture(v.__webglTexture);const G=A.source,ne=x.get(G);delete ne[v.__cacheKey],o.memory.textures--}function te(A){const v=n.get(A);v.__depthDisposeCallback&&v.__depthDisposeCallback();const G=A.depthTexture;if(G&&G.renderTarget===A&&I(G),A.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(v.__webglFramebuffer[Q]))for(let ce=0;ce<v.__webglFramebuffer[Q].length;ce++)i.deleteFramebuffer(v.__webglFramebuffer[Q][ce]);else i.deleteFramebuffer(v.__webglFramebuffer[Q]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[Q])}else{if(Array.isArray(v.__webglFramebuffer))for(let Q=0;Q<v.__webglFramebuffer.length;Q++)i.deleteFramebuffer(v.__webglFramebuffer[Q]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let Q=0;Q<v.__webglColorRenderbuffer.length;Q++)v.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[Q]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const ne=A.textures;for(let Q=0,ce=ne.length;Q<ce;Q++){const ee=n.get(ne[Q]);ee.__webglTexture&&(i.deleteTexture(ee.__webglTexture),o.memory.textures--),n.remove(ne[Q])}n.remove(A)}let z=0;function K(){z=0}function le(){return z}function _e(A){z=A}function Ge(){const A=z;return A>=s.maxTextures&&Be("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),z+=1,A}function Z(A){const v=[];return v.push(A.wrapS),v.push(A.wrapT),v.push(A.wrapR||0),v.push(A.magFilter),v.push(A.minFilter),v.push(A.anisotropy),v.push(A.internalFormat),v.push(A.format),v.push(A.type),v.push(A.generateMipmaps),v.push(A.mipmapsAutoUpdate),v.push(A.premultiplyAlpha),v.push(A.flipY),v.push(A.unpackAlignment),v.push(A.colorSpace),v.join()}function de(A,v){const G=n.get(A);if(A.isVideoTexture&&Ue(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&G.__version!==A.version){const ne=A.image;if(ne===null)Be("WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)Be("WebGLRenderer: Texture marked for update but image is incomplete");else{ot(G,A,v);return}}else A.isExternalTexture&&(G.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+v)}function be(A,v){const G=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&G.__version!==A.version){ot(G,A,v);return}else A.isExternalTexture&&(G.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+v)}function Ae(A,v){const G=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&G.__version!==A.version){ot(G,A,v);return}t.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+v)}function ue(A,v){const G=n.get(A);if(A.version>0&&G.__version!==A.version){St(G,A,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+v)}const Ce={[Yr]:i.REPEAT,[En]:i.CLAMP_TO_EDGE,[Kr]:i.MIRRORED_REPEAT},tt={[_t]:i.NEAREST,[lr]:i.NEAREST_MIPMAP_NEAREST,[yo]:i.NEAREST_MIPMAP_LINEAR,[Ut]:i.LINEAR,[ch]:i.LINEAR_MIPMAP_NEAREST,[Ei]:i.LINEAR_MIPMAP_LINEAR},Ee={[fh]:i.NEVER,[oc]:i.ALWAYS,[ph]:i.LESS,[rc]:i.LEQUAL,[mh]:i.EQUAL,[ac]:i.GEQUAL,[xh]:i.GREATER,[gh]:i.NOTEQUAL};function He(A,v){let G=v.magFilter,ne=v.minFilter;if(v.type===Qt&&v.format!==Rn&&v.format!==bn&&e.has("OES_texture_float_linear")===!1&&((G!==_t||ne!==_t&&ne!==lr)&&yn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=_t,ne=ne!==_t&&ne!==Ut&&v.mipmaps.length>0?lr:_t),i.texParameteri(A,i.TEXTURE_WRAP_S,Ce[v.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Ce[v.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Ce[v.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,tt[G]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,tt[ne]),v.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Ee[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===_t||v.minFilter!==yo&&v.minFilter!==Ei||v.type===Qt&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){const Q=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function nt(A,v){let G=!1;A.__webglInit===void 0&&(A.__webglInit=!0,v.addEventListener("dispose",N),D(v));const ne=v.source;let Q=x.get(ne);Q===void 0&&(Q={},x.set(ne,Q));const ce=Z(v);if(ce!==A.__cacheKey){Q[ce]===void 0&&(Q[ce]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,G=!0),Q[ce].usedTimes++;const ee=Q[A.__cacheKey];ee!==void 0&&(Q[A.__cacheKey].usedTimes--,ee.usedTimes===0&&X(v)),A.__cacheKey=ce,A.__webglTexture=Q[ce].texture}return G}function Ie(A,v,G){return Math.floor(Math.floor(A/G)/v)}function pt(A,v,G,ne){const ce=A.updateRanges;if(ce.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,G,ne,v.data);else{ce.sort((Se,C)=>Se.start-C.start);let ee=0;for(let Se=1;Se<ce.length;Se++){const C=ce[ee],J=ce[Se],ie=C.start+C.count,oe=Ie(J.start,v.width,4),pe=Ie(C.start,v.width,4);J.start<=ie+1&&oe===pe&&Ie(J.start+J.count-1,v.width,4)===oe?C.count=Math.max(C.count,J.start+J.count-C.start):(++ee,ce[ee]=J)}ce.length=ee+1;const H=t.getParameter(i.UNPACK_ROW_LENGTH),Y=t.getParameter(i.UNPACK_SKIP_PIXELS),ae=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let Se=0,C=ce.length;Se<C;Se++){const J=ce[Se],ie=Math.floor(J.start/4),oe=Math.ceil(J.count/4),pe=ie%v.width,me=Math.floor(ie/v.width),Fe=oe,se=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,pe),t.pixelStorei(i.UNPACK_SKIP_ROWS,me),t.texSubImage2D(i.TEXTURE_2D,0,pe,me,Fe,se,G,ne,v.data)}A.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,H),t.pixelStorei(i.UNPACK_SKIP_PIXELS,Y),t.pixelStorei(i.UNPACK_SKIP_ROWS,ae)}}function ot(A,v,G){let ne=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(ne=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(ne=i.TEXTURE_3D);const Q=nt(A,v),ce=v.source;t.bindTexture(ne,A.__webglTexture,i.TEXTURE0+G);const ee=n.get(ce);if(ce.version!==ee.__version||Q===!0){if(t.activeTexture(i.TEXTURE0+G),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){const se=Qe.getPrimaries(Qe.workingColorSpace),Ve=v.colorSpace===Un?null:Qe.getPrimaries(v.colorSpace),Le=v.colorSpace===Un||se===Ve?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Le)}t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment);let Y=T(v.image,!1,s.maxTextureSize);Y=we(v,Y);const ae=r.convert(v.format,v.colorSpace),Se=r.convert(v.type);let C=E(v.internalFormat,ae,Se,v.normalized,v.colorSpace,v.isVideoTexture);He(ne,v);let J;const ie=v.mipmaps,oe=v.isVideoTexture!==!0,pe=ee.__version===void 0||Q===!0,me=ce.dataReady,Fe=S(v,Y);if(v.isDepthTexture)C=u(v.format===bn,v.type),pe&&(oe?t.texStorage2D(i.TEXTURE_2D,1,C,Y.width,Y.height):t.texImage2D(i.TEXTURE_2D,0,C,Y.width,Y.height,0,ae,Se,null));else if(v.isDataTexture)if(ie.length>0){oe&&pe&&t.texStorage2D(i.TEXTURE_2D,Fe,C,ie[0].width,ie[0].height);for(let se=0,Ve=ie.length;se<Ve;se++)J=ie[se],oe?me&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,J.width,J.height,ae,Se,J.data):t.texImage2D(i.TEXTURE_2D,se,C,J.width,J.height,0,ae,Se,J.data);v.generateMipmaps=!1}else oe?(pe&&t.texStorage2D(i.TEXTURE_2D,Fe,C,Y.width,Y.height),me&&pt(v,Y,ae,Se)):t.texImage2D(i.TEXTURE_2D,0,C,Y.width,Y.height,0,ae,Se,Y.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){oe&&pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Fe,C,ie[0].width,ie[0].height,Y.depth);for(let se=0,Ve=ie.length;se<Ve;se++)if(J=ie[se],v.format!==cn)if(ae!==null)if(oe){if(me)if(v.layerUpdates.size>0){const Le=tl(J.width,J.height,v.format,v.type);for(const xe of v.layerUpdates){const We=J.data.subarray(xe*Le/J.data.BYTES_PER_ELEMENT,(xe+1)*Le/J.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,xe,J.width,J.height,1,ae,We)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,0,J.width,J.height,Y.depth,ae,J.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,se,C,J.width,J.height,Y.depth,0,J.data,0,0);else Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else oe?me&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,0,J.width,J.height,Y.depth,ae,Se,J.data):t.texImage3D(i.TEXTURE_2D_ARRAY,se,C,J.width,J.height,Y.depth,0,ae,Se,J.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{oe&&pe&&t.texStorage2D(i.TEXTURE_2D,Fe,C,ie[0].width,ie[0].height);for(let se=0,Ve=ie.length;se<Ve;se++)J=ie[se],v.format!==cn?ae!==null?oe?me&&t.compressedTexSubImage2D(i.TEXTURE_2D,se,0,0,J.width,J.height,ae,J.data):t.compressedTexImage2D(i.TEXTURE_2D,se,C,J.width,J.height,0,J.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):oe?me&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,J.width,J.height,ae,Se,J.data):t.texImage2D(i.TEXTURE_2D,se,C,J.width,J.height,0,ae,Se,J.data)}else if(v.isDataArrayTexture)if(oe){if(pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Fe,C,Y.width,Y.height,Y.depth),me)if(v.layerUpdates.size>0){const se=tl(Y.width,Y.height,v.format,v.type);for(const Ve of v.layerUpdates){const Le=Y.data.subarray(Ve*se/Y.data.BYTES_PER_ELEMENT,(Ve+1)*se/Y.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ve,Y.width,Y.height,1,ae,Se,Le)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Y.width,Y.height,Y.depth,ae,Se,Y.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,C,Y.width,Y.height,Y.depth,0,ae,Se,Y.data);else if(v.isData3DTexture)oe?(pe&&t.texStorage3D(i.TEXTURE_3D,Fe,C,Y.width,Y.height,Y.depth),me&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Y.width,Y.height,Y.depth,ae,Se,Y.data)):t.texImage3D(i.TEXTURE_3D,0,C,Y.width,Y.height,Y.depth,0,ae,Se,Y.data);else if(v.isFramebufferTexture){if(pe)if(oe)t.texStorage2D(i.TEXTURE_2D,Fe,C,Y.width,Y.height);else{let se=Y.width,Ve=Y.height;for(let Le=0;Le<Fe;Le++)t.texImage2D(i.TEXTURE_2D,Le,C,se,Ve,0,ae,Se,null),se>>=1,Ve>>=1}}else if(v.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){const se=i.canvas;if(se.getAttribute("content")!=="drawable"&&se.setAttribute("content","drawable"),Y.hasAttribute("drawable")||Y.setAttribute("drawable",""),Y.parentNode!==se){se.appendChild(Y),m.add(v),se.onpaint=We=>{const bt=We.changedElements;for(const Xt of m)bt.includes(Xt.image)&&(Xt.needsUpdate=!0)},se.requestPaint();return}let Ve;try{Ve=se.getElementImageDefaultSize(Y)}catch(We){if(We.name!=="InvalidStateError")throw We;se.requestPaint();return}const Le=Math.ceil(Ve.width),xe=Math.ceil(Ve.height);if(Le===0||xe===0)return;(pe||A.__width!==Le||A.__height!==xe)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Le,xe,0,i.RGBA,i.UNSIGNED_BYTE,null),A.__width=Le,A.__height=xe),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,Y,{width:Le,height:xe}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ie.length>0){if(oe&&pe){const se=Re(ie[0]);t.texStorage2D(i.TEXTURE_2D,Fe,C,se.width,se.height)}for(let se=0,Ve=ie.length;se<Ve;se++)J=ie[se],oe?me&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,ae,Se,J):t.texImage2D(i.TEXTURE_2D,se,C,ae,Se,J);v.generateMipmaps=!1}else if(oe){if(pe){const se=Re(Y);t.texStorage2D(i.TEXTURE_2D,Fe,C,se.width,se.height)}me&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ae,Se,Y)}else t.texImage2D(i.TEXTURE_2D,0,C,ae,Se,Y);L(v)&&v.mipmapsAutoUpdate===!0&&b(ne),ee.__version=ce.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function St(A,v,G){if(v.image.length!==6)return;const ne=nt(A,v),Q=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+G);const ce=n.get(Q);if(Q.version!==ce.__version||ne===!0){t.activeTexture(i.TEXTURE0+G);const ee=Qe.getPrimaries(Qe.workingColorSpace),H=v.colorSpace===Un?null:Qe.getPrimaries(v.colorSpace),Y=v.colorSpace===Un||ee===H?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Y);const ae=v.isCompressedTexture||v.image[0].isCompressedTexture,Se=v.image[0]&&v.image[0].isDataTexture,C=[];for(let xe=0;xe<6;xe++)!ae&&!Se?C[xe]=T(v.image[xe],!0,s.maxCubemapSize):C[xe]=Se?v.image[xe].image:v.image[xe],C[xe]=we(v,C[xe]);const J=C[0],ie=r.convert(v.format,v.colorSpace),oe=r.convert(v.type);let pe=E(v.internalFormat,ie,oe,v.normalized,v.colorSpace);const me=v.isVideoTexture!==!0,Fe=ce.__version===void 0||ne===!0,se=Q.dataReady;let Ve=S(v,J);He(i.TEXTURE_CUBE_MAP,v);let Le;if(v.isDepthTexture){if(pe=u(v.format===bn,v.type),Fe)if(me)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,pe,J.width,J.height);else for(let xe=0;xe<6;xe++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,pe,J.width,J.height,0,ie,oe,null)}else if(ae){me&&Fe&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ve,pe,J.width,J.height);for(let xe=0;xe<6;xe++){Le=C[xe].mipmaps;for(let We=0;We<Le.length;We++){const bt=Le[We];v.format!==cn?ie!==null?me?se&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,We,0,0,bt.width,bt.height,ie,bt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,We,pe,bt.width,bt.height,0,bt.data):Be("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):me?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,We,0,0,bt.width,bt.height,ie,oe,bt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,We,pe,bt.width,bt.height,0,ie,oe,bt.data)}}}else{if(Le=v.mipmaps,me&&Fe){Le.length>0&&Ve++;const xe=Re(C[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ve,pe,xe.width,xe.height)}for(let xe=0;xe<6;xe++)if(Se){me?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,0,0,C[xe].width,C[xe].height,ie,oe,C[xe].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,pe,C[xe].width,C[xe].height,0,ie,oe,C[xe].data);for(let We=0;We<Le.length;We++){const Xt=Le[We].image[xe].image;me?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,We+1,0,0,Xt.width,Xt.height,ie,oe,Xt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,We+1,pe,Xt.width,Xt.height,0,ie,oe,Xt.data)}}else{me?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,0,0,ie,oe,C[xe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,pe,ie,oe,C[xe]);for(let We=0;We<Le.length;We++){const bt=Le[We];me?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,We+1,0,0,ie,oe,bt.image[xe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,We+1,pe,ie,oe,bt.image[xe])}}}L(v)&&v.mipmapsAutoUpdate===!0&&b(i.TEXTURE_CUBE_MAP),ce.__version=Q.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function it(A,v,G,ne,Q,ce){const ee=r.convert(G.format,G.colorSpace),H=r.convert(G.type),Y=E(G.internalFormat,ee,H,G.normalized,G.colorSpace),ae=n.get(v),Se=n.get(G);if(Se.__renderTarget=v,!ae.__hasExternalTextures){const C=Math.max(1,v.width>>ce),J=Math.max(1,v.height>>ce);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?t.texImage3D(Q,ce,Y,C,J,v.depth,0,ee,H,null):t.texImage2D(Q,ce,Y,C,J,0,ee,H,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),re(v)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ne,Q,Se.__webglTexture,0,Ye(v)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ne,Q,Se.__webglTexture,ce),t.bindFramebuffer(i.FRAMEBUFFER,null)}function vt(A,v,G){if(i.bindRenderbuffer(i.RENDERBUFFER,A),v.depthBuffer){const ne=v.depthTexture,Q=ne&&ne.isDepthTexture?ne.type:null,ce=u(v.stencilBuffer,Q),ee=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;re(v)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ye(v),ce,v.width,v.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ye(v),ce,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,ce,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ee,i.RENDERBUFFER,A)}else{const ne=v.textures;for(let Q=0;Q<ne.length;Q++){const ce=ne[Q],ee=r.convert(ce.format,ce.colorSpace),H=r.convert(ce.type),Y=E(ce.internalFormat,ee,H,ce.normalized,ce.colorSpace);re(v)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ye(v),Y,v.width,v.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ye(v),Y,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,Y,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function xt(A,v,G){const ne=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const Q=n.get(v.depthTexture);Q.__renderTarget=v;const ce=ne?v.depthTexture.image[0]:v.depthTexture.image;(!Q.__webglTexture||ce.width!==v.width||ce.height!==v.height)&&(ce.width=v.width,ce.height=v.height,v.depthTexture.needsUpdate=!0),ne?ue(v.depthTexture,0):de(v.depthTexture,0);const ee=Q.__webglTexture,H=Ye(v),Y=ne?i.TEXTURE_CUBE_MAP_POSITIVE_X+G:i.TEXTURE_2D,ae=v.depthTexture.format===bn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(v.depthTexture.format===Rn)re(v)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,Y,ee,0,H):i.framebufferTexture2D(i.FRAMEBUFFER,ae,Y,ee,0);else if(v.depthTexture.format===bn)re(v)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,Y,ee,0,H):i.framebufferTexture2D(i.FRAMEBUFFER,ae,Y,ee,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function U(A){const v=n.get(A),G=A.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==A.depthTexture){const ne=A.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),ne){const Q=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,ne.removeEventListener("dispose",Q)};ne.addEventListener("dispose",Q),v.__depthDisposeCallback=Q}v.__boundDepthTexture=ne}if(A.depthTexture&&!v.__autoAllocateDepthBuffer)if(G)for(let ne=0;ne<6;ne++)xt(v.__webglFramebuffer[ne],A,ne);else A.texture.mipmaps.length>0?xt(v.__webglFramebuffer[0],A,0):xt(v.__webglFramebuffer,A,0);else if(G){v.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[ne]),v.__webglDepthbuffer[ne]===void 0)v.__webglDepthbuffer[ne]=i.createRenderbuffer(),vt(v.__webglDepthbuffer[ne],A,!1);else{const Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ce=v.__webglDepthbuffer[ne];i.bindRenderbuffer(i.RENDERBUFFER,ce),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,ce)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),vt(v.__webglDepthbuffer,A,!1);else{const Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ce=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ce),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,ce)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Me(A,v,G){const ne=n.get(A);v!==void 0&&it(ne.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&U(A)}function je(A){const v=A.texture,G=n.get(A),ne=n.get(v);A.addEventListener("dispose",B),D(A);const Q=A.textures,ce=A.isWebGLCubeRenderTarget===!0,ee=Q.length>1;if(ee||(ne.__webglTexture===void 0&&(ne.__webglTexture=i.createTexture()),ne.__version=v.version,o.memory.textures++),ce){G.__webglFramebuffer=[];for(let H=0;H<6;H++)if(v.mipmaps.length>0){G.__webglFramebuffer[H]=[];for(let Y=0;Y<v.mipmaps.length;Y++)G.__webglFramebuffer[H][Y]=i.createFramebuffer()}else G.__webglFramebuffer[H]=i.createFramebuffer()}else{if(v.mipmaps.length>0){G.__webglFramebuffer=[];for(let H=0;H<v.mipmaps.length;H++)G.__webglFramebuffer[H]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(ee)for(let H=0,Y=Q.length;H<Y;H++){const ae=n.get(Q[H]);ae.__webglTexture===void 0&&(ae.__webglTexture=i.createTexture(),o.memory.textures++)}if(A.samples>0&&re(A)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let H=0;H<Q.length;H++){const Y=Q[H];G.__webglColorRenderbuffer[H]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[H]);const ae=r.convert(Y.format,Y.colorSpace),Se=r.convert(Y.type),C=E(Y.internalFormat,ae,Se,Y.normalized,Y.colorSpace,A.isXRRenderTarget===!0),J=Ye(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,J,C,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+H,i.RENDERBUFFER,G.__webglColorRenderbuffer[H])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),vt(G.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ce){t.bindTexture(i.TEXTURE_CUBE_MAP,ne.__webglTexture),He(i.TEXTURE_CUBE_MAP,v);for(let H=0;H<6;H++)if(v.mipmaps.length>0)for(let Y=0;Y<v.mipmaps.length;Y++)it(G.__webglFramebuffer[H][Y],A,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+H,Y);else it(G.__webglFramebuffer[H],A,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+H,0);L(v)?b(i.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}else if(ee){for(let H=0,Y=Q.length;H<Y;H++){const ae=Q[H],Se=n.get(ae);let C=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(C=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(C,Se.__webglTexture),He(C,ae),it(G.__webglFramebuffer,A,ae,i.COLOR_ATTACHMENT0+H,C,0),L(ae)&&b(C)}t.unbindTexture()}else{let H=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(H=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(H,ne.__webglTexture),He(H,v),v.mipmaps.length>0)for(let Y=0;Y<v.mipmaps.length;Y++)it(G.__webglFramebuffer[Y],A,v,i.COLOR_ATTACHMENT0,H,Y);else it(G.__webglFramebuffer,A,v,i.COLOR_ATTACHMENT0,H,0);L(v)?b(H):v.mipmaps.length>0&&i.texParameteri(H,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&U(A)}function P(A){const v=A.textures;for(let G=0,ne=v.length;G<ne;G++){const Q=v[G];if(L(Q)&&Q.mipmapsAutoUpdate===!0){const ce=R(A),ee=n.get(Q).__webglTexture;t.bindTexture(ce,ee),b(ce),t.unbindTexture()}}}const ut=[];function ke(A){if(A.samples>0){if(re(A)===!1){const v=A.textures,G=A.width,ne=A.height;let Q=i.COLOR_BUFFER_BIT;const ce=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ee=n.get(A),H=v.length>1;if(H)for(let ae=0;ae<v.length;ae++)t.bindFramebuffer(i.FRAMEBUFFER,ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ee.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ee.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ee.__webglFramebuffer);for(let ae=0;ae<v.length;ae++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),H){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ee.__webglColorRenderbuffer[ae]);const Se=n.get(v[ae]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Se,0)}i.blitFramebuffer(0,0,G,ne,0,0,G,ne,Q,i.NEAREST),c===!0&&(ut.length=0,ut.push(i.COLOR_ATTACHMENT0+ae),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&ut.push(ce),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ut))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),H)for(let ae=0;ae<v.length;ae++){t.bindFramebuffer(i.FRAMEBUFFER,ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,ee.__webglColorRenderbuffer[ae]);const Se=n.get(v[ae]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.TEXTURE_2D,Se,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ee.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&c){const v=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function Ye(A){return Math.min(s.maxSamples,A.samples)}function re(A){const v=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function Ue(A){const v=o.render.frame;f.get(A)!==v&&(f.set(A,v),A.update())}function we(A,v){const G=A.colorSpace,ne=A.format,Q=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||G!==qs&&G!==Un&&(Qe.getTransfer(G)===at?(ne!==cn||Q!==Ht)&&Be("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):rt("WebGLTextures: Unsupported texture color space:",G)),v}function Re(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(d.width=A.naturalWidth||A.width,d.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(d.width=A.displayWidth,d.height=A.displayHeight):(d.width=A.width,d.height=A.height),d}this.allocateTextureUnit=Ge,this.resetTextureUnits=K,this.getTextureUnits=le,this.setTextureUnits=_e,this.setTexture2D=de,this.setTexture2DArray=be,this.setTexture3D=Ae,this.setTextureCube=ue,this.rebindTextures=Me,this.setupRenderTarget=je,this.updateRenderTargetMipmap=P,this.updateMultisampleRenderTarget=ke,this.setupDepthRenderbuffer=U,this.setupFrameBufferTexture=it,this.useMultisampledRTT=re,this.dispose=V}function gg(i,e){function t(n,s=Un){let r;const o=Qe.getTransfer(s);if(n===Ht)return i.UNSIGNED_BYTE;if(n===Da)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ia)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ec)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===tc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Jl)return i.BYTE;if(n===Ql)return i.SHORT;if(n===$i)return i.UNSIGNED_SHORT;if(n===Pa)return i.INT;if(n===hn)return i.UNSIGNED_INT;if(n===Qt)return i.FLOAT;if(n===fn)return i.HALF_FLOAT;if(n===nc)return i.ALPHA;if(n===ic)return i.RGB;if(n===cn)return i.RGBA;if(n===Rn)return i.DEPTH_COMPONENT;if(n===bn)return i.DEPTH_STENCIL;if(n===sc)return i.RED;if(n===Ua)return i.RED_INTEGER;if(n===Qn)return i.RG;if(n===Fa)return i.RG_INTEGER;if(n===Oa)return i.RGBA_INTEGER;if(n===Bs||n===zs||n===Gs||n===ks)if(o===at)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Bs)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===zs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Gs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ks)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Bs)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===zs)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Gs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ks)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Zr||n===Jr||n===Qr||n===ea)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Zr)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Jr)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Qr)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ea)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ta||n===na||n===ia||n===sa||n===ra||n===Ws||n===aa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ta||n===na)return o===at?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ia)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===sa)return r.COMPRESSED_R11_EAC;if(n===ra)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ws)return r.COMPRESSED_RG11_EAC;if(n===aa)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===oa||n===la||n===ca||n===da||n===ua||n===ha||n===fa||n===pa||n===ma||n===xa||n===ga||n===_a||n===va||n===ba)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===oa)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===la)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ca)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===da)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ua)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ha)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===fa)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===pa)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ma)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===xa)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ga)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===_a)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===va)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ba)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ma||n===Sa||n===Ea)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ma)return o===at?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Sa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ea)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ya||n===Ta||n===Xs||n===Aa)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===ya)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ta)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Xs)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Aa)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===yi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const _g=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,vg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class bg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new bc(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new ei({vertexShader:_g,fragmentShader:vg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ct(new Mn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Mg extends ti{constructor(e,t){super();const n=this;let s=null,r=1,o=null,l="local-floor",c=1,d=null,f=null,m=null,h=null,x=null,_=null;const y=typeof XRWebGLBinding<"u",g=new bg,p={},T=t.getContextAttributes();let L=null,b=null;const R=[],E=[],u=new qe;let S=null,D=null;const w=new kt;w.viewport=new ft;const N=new kt;N.viewport=new ft;const B=[w,N],I=new Rf;let O=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let de=R[Z];return de===void 0&&(de=new gr,R[Z]=de),de.getTargetRaySpace()},this.getControllerGrip=function(Z){let de=R[Z];return de===void 0&&(de=new gr,R[Z]=de),de.getGripSpace()},this.getHand=function(Z){let de=R[Z];return de===void 0&&(de=new gr,R[Z]=de),de.getHandSpace()};function $(Z){const de=E.indexOf(Z.inputSource);if(de===-1)return;const be=R[de];be!==void 0&&(be.update(Z.inputSource,Z.frame,d||o),be.dispatchEvent({type:Z.type,data:Z.inputSource}))}function X(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",X),s.removeEventListener("inputsourceschange",te);for(let Z=0;Z<R.length;Z++){const de=E[Z];de!==null&&(E[Z]=null,R[Z].disconnect(de))}O=null,V=null,g.reset();for(const Z in p)delete p[Z];if(e.setRenderTarget(L),x=null,h=null,m=null,s=null,b=null,Ge.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(u.width,u.height,!1),D!==null){const Z=D.camera;Z.fov=D.fov,Z.zoom=D.zoom,Z.updateProjectionMatrix(),D=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&Be("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){l=Z,n.isPresenting===!0&&Be("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return d||o},this.setReferenceSpace=function(Z){d=Z},this.getBaseLayer=function(){return h!==null?h:x},this.getBinding=function(){return m===null&&y&&(m=new XRWebGLBinding(s,t)),m},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(L=e.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",X),s.addEventListener("inputsourceschange",te),T.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(u),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let be=null,Ae=null,ue=null;T.depth&&(ue=T.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,be=T.stencil?bn:Rn,Ae=T.stencil?yi:hn);const Ce={colorFormat:t.RGBA8,depthFormat:ue,scaleFactor:r};m=this.getBinding(),h=m.createProjectionLayer(Ce),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),b=new un(h.textureWidth,h.textureHeight,{format:cn,type:Ht,depthTexture:new Ai(h.textureWidth,h.textureHeight,Ae,void 0,void 0,void 0,void 0,void 0,void 0,be),stencilBuffer:T.stencil,colorSpace:e.outputColorSpace,samples:T.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{const be={antialias:T.antialias,alpha:!0,depth:T.depth,stencil:T.stencil,framebufferScaleFactor:r};x=new XRWebGLLayer(s,t,be),s.updateRenderState({baseLayer:x}),e.setPixelRatio(1),e.setSize(x.framebufferWidth,x.framebufferHeight,!1),b=new un(x.framebufferWidth,x.framebufferHeight,{format:cn,type:Ht,colorSpace:e.outputColorSpace,stencilBuffer:T.stencil,resolveDepthBuffer:x.ignoreDepthValues===!1,resolveStencilBuffer:x.ignoreDepthValues===!1,storeMultisampledDepthBuffer:x.ignoreDepthValues===!1,storeMultisampledStencilBuffer:x.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(c),d=null,o=await s.requestReferenceSpace(l),Ge.setContext(s),Ge.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function te(Z){for(let de=0;de<Z.removed.length;de++){const be=Z.removed[de],Ae=E.indexOf(be);Ae>=0&&(E[Ae]=null,R[Ae].disconnect(be))}for(let de=0;de<Z.added.length;de++){const be=Z.added[de];let Ae=E.indexOf(be);if(Ae===-1){for(let Ce=0;Ce<R.length;Ce++)if(Ce>=E.length){E.push(be),Ae=Ce;break}else if(E[Ce]===null){E[Ce]=be,Ae=Ce;break}if(Ae===-1)break}const ue=R[Ae];ue&&ue.connect(be)}}function z(Z,de){de===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(de.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let de=Z.near,be=Z.far;g.texture!==null&&(g.depthNear>0&&(de=g.depthNear),g.depthFar>0&&(be=g.depthFar)),I.near=N.near=w.near=de,I.far=N.far=w.far=be,(O!==I.near||V!==I.far)&&(s.updateRenderState({depthNear:I.near,depthFar:I.far}),O=I.near,V=I.far),I.layers.mask=Z.layers.mask|6,w.layers.mask=I.layers.mask&-5,N.layers.mask=I.layers.mask&-3;const Ae=Z.parent,ue=I.cameras;z(I,Ae);for(let Ce=0;Ce<ue.length;Ce++)z(ue[Ce],Ae);I.projectionMatrix.copy(w.projectionMatrix),I.projectionMatrixInverse.copy(w.projectionMatrixInverse),D===null&&Z.isPerspectiveCamera&&(D={camera:Z,fov:Z.fov,zoom:Z.zoom}),K(Z,I,Ae)};function K(Z,de,be){be===null?Z.matrix.copy(de.matrixWorld):(Z.matrix.copy(be.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(de.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(de.projectionMatrix),Z.projectionMatrixInverse.copy(de.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=Ti*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(h===null&&x===null))return c},this.setFoveation=function(Z){c=Z,h!==null&&(h.fixedFoveation=Z),x!==null&&x.fixedFoveation!==void 0&&(x.fixedFoveation=Z)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(I)},this.getCameraTexture=function(Z){return p[Z]};let le=null;function _e(Z,de){if(f=de.getViewerPose(d||o),_=de,f!==null){const be=f.views;x!==null&&(e.setRenderTargetFramebuffer(b,x.framebuffer),e.setRenderTarget(b));let Ae=!1;be.length!==I.cameras.length&&(I.cameras.length=0,Ae=!0);for(let Ee=0;Ee<be.length;Ee++){const He=be[Ee];let nt=null;if(x!==null)nt=x.getViewport(He);else{const pt=m.getViewSubImage(h,He);nt=pt.viewport,Ee===0&&(e.setRenderTargetTextures(b,pt.colorTexture,pt.depthStencilTexture),e.setRenderTarget(b))}let Ie=B[Ee];Ie===void 0&&(Ie=new kt,Ie.layers.enable(Ee),Ie.viewport=new ft,B[Ee]=Ie),Ie.matrix.fromArray(He.transform.matrix),Ie.matrix.decompose(Ie.position,Ie.quaternion,Ie.scale),Ie.projectionMatrix.fromArray(He.projectionMatrix),Ie.projectionMatrixInverse.copy(Ie.projectionMatrix).invert(),Ie.viewport.set(nt.x,nt.y,nt.width,nt.height),Ee===0&&(I.matrix.copy(Ie.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),Ae===!0&&I.cameras.push(Ie)}const ue=s.enabledFeatures;if(ue&&ue.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){m=n.getBinding();const Ee=m.getDepthInformation(be[0]);Ee&&Ee.isValid&&Ee.texture&&g.init(Ee,s.renderState)}if(ue&&ue.includes("camera-access")&&y){e.state.unbindTexture(),m=n.getBinding();for(let Ee=0;Ee<be.length;Ee++){const He=be[Ee].camera;if(He){let nt=p[He];nt||(nt=new bc,p[He]=nt);const Ie=m.getCameraImage(He);nt.sourceTexture=Ie}}}}for(let be=0;be<R.length;be++){const Ae=E[be],ue=R[be];Ae!==null&&ue!==void 0&&ue.update(Ae,de,d||o)}le&&le(Z,de),de.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:de}),_=null}const Ge=new yc;Ge.setAnimationLoop(_e),this.setAnimationLoop=function(Z){le=Z},this.dispose=function(){}}}const Sg=new mt,Uc=new ze;Uc.set(-1,0,0,0,1,0,0,0,1);function Eg(i,e){function t(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,Mc(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,T,L,b){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(g,p):p.isMeshLambertMaterial?(r(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(g,p),m(g,p)):p.isMeshPhongMaterial?(r(g,p),f(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(g,p),h(g,p),p.isMeshPhysicalMaterial&&x(g,p,b)):p.isMeshMatcapMaterial?(r(g,p),_(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),y(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(o(g,p),p.isLineDashedMaterial&&l(g,p)):p.isPointsMaterial?c(g,p,T,L):p.isSpriteMaterial?d(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,t(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Ft&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,t(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Ft&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,t(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,t(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);const T=e.get(p),L=T.envMap,b=T.envMapRotation;L&&(g.envMap.value=L,g.envMapRotation.value.setFromMatrix4(Sg.makeRotationFromEuler(b)).transpose(),L.isCubeTexture&&L.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Uc),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,g.aoMapTransform))}function o(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform))}function l(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function c(g,p,T,L){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*T,g.scale.value=L*.5,p.map&&(g.map.value=p.map,t(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function d(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function f(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function m(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function h(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function x(g,p,T){g.ior.value=p.ior,p.diffuseRoughness>0&&(g.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ft&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.retroreflectivity>0&&(g.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=T.texture,g.transmissionSamplerSize.value.set(T.width,T.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,g.specularIntensityMapTransform))}function _(g,p){p.matcap&&(g.matcap.value=p.matcap)}function y(g,p){const T=e.get(p).light;g.referencePosition.value.setFromMatrixPosition(T.matrixWorld),g.nearDistance.value=T.shadow.camera.near,g.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function yg(i,e,t,n){let s={},r={};function o(T,L){const b=L.program;n.uniformBlockBinding(T,b,s[T.id])}function l(T,L){let b=s[T.id];b===void 0&&(_(T),b=c(T),s[T.id]=b,T.addEventListener("dispose",g));const R=L.program;n.updateUBOMapping(T,R);const E=e.render.frame;r[T.id]!==E&&(d(T),r[T.id]=E)}function c(T){const L=i.createBuffer(),b=T.__size,R=T.usage;return i.bindBuffer(i.UNIFORM_BUFFER,L),i.bufferData(i.UNIFORM_BUFFER,b,R),i.bindBuffer(i.UNIFORM_BUFFER,null),L}function d(T){const L=s[T.id],b=T.uniforms,R=T.__cache;i.bindBuffer(i.UNIFORM_BUFFER,L);for(let E=0,u=b.length;E<u;E++){const S=b[E];if(Array.isArray(S))for(let D=0,w=S.length;D<w;D++)f(S[D],E,D,R);else f(S,E,0,R)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(T,L,b,R){if(h(T,L,b,R)===!0){const E=T.__offset,u=T.value;if(Array.isArray(u)){let S=0;for(let D=0;D<u.length;D++){const w=u[D],N=y(w,!0);m(w,T.__data,S),S+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else m(u,T.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,E,T.__data)}}function m(T,L,b){typeof T=="number"||typeof T=="boolean"?L[b]=T:T.isMatrix3?(L[b]=T.elements[0],L[b+1]=T.elements[1],L[b+2]=T.elements[2],L[b+3]=0,L[b+4]=T.elements[3],L[b+5]=T.elements[4],L[b+6]=T.elements[5],L[b+7]=0,L[b+8]=T.elements[6],L[b+9]=T.elements[7],L[b+10]=T.elements[8],L[b+11]=0):ArrayBuffer.isView(T)?L.set(T.subarray(0,L.length-b),b):T.toArray(L,b)}function h(T,L,b,R){const E=T.value,u=L+"_"+b;if(Array.isArray(E)){R[u]===void 0&&(R[u]=[]);const S=R[u];let D=!1;for(let w=0;w<E.length;w++)x(E[w],S,w)===!0&&(D=!0);return D}return x(E,R,u)}function x(T,L,b){if(L[b]===void 0)return typeof T=="number"||typeof T=="boolean"?L[b]=T:ArrayBuffer.isView(T)?L[b]=T.slice():L[b]=T.clone(),!0;{const R=L[b];if(typeof T=="number"||typeof T=="boolean"){if(R!==T)return L[b]=T,!0}else{if(ArrayBuffer.isView(T))return!0;if(R.equals(T)===!1)return R.copy(T),!0}}return!1}function _(T){const L=T.uniforms;let b=0;const R=16;for(let u=0,S=L.length;u<S;u++){const D=Array.isArray(L[u])?L[u]:[L[u]];for(let w=0,N=D.length;w<N;w++){const B=D[w],I=Array.isArray(B.value)?B.value:[B.value],O=Array.isArray(L[u])||Array.isArray(B.value);let V=b;for(let X=0,te=I.length;X<te;X++){const z=I[X],K=y(z,O),le=b%R,_e=le%K.boundary,Ge=le+_e;b+=_e,Ge!==0&&R-Ge<K.storage&&(b+=R-Ge),X===0&&(V=b),b+=K.storage}const $=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new $((b-V)/Float32Array.BYTES_PER_ELEMENT),B.__offset=V}}const E=b%R;return E>0&&(b+=R-E),T.__size=b,T.__cache={},this}function y(T,L){const b={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(b.boundary=4,b.storage=4):T.isVector2?(b.boundary=8,b.storage=8):T.isVector3||T.isColor?(b.boundary=16,b.storage=12):T.isVector4?(b.boundary=16,b.storage=16):T.isMatrix3?(b.boundary=16,b.storage=48):T.isMatrix4?(b.boundary=16,b.storage=64):T.isTexture?Be("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(T)?(b.boundary=16,b.storage=T.byteLength):Be("WebGLRenderer: Unsupported uniform value type.",T),L===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function g(T){const L=T.target;L.removeEventListener("dispose",g),i.deleteBuffer(s[L.id]),delete s[L.id],delete r[L.id]}function p(){for(const T in s)i.deleteBuffer(s[T]);s={},r={}}return{bind:o,update:l,dispose:p}}const Tg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let rn=null;function Ag(){return rn===null&&(rn=new of(Tg,16,16,Qn,fn),rn.name="DFG_LUT",rn.minFilter=Ut,rn.magFilter=Ut,rn.wrapS=En,rn.wrapT=En,rn.generateMipmaps=!1,rn.needsUpdate=!0),rn}class wg{constructor(e={}){const{canvas:t=bh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:l=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:d=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:h=!1,outputBufferType:x=Ht}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=o;const y=x,g=new Set([Oa,Fa,Ua]),p=new Set([Ht,hn,$i,yi,Da,Ia]),T=new Uint32Array(4),L=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]};let R=null,E=null;const u=[],S=[];let D=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Tn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const w=this;let N=!1,B=null,I=null,O=null,V=null;this._outputColorSpace=Gt;let $=0,X=0,te=null,z=-1,K=null;const le=new ft,_e=new ft;let Ge=null;const Z=new Ze(0);let de=0,be=t.width,Ae=t.height,ue=1,Ce=null,tt=null;const Ee=new ft(0,0,be,Ae),He=new ft(0,0,be,Ae);let nt=!1;const Ie=new Zi,pt=new Ha;let ot=!1,St=!1;const it=new mt,vt=new W,xt=new ft,U={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Me=!1;function je(){return te===null?ue:1}let P=n;function ut(M,F){return t.getContext(M,F)}let ke,Ye,re,Ue,we,Re,A,v,G,ne,Q,ce,ee,H,Y,ae,Se,C,J,ie,oe,pe,me;try{const M={alpha:!0,depth:s,stencil:r,antialias:l,premultipliedAlpha:c,preserveDrawingBuffer:d,powerPreference:f,failIfMajorPerformanceCaveat:m};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ca}`),t.addEventListener("webglcontextlost",Ve,!1),t.addEventListener("webglcontextrestored",Le,!1),t.addEventListener("webglcontextcreationerror",xe,!1),P===null){const F="webgl2";if(P=ut(F,M),P===null)throw ut(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Fe()}catch(M){throw t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",Le,!1),t.removeEventListener("webglcontextcreationerror",xe,!1),rt("WebGLRenderer: "+M.message),M}function Fe(){ke=new C0(P),ke.init(),oe=new gg(P,ke),Ye=new v0(P,ke,e,oe),re=new mg(P,ke),Ye.reversedDepthBuffer&&h&&re.buffers.depth.setReversed(!0),I=P.createFramebuffer(),O=P.createFramebuffer(),V=P.createFramebuffer(),Ue=new D0(P),we=new tg,Re=new xg(P,ke,re,we,Ye,oe,Ue),A=new N0(w),v=new Lf(P),pe=new g0(P,v),G=new L0(P,v,Ue,pe),ne=new U0(P,G,v,pe,Ue),C=new I0(P,Ye,Re),Y=new b0(we),Q=new eg(w,A,ke,Ye,pe,Y),ce=new Eg(w,we),ee=new ig,H=new cg(ke),Se=new x0(w,A,re,ne,_,c),ae=new pg(w,ne,Ye),me=new yg(P,Ue,Ye,re),J=new _0(P,ke,Ue),ie=new P0(P,ke,Ue),Ue.programs=Q.programs,w.capabilities=Ye,w.extensions=ke,w.properties=we,w.renderLists=ee,w.shadowMap=ae,w.state=re,w.info=Ue}y!==Ht&&(D=new O0(y,t.width,t.height,l,s,r));const se=new Mg(w,P);this.xr=se,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){const M=ke.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){const M=ke.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return ue},this.setPixelRatio=function(M){M===void 0||M===ue||(ue=M,this.setSize(be,Ae,!1))},this.getSize=function(M){return M.set(be,Ae)},this.setSize=function(M,F,q=!0){if(se.isPresenting){Be("WebGLRenderer: Can't change size while VR device is presenting.");return}be=M,Ae=F,t.width=Math.floor(M*ue),t.height=Math.floor(F*ue),q===!0&&(t.style.width=M+"px",t.style.height=F+"px"),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,M,F)},this.getDrawingBufferSize=function(M){return M.set(be*ue,Ae*ue).floor()},this.setDrawingBufferSize=function(M,F,q){be=M,Ae=F,ue=q,t.width=Math.floor(M*q),t.height=Math.floor(F*q),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,M,F)},this.setEffects=function(M){if(y===Ht){rt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let F=0;F<M.length;F++)if(M[F].isOutputPass===!0){Be("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}D.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(le)},this.getViewport=function(M){return M.copy(Ee)},this.setViewport=function(M,F,q,k){M.isVector4?Ee.set(M.x,M.y,M.z,M.w):Ee.set(M,F,q,k),re.viewport(le.copy(Ee).multiplyScalar(je()).round())},this.getScissor=function(M){return M.copy(He)},this.setScissor=function(M,F,q,k){M.isVector4?He.set(M.x,M.y,M.z,M.w):He.set(M,F,q,k),re.scissor(_e.copy(He).multiplyScalar(je()).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(M){re.setScissorTest(nt=M)},this.setOpaqueSort=function(M){Ce=M},this.setTransparentSort=function(M){tt=M},this.getClearColor=function(M){return M.copy(Se.getClearColor())},this.setClearColor=function(){Se.setClearColor(...arguments)},this.getClearAlpha=function(){return Se.getClearAlpha()},this.setClearAlpha=function(){Se.setClearAlpha(...arguments)},this.clear=function(M=!0,F=!0,q=!0){let k=0;if(M){let j=!1;if(te!==null){const he=te.texture.format;j=g.has(he)}if(j){const he=te.texture.type,ye=p.has(he),fe=Se.getClearColor(),ve=Se.getClearAlpha(),Pe=fe.r,Oe=fe.g,Je=fe.b;ye?(T[0]=Pe,T[1]=Oe,T[2]=Je,T[3]=ve,P.clearBufferuiv(P.COLOR,0,T)):(L[0]=Pe,L[1]=Oe,L[2]=Je,L[3]=ve,P.clearBufferiv(P.COLOR,0,L))}else k|=P.COLOR_BUFFER_BIT}F&&(k|=P.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(k|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&P.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),B=M},this.dispose=function(){t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",Le,!1),t.removeEventListener("webglcontextcreationerror",xe,!1),D!==null&&D.dispose(),Se.dispose(),ee.dispose(),H.dispose(),Re.dispose(),we.dispose(),A.dispose(),ne.dispose(),G.dispose(),pe.dispose(),me.dispose(),Q.dispose(),se.dispose(),se.removeEventListener("sessionstart",Qa),se.removeEventListener("sessionend",eo),kn.stop()};function Ve(M){M.preventDefault(),wo("WebGLRenderer: Context Lost."),N=!0}function Le(){wo("WebGLRenderer: Context Restored."),N=!1;const M=Ue.autoReset,F=ae.enabled,q=ae.autoUpdate,k=ae.needsUpdate,j=ae.type;Fe(),Ue.autoReset=M,ae.enabled=F,ae.autoUpdate=q,ae.needsUpdate=k,ae.type=j}function xe(M){rt("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function We(M){const F=M.target;F.removeEventListener("dispose",We),bt(F)}function bt(M){Xt(M),we.remove(M)}function Xt(M){const F=we.get(M).programs;F!==void 0&&(F.forEach(function(q){Q.releaseProgram(q)}),(M.isShaderMaterial||M.isNodeMaterial)&&Q.releaseShaderCache(M))}this.renderBufferDirect=function(M,F,q,k,j,he){F===null&&(F=U);const ye=j.isMesh&&j.matrixWorld.determinantAffine()<0,fe=zc(M,F,q,k,j);re.setMaterial(k,ye);let ve=q.index,Pe=1;if(k.wireframe===!0){if(ve=G.getWireframeAttribute(q),ve===void 0)return;Pe=2}const Oe=q.drawRange,Je=q.attributes.position;let Ne=Oe.start*Pe,$e=(Oe.start+Oe.count)*Pe;he!==null&&(Ne=Math.max(Ne,he.start*Pe),$e=Math.min($e,(he.start+he.count)*Pe)),ve!==null?(Ne=Math.max(Ne,0),$e=Math.min($e,ve.count)):Je!=null&&(Ne=Math.max(Ne,0),$e=Math.min($e,Je.count));const gt=$e-Ne;if(gt<0||gt===1/0)return;pe.setup(j,k,fe,q,ve);let dt,lt=J;if(ve!==null&&(dt=v.get(ve),lt=ie,lt.setIndex(dt)),j.isMesh)k.wireframe===!0?(re.setLineWidth(k.wireframeLinewidth*je()),lt.setMode(P.LINES)):lt.setMode(P.TRIANGLES);else if(j.isLine){let Nt=k.linewidth;Nt===void 0&&(Nt=1),re.setLineWidth(Nt*je()),j.isLineSegments?lt.setMode(P.LINES):j.isLineLoop?lt.setMode(P.LINE_LOOP):lt.setMode(P.LINE_STRIP)}else j.isPoints?lt.setMode(P.POINTS):j.isSprite&&lt.setMode(P.TRIANGLES);if(j.isBatchedMesh)if(ke.get("WEBGL_multi_draw"))lt.renderMultiDraw(j._multiDrawStarts,j._multiDrawCounts,j._multiDrawCount);else{const Nt=j._multiDrawStarts,Te=j._multiDrawCounts,Dt=j._multiDrawCount,st=ve?v.get(ve).bytesPerElement:1,Hn=we.get(k).currentProgram.getUniforms();for(let Ct=0;Ct<Dt;Ct++)Hn.setValue(P,"_gl_DrawID",Ct),lt.render(Nt[Ct]/st,Te[Ct])}else if(j.isInstancedMesh)lt.renderInstances(Ne,gt,j.count);else if(q.isInstancedBufferGeometry){const Nt=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Te=Math.min(q.instanceCount,Nt);lt.renderInstances(Ne,gt,Te)}else lt.render(Ne,gt)};function Ja(M,F,q,k){B!==null&&M.isNodeMaterial&&B.setObject(k,M),ot===!0&&Y.setState(M,q,!1),M.transparent===!0&&M.side===ln&&M.forceSinglePass===!1?(M.side=Ft,M.needsUpdate=!0,Di(M,F,k),M.side=Zn,M.needsUpdate=!0,Di(M,F,k),M.side=ln):Di(M,F,k)}this.compile=function(M,F,q=null){q===null&&(q=M),B!==null&&B.renderStart(M,F,q),E=H.get(q),E.init(F),S.push(E),q.traverseVisible(function(j){j.isLight&&j.layers.test(F.layers)&&(E.pushLight(j),j.castShadow&&E.pushShadow(j))}),M!==q&&M.traverseVisible(function(j){j.isLight&&j.layers.test(F.layers)&&(E.pushLight(j),j.castShadow&&E.pushShadow(j))}),E.setupLights(),B!==null&&B.updateLights(E.state.lightsArray),St=this.localClippingEnabled,ot=Y.init(this.clippingPlanes,St),ot===!0&&Y.setGlobalState(this.clippingPlanes,F),B!==null&&ae.render(E.state.shadowsArray,q,F);const k=new Set;return M.traverse(function(j){if(!(j.isMesh||j.isPoints||j.isLine||j.isSprite))return;const he=j.material;if(he)if(Array.isArray(he))for(let ye=0;ye<he.length;ye++){const fe=he[ye];Ja(fe,q,F,j),k.add(fe)}else Ja(he,q,F,j),k.add(he)}),E=S.pop(),B!==null&&B.renderEnd(),k},this.compileAsync=function(M,F,q=null){const k=this.compile(M,F,q);return new Promise(j=>{function he(){if(k.forEach(function(ye){const ve=we.get(ye).currentProgram;(ve===void 0||ve.isReady())&&k.delete(ye)}),k.size===0){j(M);return}setTimeout(he,10)}ke.get("KHR_parallel_shader_compile")!==null?he():setTimeout(he,10)})};let ir=null;function Oc(M){ir&&ir(M)}function Qa(){kn.stop()}function eo(){kn.start()}const kn=new yc;kn.setAnimationLoop(Oc),typeof self<"u"&&kn.setContext(self),this.setAnimationLoop=function(M){ir=M,se.setAnimationLoop(M),M===null?kn.stop():kn.start()},se.addEventListener("sessionstart",Qa),se.addEventListener("sessionend",eo),this.render=function(M,F){if(F!==void 0&&F.isCamera!==!0){rt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;B!==null&&B.renderStart(M,F);const q=se.enabled===!0&&se.isPresenting===!0,k=D!==null&&(te===null||q)&&D.begin(w,te);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),se.enabled===!0&&se.isPresenting===!0&&(D===null||D.isCompositing()===!1)&&(se.cameraAutoUpdate===!0&&se.updateCamera(F),F=se.getCamera()),M.isScene===!0&&M.onBeforeRender(w,M,F,te),E=H.get(M,S.length),E.init(F),E.state.textureUnits=Re.getTextureUnits(),S.push(E),it.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?pt.setFromArrayCamera(F):Ie.setFromProjectionMatrix(it,en,F.reversedDepth),St=this.localClippingEnabled,ot=Y.init(this.clippingPlanes,St),R=ee.get(M,u.length),R.init(),u.push(R),this.info.render.frame++,se.enabled===!0&&se.isPresenting===!0){const ye=w.xr.getDepthSensingMesh();ye!==null&&sr(ye,F,-1/0,w.sortObjects)}sr(M,F,0,w.sortObjects),R.finish(),B!==null&&B.updateLights(E.state.lightsArray),w.sortObjects===!0&&R.sort(Ce,tt),Me=se.enabled===!1||se.isPresenting===!1||se.hasDepthSensing()===!1,Me&&Se.addToRenderList(R,M),this.info.autoReset===!0&&this.info.reset(),ot===!0&&Y.beginShadows();const j=E.state.shadowsArray;if(ae.render(j,M,F),ot===!0&&Y.endShadows(),(k&&D.hasRenderPass())===!1){const ye=R.opaque,fe=R.transmissive;if(E.setupLights(),F.isArrayCamera){const ve=F.cameras;if(fe.length>0)for(let Pe=0,Oe=ve.length;Pe<Oe;Pe++){const Je=ve[Pe];no(ye,fe,M,Je)}Me&&Se.render(M);for(let Pe=0,Oe=ve.length;Pe<Oe;Pe++){const Je=ve[Pe];to(R,M,Je,Je.viewport)}}else fe.length>0&&no(ye,fe,M,F),Me&&Se.render(M),to(R,M,F)}te!==null&&X===0&&(Re.updateMultisampleRenderTarget(te),Re.updateRenderTargetMipmap(te)),k&&D.end(w),M.isScene===!0&&M.onAfterRender(w,M,F),pe.resetDefaultState(),z=-1,K=null,S.pop(),S.length>0?(E=S[S.length-1],Re.setTextureUnits(E.state.textureUnits),ot===!0&&Y.setGlobalState(w.clippingPlanes,E.state.camera)):E=null,u.pop(),u.length>0?R=u[u.length-1]:R=null,B!==null&&B.renderEnd()};function sr(M,F,q,k){if(M.visible===!1)return;if(M.layers.test(F.layers)){if(M.isGroup)q=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(F);else if(M.isLight)E.pushLight(M),M.castShadow&&E.pushShadow(M);else if(M.isSprite){const ye=F.isArrayCamera?pt:Ie;if(!M.frustumCulled||M.intersectsFrustum(ye)){k&&xt.setFromMatrixPosition(M.matrixWorld).applyMatrix4(it);const fe=ne.update(M),ve=M.material;ve.visible&&R.push(M,fe,ve,q,xt.z,null,F)}}else if(M.isMesh||M.isLine||M.isPoints){const ye=F.isArrayCamera?pt:Ie;if(!M.frustumCulled||M.intersectsFrustum(ye)){const fe=ne.update(M),ve=M.material;if(k&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),xt.copy(M.boundingSphere.center)):(fe.boundingSphere===null&&fe.computeBoundingSphere(),xt.copy(fe.boundingSphere.center)),xt.applyMatrix4(M.matrixWorld).applyMatrix4(it)),Array.isArray(ve)){const Pe=fe.groups;for(let Oe=0,Je=Pe.length;Oe<Je;Oe++){const Ne=Pe[Oe],$e=ve[Ne.materialIndex];$e&&$e.visible&&R.push(M,fe,$e,q,xt.z,Ne,F)}}else ve.visible&&R.push(M,fe,ve,q,xt.z,null,F)}}}const he=M.children;for(let ye=0,fe=he.length;ye<fe;ye++)sr(he[ye],F,q,k)}function to(M,F,q,k){const{opaque:j,transmissive:he,transparent:ye}=M;E.setupLightsView(q),ot===!0&&Y.setGlobalState(w.clippingPlanes,q),k&&re.viewport(le.copy(k)),j.length>0&&Qi(j,F,q),he.length>0&&Qi(he,F,q),ye.length>0&&Qi(ye,F,q),re.buffers.depth.setTest(!0),re.buffers.depth.setMask(!0),re.buffers.color.setMask(!0),re.setPolygonOffset(!1)}function no(M,F,q,k){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[k.id]===void 0){const Ne=ke.has("EXT_color_buffer_half_float")||ke.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[k.id]=new un(1,1,{generateMipmaps:!0,type:Ne?fn:Ht,minFilter:Ei,samples:Math.max(4,Ye.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Qe.workingColorSpace})}const he=E.state.transmissionRenderTarget[k.id],ye=k.viewport||le;he.setSize(ye.z*w.transmissionResolutionScale,ye.w*w.transmissionResolutionScale);const fe=w.getRenderTarget(),ve=w.getActiveCubeFace(),Pe=w.getActiveMipmapLevel();w.setRenderTarget(he),w.getClearColor(Z),de=w.getClearAlpha(),de<1&&w.setClearColor(16777215,.5),w.clear(),Me&&Se.render(q);const Oe=w.toneMapping;w.toneMapping=Tn;const Je=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),E.setupLightsView(k),ot===!0&&Y.setGlobalState(w.clippingPlanes,k),Qi(M,q,k),Re.updateMultisampleRenderTarget(he),Re.updateRenderTargetMipmap(he),ke.has("WEBGL_multisampled_render_to_texture")===!1){let Ne=!1;for(let $e=0,gt=F.length;$e<gt;$e++){const dt=F[$e],{object:lt,geometry:Nt,material:Te,group:Dt}=dt;if(Te.side===ln&&lt.layers.test(k.layers)){const st=Te.side;Te.side=Ft,Te.needsUpdate=!0,io(lt,q,k,Nt,Te,Dt),Te.side=st,Te.needsUpdate=!0,Ne=!0}}Ne===!0&&(Re.updateMultisampleRenderTarget(he),Re.updateRenderTargetMipmap(he))}w.setRenderTarget(fe,ve,Pe),w.setClearColor(Z,de),Je!==void 0&&(k.viewport=Je),w.toneMapping=Oe}function Qi(M,F,q){const k=F.isScene===!0?F.overrideMaterial:null;for(let j=0,he=M.length;j<he;j++){const ye=M[j],{object:fe,geometry:ve,group:Pe}=ye;let Oe=ye.material;Oe.allowOverride===!0&&k!==null&&(Oe=k),fe.layers.test(q.layers)&&io(fe,F,q,ve,Oe,Pe)}}function io(M,F,q,k,j,he){B!==null&&j.isNodeMaterial&&B.setObject(M,j),M.onBeforeRender(w,F,q,k,j,he),M.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),j.onBeforeRender(w,F,q,k,M,he),j.transparent===!0&&j.side===ln&&j.forceSinglePass===!1?(j.side=Ft,j.needsUpdate=!0,w.renderBufferDirect(q,F,k,j,M,he),j.side=Zn,j.needsUpdate=!0,w.renderBufferDirect(q,F,k,j,M,he),j.side=ln):w.renderBufferDirect(q,F,k,j,M,he),M.onAfterRender(w,F,q,k,j,he)}function so(M){let F=0;for(const q of M)q.texture!==null&&F++;return F}function Di(M,F,q){F.isScene!==!0&&(F=U);const k=we.get(M),j=E.state.lights,he=E.state.shadowsArray,ye=j.state.version,fe=Q.getParameters(M,j.state,he,F,q,E.state.lightProbeGridArray),ve=Q.getProgramCacheKey(fe);let Pe=k.programs;k.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?F.environment:null,k.fog=F.fog;const Oe=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;k.envMap=A.get(M.envMap||k.environment,Oe),k.envMapRotation=k.environment!==null&&M.envMap===null?F.environmentRotation:M.envMapRotation,Pe===void 0&&(M.addEventListener("dispose",We),Pe=new Map,k.programs=Pe,k.programVariants=new Map);let Je=Pe.get(ve);if(Je!==void 0){if(k.currentProgram===Je&&k.lightsStateVersion===ye)return ao(M,fe),Je}else fe.uniforms=Q.getUniforms(M),B!==null&&M.isNodeMaterial&&B.build(M,q,fe),M.onBeforeCompile(fe,w),Je=Q.acquireProgram(fe,ve),Pe.set(ve,Je),k.uniforms=fe.uniforms;const Ne=k.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(Ne.clippingPlanes=Y.uniform),ao(M,fe),k.needsLights=kc(M),k.lightsStateVersion=ye,k.needsLights&&(Ne.ambientLightColor.value=j.state.ambient,Ne.sunLights.value=j.state.sun,Ne.sunLightShadows.value=j.state.sunShadow,Ne.directionalLights.value=j.state.directional,Ne.directionalLightShadows.value=j.state.directionalShadow,Ne.spotLights.value=j.state.spot,Ne.spotLightShadows.value=j.state.spotShadow,Ne.rectAreaLights.value=j.state.rectArea,Ne.ltc_1.value=j.state.rectAreaLTC1,Ne.ltc_2.value=j.state.rectAreaLTC2,Ne.pointLights.value=j.state.point,Ne.pointLightShadows.value=j.state.pointShadow,Ne.hemisphereLights.value=j.state.hemi,Ne.sunShadowMatrix.value=j.state.sunShadowMatrix,Ne.sunShadowCascade.value=j.state.sunShadowCascade,Ne.directionalShadowMatrix.value=j.state.directionalShadowMatrix,Ne.spotLightMatrix.value=j.state.spotLightMatrix,Ne.spotLightMap.value=j.state.spotLightMap,Ne.pointShadowMatrix.value=j.state.pointShadowMatrix),k.numLightProbeGrids=so(E.state.lightProbeGridArray),k.currentProgram=Je,k.uniformsList=null,Je}function Bc(M,F,q,k,j){const he=we.get(M),ye=he.currentProgram.id+","+k+","+j;let fe=he.programVariants.get(ye);return fe===void 0?(fe=Di(M,F,q),he.programVariants.set(ye,fe)):(he.currentProgram=fe,he.uniformsList=null,he.outputColorSpace=k,he.toneMapping=j),fe}function ro(M){if(M.uniformsList===null){const F=M.currentProgram.getUniforms();M.uniformsList=Hs.seqWithValue(F.seq,M.uniforms)}return M.uniformsList}function ao(M,F){const q=we.get(M);q.outputColorSpace=F.outputColorSpace,q.batching=F.batching,q.batchingColor=F.batchingColor,q.instancing=F.instancing,q.instancingColor=F.instancingColor,q.instancingMorph=F.instancingMorph,q.skinning=F.skinning,q.morphTargets=F.morphTargets,q.morphNormals=F.morphNormals,q.morphColors=F.morphColors,q.morphTargetsCount=F.morphTargetsCount,q.numClippingPlanes=F.numClippingPlanes,q.numIntersection=F.numClipIntersection,q.vertexAlphas=F.vertexAlphas,q.vertexTangents=F.vertexTangents,q.toneMapping=F.toneMapping}function zc(M,F,q,k,j){F.isScene!==!0&&(F=U),Re.resetTextureUnits();const he=F.fog,ye=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?F.environment:null,fe=te===null?w.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:Qe.workingColorSpace,ve=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,Pe=A.get(k.envMap||ye,ve),Oe=k.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,Je=!!q.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Ne=!!q.morphAttributes.position,$e=!!q.morphAttributes.normal,gt=!!q.morphAttributes.color;let dt=Tn;k.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(dt=w.toneMapping);const lt=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,Nt=lt!==void 0?lt.length:0,Te=we.get(k),Dt=E.state.lights;if(ot===!0&&(St===!0||M!==K)){const ht=M===K&&k.id===z;Y.setState(k,M,ht)}let st=!1,Hn=!1;k.version===Te.__version?Te.needsLights&&Te.lightsStateVersion!==Dt.state.version||j.isBatchedMesh&&Te.batching===!1||!j.isBatchedMesh&&Te.batching===!0||j.isBatchedMesh&&Te.batchingColor===!0&&j._colorsTexture===null||j.isBatchedMesh&&Te.batchingColor===!1&&j._colorsTexture!==null||j.isInstancedMesh&&Te.instancing===!1||!j.isInstancedMesh&&Te.instancing===!0||j.isSkinnedMesh&&Te.skinning===!1||!j.isSkinnedMesh&&Te.skinning===!0||j.isInstancedMesh&&Te.instancingColor===!0&&j.instanceColor===null||j.isInstancedMesh&&Te.instancingColor===!1&&j.instanceColor!==null||j.isInstancedMesh&&Te.instancingMorph===!0&&j.morphTexture===null||j.isInstancedMesh&&Te.instancingMorph===!1&&j.morphTexture!==null||Te.envMap!==Pe||k.fog===!0&&Te.fog!==he||Te.numClippingPlanes!==void 0&&(Te.numClippingPlanes!==Y.numPlanes||Te.numIntersection!==Y.numIntersection)||Te.vertexAlphas!==Oe||Te.vertexTangents!==Je||Te.morphTargets!==Ne||Te.morphNormals!==$e||Te.morphColors!==gt||Te.morphTargetsCount!==Nt||Te.numLightProbeGrids!==so(E.state.lightProbeGridArray)?st=!0:(Te.outputColorSpace!==fe||Te.toneMapping!==dt)&&(Hn=!0):(st=!0,Te.__version=k.version);let Ct=Te.currentProgram;(st===!0||Hn===!0)&&(Ct=Hn===!0?Bc(k,F,j,fe,dt):Di(k,F,j),B&&k.isNodeMaterial&&B.onUpdateProgram(k,Ct,Te));let es=!1,Nn=!1,jn=!1;const et=Ct.getUniforms(),At=Te.uniforms;if(re.useProgram(Ct.program)&&(es=!0,Nn=!0,jn=!0),k.id!==z&&(z=k.id,Nn=!0),es||K!==M){re.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),et.setValue(P,"projectionMatrix",M.projectionMatrix),et.setValue(P,"viewMatrix",M.matrixWorldInverse);const Et=et.map.cameraPosition;Et!==void 0&&Et.setValue(P,vt.setFromMatrixPosition(M.matrixWorld)),Ye.logarithmicDepthBuffer&&et.setValue(P,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&et.setValue(P,"isOrthographic",M.isOrthographicCamera===!0),K!==M&&(K=M,Nn=!0,jn=!0)}if(Te.needsLights&&(Dt.state.sunShadowMap.length>0&&et.setValue(P,"sunShadowMap",Dt.state.sunShadowMap,Re),Dt.state.directionalShadowMap.length>0&&et.setValue(P,"directionalShadowMap",Dt.state.directionalShadowMap,Re),Dt.state.spotShadowMap.length>0&&et.setValue(P,"spotShadowMap",Dt.state.spotShadowMap,Re),Dt.state.pointShadowMap.length>0&&et.setValue(P,"pointShadowMap",Dt.state.pointShadowMap,Re)),j.isSkinnedMesh){et.setOptional(P,j,"bindMatrix"),et.setOptional(P,j,"bindMatrixInverse");const ht=j.skeleton;ht&&(ht.boneTexture===null&&ht.computeBoneTexture(),et.setValue(P,"boneTexture",ht.boneTexture,Re))}j.isBatchedMesh&&(et.setOptional(P,j,"batchingTexture"),et.setValue(P,"batchingTexture",j._matricesTexture,Re),et.setOptional(P,j,"batchingIdTexture"),et.setValue(P,"batchingIdTexture",j._indirectTexture,Re),et.setOptional(P,j,"batchingColorTexture"),j._colorsTexture!==null&&et.setValue(P,"batchingColorTexture",j._colorsTexture,Re));const qt=q.morphAttributes;if((qt.position!==void 0||qt.normal!==void 0||qt.color!==void 0)&&C.update(j,q,Ct),(Nn||Te.receiveShadow!==j.receiveShadow)&&(Te.receiveShadow=j.receiveShadow,et.setValue(P,"receiveShadow",j.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&F.environment!==null&&(At.envMapIntensity.value=F.environmentIntensity),At.dfgLUT!==void 0&&(At.dfgLUT.value=Ag()),Nn){if(et.setValue(P,"toneMappingExposure",w.toneMappingExposure),Te.needsLights&&Gc(At,jn),he&&k.fog===!0&&ce.refreshFogUniforms(At,he),ce.refreshMaterialUniforms(At,k,ue,Ae,E.state.transmissionRenderTarget[M.id]),Te.needsLights&&Te.numLightProbeGrids>0){const ht=b;let Et=0;for(const tn of E.state.lightProbeGridArray)tn.texture!==null&&(ht.textures[Et]=tn.texture,ht.min[Et]=tn.boundingBox.min,ht.max[Et]=tn.boundingBox.max,ht.resolution[Et]=tn.resolution,ht.intensity[Et]=tn.intensity,Et++);for(const tn in ht)ht[tn].length=Et;At.probesSH.value=ht.textures,At.probesMin.value=ht.min,At.probesMax.value=ht.max,At.probesResolution.value=ht.resolution,At.probesIntensity.value=ht.intensity}Hs.upload(P,ro(Te),At,Re)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(Hs.upload(P,ro(Te),At,Re),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&et.setValue(P,"center",j.center),et.setValue(P,"modelViewMatrix",j.modelViewMatrix),et.setValue(P,"normalMatrix",j.normalMatrix),et.setValue(P,"modelMatrix",j.matrixWorld),k.uniformsGroups!==void 0){const ht=k.uniformsGroups;for(let Et=0,tn=ht.length;Et<tn;Et++){const lo=ht[Et];me.update(lo,Ct),me.bind(lo,Ct)}}return Ct}function Gc(M,F){M.ambientLightColor.needsUpdate=F,M.sunLights.needsUpdate=F,M.sunLightShadows.needsUpdate=F,M.directionalLights.needsUpdate=F,M.directionalLightShadows.needsUpdate=F,M.pointLights.needsUpdate=F,M.pointLightShadows.needsUpdate=F,M.spotLights.needsUpdate=F,M.spotLightShadows.needsUpdate=F,M.rectAreaLights.needsUpdate=F,M.hemisphereLights.needsUpdate=F}function kc(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return X},this.getRenderTarget=function(){return te},this.setRenderTargetTextures=function(M,F,q){const k=we.get(M);k.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),we.get(M.texture).__webglTexture=F,we.get(M.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:q,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,F){const q=we.get(M);q.__webglFramebuffer=F,q.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(M,F=0,q=0){te=M,$=F,X=q;let k=null,j=!1,he=!1;if(M){const fe=we.get(M);if(fe.__useDefaultFramebuffer!==void 0){re.bindFramebuffer(P.FRAMEBUFFER,fe.__webglFramebuffer),le.copy(M.viewport),_e.copy(M.scissor),Ge=M.scissorTest,re.viewport(le),re.scissor(_e),re.setScissorTest(Ge),z=-1;return}else if(fe.__webglFramebuffer===void 0)Re.setupRenderTarget(M);else if(fe.__hasExternalTextures)Re.rebindTextures(M,we.get(M.texture).__webglTexture,we.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){const Oe=M.depthTexture;if(fe.__boundDepthTexture!==Oe){if(Oe!==null&&we.has(Oe)&&(M.width!==Oe.image.width||M.height!==Oe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Re.setupDepthRenderbuffer(M)}}const ve=M.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(he=!0);const Pe=we.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Pe[F])?k=Pe[F][q]:k=Pe[F],j=!0):M.samples>0&&Re.useMultisampledRTT(M)===!1?k=we.get(M).__webglMultisampledFramebuffer:Array.isArray(Pe)?k=Pe[q]:k=Pe,le.copy(M.viewport),_e.copy(M.scissor),Ge=M.scissorTest}else le.copy(Ee).multiplyScalar(ue).round(),_e.copy(He).multiplyScalar(ue).round(),Ge=nt;if(q!==0&&(k=I),re.bindFramebuffer(P.FRAMEBUFFER,k)&&re.drawBuffers(M,k),re.viewport(le),re.scissor(_e),re.setScissorTest(Ge),j){const fe=we.get(M.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+F,fe.__webglTexture,q)}else if(he){const fe=F;for(let ve=0;ve<M.textures.length;ve++){const Pe=we.get(M.textures[ve]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+ve,Pe.__webglTexture,q,fe)}}else if(M!==null&&q!==0){const fe=we.get(M.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,fe.__webglTexture,q)}z=-1};function oo(M){const F=we.get(M);return(F.__readFormat!==M.format||F.__readType!==M.type)&&(F.__readFormat=M.format,F.__readType=M.type,F.__formatReadable=Ye.textureFormatReadable(M.format),F.__typeReadable=Ye.textureTypeReadable(M.type)),F}this.readRenderTargetPixels=function(M,F,q,k,j,he,ye,fe=0){if(!(M&&M.isWebGLRenderTarget)){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=we.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&ye!==void 0&&(ve=ve[ye]),Array.isArray(ve)&&(ve=ve[0]),ve){const Pe=re.getBoundFramebuffer(P.READ_FRAMEBUFFER);re.bindFramebuffer(P.READ_FRAMEBUFFER,ve);try{const Oe=M.textures[fe],Je=Oe.format,Ne=Oe.type;M.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+fe);const $e=oo(Oe);if($e.__formatReadable===!1){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if($e.__typeReadable===!1){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=M.width-k&&q>=0&&q<=M.height-j&&P.readPixels(F,q,k,j,oe.convert(Je),oe.convert(Ne),he)}finally{re.bindFramebuffer(P.READ_FRAMEBUFFER,Pe)}}},this.readRenderTargetPixelsAsync=async function(M,F,q,k,j,he,ye,fe=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=we.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&ye!==void 0&&(ve=ve[ye]),Array.isArray(ve)&&(ve=ve[0]),ve)if(F>=0&&F<=M.width-k&&q>=0&&q<=M.height-j){const Pe=re.getBoundFramebuffer(P.READ_FRAMEBUFFER);re.bindFramebuffer(P.READ_FRAMEBUFFER,ve);const Oe=M.textures[fe],Je=Oe.format,Ne=Oe.type;M.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+fe);const $e=oo(Oe);if($e.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if($e.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const gt=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,gt),P.bufferData(P.PIXEL_PACK_BUFFER,he.byteLength,P.STREAM_READ),P.readPixels(F,q,k,j,oe.convert(Je),oe.convert(Ne),0),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),re.bindFramebuffer(P.READ_FRAMEBUFFER,Pe);const dt=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await Mh(P,dt,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,gt),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,he),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),P.deleteBuffer(gt),P.deleteSync(dt),he}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,F=null,q=0){const k=Math.pow(2,-q),j=Math.floor(M.image.width*k),he=Math.floor(M.image.height*k),ye=F!==null?F.x:0,fe=F!==null?F.y:0;Re.setTexture2D(M,0),re.activeTexture(P.TEXTURE0),P.copyTexSubImage2D(P.TEXTURE_2D,q,0,0,ye,fe,j,he),re.unbindTexture()},this.copyTextureToTexture=function(M,F,q=null,k=null,j=0,he=0){let ye,fe,ve,Pe,Oe,Je,Ne,$e,gt;const dt=M.isCompressedTexture?M.mipmaps[he]:M.image;if(q!==null)ye=q.max.x-q.min.x,fe=q.max.y-q.min.y,ve=q.isBox3?q.max.z-q.min.z:1,Pe=q.min.x,Oe=q.min.y,Je=q.isBox3?q.min.z:0;else{const et=Math.pow(2,-j);ye=Math.floor(M.width*et),fe=Math.floor(M.height*et),M.isDataArrayTexture?ve=dt.depth:M.isData3DTexture?ve=Math.floor(dt.depth*et):ve=1,Pe=0,Oe=0,Je=0}k!==null?(Ne=k.x,$e=k.y,gt=k.z):(Ne=0,$e=0,gt=0);const lt=oe.convert(F.format),Nt=oe.convert(F.type);let Te;F.isData3DTexture?(Re.setTexture3D(F,0),Te=P.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Re.setTexture2DArray(F,0),Te=P.TEXTURE_2D_ARRAY):(Re.setTexture2D(F,0),Te=P.TEXTURE_2D),re.activeTexture(P.TEXTURE0),re.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,F.flipY),re.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),re.pixelStorei(P.UNPACK_ALIGNMENT,F.unpackAlignment);const Dt=re.getParameter(P.UNPACK_ROW_LENGTH),st=re.getParameter(P.UNPACK_IMAGE_HEIGHT),Hn=re.getParameter(P.UNPACK_SKIP_PIXELS),Ct=re.getParameter(P.UNPACK_SKIP_ROWS),es=re.getParameter(P.UNPACK_SKIP_IMAGES);re.pixelStorei(P.UNPACK_ROW_LENGTH,dt.width),re.pixelStorei(P.UNPACK_IMAGE_HEIGHT,dt.height),re.pixelStorei(P.UNPACK_SKIP_PIXELS,Pe),re.pixelStorei(P.UNPACK_SKIP_ROWS,Oe),re.pixelStorei(P.UNPACK_SKIP_IMAGES,Je);const Nn=M.isDataArrayTexture||M.isData3DTexture,jn=F.isDataArrayTexture||F.isData3DTexture;if(M.isDepthTexture){const et=we.get(M),At=we.get(F),qt=we.get(et.__renderTarget),ht=we.get(At.__renderTarget);re.bindFramebuffer(P.READ_FRAMEBUFFER,qt.__webglFramebuffer),re.bindFramebuffer(P.DRAW_FRAMEBUFFER,ht.__webglFramebuffer);for(let Et=0;Et<ve;Et++)Nn&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,we.get(M).__webglTexture,j,Je+Et),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,we.get(F).__webglTexture,he,gt+Et)),P.blitFramebuffer(Pe,Oe,Pe+ye,Oe+fe,Ne,$e,Ne+ye,$e+fe,P.DEPTH_BUFFER_BIT,P.NEAREST);re.bindFramebuffer(P.READ_FRAMEBUFFER,null),re.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(j!==0||M.isRenderTargetTexture||we.has(M)){const et=we.get(M),At=we.get(F);re.bindFramebuffer(P.READ_FRAMEBUFFER,O),re.bindFramebuffer(P.DRAW_FRAMEBUFFER,V);for(let qt=0;qt<ve;qt++)Nn?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,et.__webglTexture,j,Je+qt):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,et.__webglTexture,j),jn?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,At.__webglTexture,he,gt+qt):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,At.__webglTexture,he),j!==0?P.blitFramebuffer(Pe,Oe,Pe+ye,Oe+fe,Ne,$e,Ne+ye,$e+fe,P.COLOR_BUFFER_BIT,P.NEAREST):jn?P.copyTexSubImage3D(Te,he,Ne,$e,gt+qt,Pe,Oe,ye,fe):P.copyTexSubImage2D(Te,he,Ne,$e,Pe,Oe,ye,fe);re.bindFramebuffer(P.READ_FRAMEBUFFER,null),re.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else jn?M.isDataTexture||M.isData3DTexture?P.texSubImage3D(Te,he,Ne,$e,gt,ye,fe,ve,lt,Nt,dt.data):F.isCompressedArrayTexture?P.compressedTexSubImage3D(Te,he,Ne,$e,gt,dt.width,dt.height,ve,lt,dt.data):P.texSubImage3D(Te,he,Ne,$e,gt,ye,fe,ve,lt,Nt,dt):M.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,he,Ne,$e,ye,fe,lt,Nt,dt.data):M.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,he,Ne,$e,dt.width,dt.height,lt,dt.data):P.texSubImage2D(P.TEXTURE_2D,he,Ne,$e,ye,fe,lt,Nt,dt);re.pixelStorei(P.UNPACK_ROW_LENGTH,Dt),re.pixelStorei(P.UNPACK_IMAGE_HEIGHT,st),re.pixelStorei(P.UNPACK_SKIP_PIXELS,Hn),re.pixelStorei(P.UNPACK_SKIP_ROWS,Ct),re.pixelStorei(P.UNPACK_SKIP_IMAGES,es),he===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&P.generateMipmap(Te),re.unbindTexture()},this.initRenderTarget=function(M){we.get(M).__webglFramebuffer===void 0&&Re.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?Re.setTextureCube(M,0):M.isData3DTexture?Re.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?Re.setTexture2DArray(M,0):Re.setTexture2D(M,0),re.unbindTexture()},this.resetState=function(){$=0,X=0,te=null,re.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return en}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Qe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Qe._getUnpackColorSpace()}}const El=i=>{if(typeof document>"u")return null;const e=document.createElement("canvas");e.width=256,e.height=128;const t=e.getContext("2d");if(!t)return null;t.clearRect(0,0,e.width,e.height),t.fillStyle="#e7e5e4",t.font="bold 20px monospace",i.forEach((s,r)=>{t.fillText(s,12,34+r*34)});const n=new df(e);return n.needsUpdate=!0,n},Fr=(i,e,t,n,s,r)=>{const o=new Jt;o.name=i;const l=new Yn({color:1841431,roughness:.95}),c=new Yn({color:5722958,roughness:.85});r.materials.push(l,c);const d=new _i(.18,.34,e*.68,8),f=new Ks(.18,12,10);r.geometries.push(d,f);const m=new ct(d,l);m.position.y=e*.34;const h=new ct(f,l);if(h.position.y=e*.78,o.add(m,h),t){const x=new _i(.04,.04,.45,6),_=new _i(.08,.09,.22,8),y=new Ks(.055,8,8),g=new gi({color:16498468});r.geometries.push(x,_,y),r.materials.push(g);const p=new ct(x,c);p.position.set(.24,e*.64,-.18),p.rotation.x=Math.PI/2.4,p.rotation.z=-.35;const T=new ct(_,c);T.name="OilLanternMesh",T.position.set(.42,e*.72,-.36);const L=new ct(y,g);L.position.set(.42,e*.72,-.36),o.add(p,T,L)}if(n){const x=new wn(.1,.65,.42);r.geometries.push(x);const _=new ct(x,c);_.position.set(.32,e*.45,-.05),o.add(_)}if(s){const x=new _i(.025,.025,e*.95,6);r.geometries.push(x);const _=new ct(x,c);_.position.set(-.32,e*.48,-.08),o.add(_)}return o},Rg=({phase:i,mood:e})=>{const t=De.useRef(null),n=De.useRef(ar(i)),[s,r]=De.useState(!1);De.useEffect(()=>{n.current=ar(i)},[i]),De.useEffect(()=>{const c=t.current;if(!c)return;let d;try{d=new wg({antialias:!0,alpha:!1,powerPreference:"default"})}catch{r(!1);return}const f=Math.max(320,c.clientWidth||640),m=Math.max(200,c.clientHeight||256);d.setSize(f,m),d.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),d.toneMapping=La,d.toneMappingExposure=1.05,c.innerHTML="",c.appendChild(d.domElement),r(!0);const h={geometries:[],materials:[],textures:[]},x=new Zh;x.name="LaplaceDiscoveryScene",x.background=new Ze(1315344),x.fog=new ka(1512466,.085);const _=new kt(46,f/m,.1,40);_.name="MainCamera";const y=n.current;_.position.set(...y.cameraPos);const g=new W(...y.cameraLookAt);_.lookAt(g);const p=new wf(4472892,.48);p.name="AmbientLight",x.add(p);const T=new Jt;T.name="CorridorGroup";const L=new Yn({color:1512466,roughness:.95}),b=new Yn({color:789001,roughness:.98}),R=new Yn({color:2696484,roughness:.92}),E=new Yn({color:3880242,roughness:.9}),u=new Yn({color:3418144,roughness:.85});h.materials.push(L,b,R,E,u);const S=new Mn(7.2,18),D=new Mn(18,4.4),w=new Mn(7.2,4.4),N=new wn(.42,4.2,.48),B=new wn(6.4,.42,.48),I=new wn(1.45,2.75,.14);h.geometries.push(S,D,w,N,B,I);const O=new ct(S,L);O.name="Floor",O.rotation.x=-Math.PI/2,O.position.set(0,0,-2);const V=new ct(S,b);V.name="Ceiling",V.rotation.x=Math.PI/2,V.position.set(0,4.2,-2);const $=new ct(D,R);$.name="LeftWall",$.rotation.y=Math.PI/2,$.position.set(-3.2,2.1,-2);const X=new ct(D,R);X.name="RightWall",X.rotation.y=-Math.PI/2,X.position.set(3.2,2.1,-2);const te=new ct(w,R);te.position.set(0,2.1,-6.9);const z=new Jt;z.name="StoneArches",[-5.2,-2.4,.4,3.2].forEach(ee=>{const H=new ct(N,E);H.position.set(-3,2.1,ee);const Y=new ct(N,E);Y.position.set(3,2.1,ee);const ae=new ct(B,E);ae.position.set(0,4,ee),z.add(H,Y,ae)});const K=new Jt;K.name="ChalkEquations";const le=[],_e=new Mn(1.9,.95);h.geometries.push(_e);const Ge=El(["Σ(x) = Δt","Andar XX","N ↑ · 12 passos"]),Z=El(["∂ψ / ∂t","XX → XXIII","Arco VII"]);if(Ge){h.textures.push(Ge);const ee=new gi({map:Ge,transparent:!0,opacity:.1,depthWrite:!1});h.materials.push(ee),le.push(ee);const H=new ct(_e,ee);H.position.set(-3.12,1.9,-2.2),H.rotation.y=Math.PI/2,K.add(H)}if(Z){h.textures.push(Z);const ee=new gi({map:Z,transparent:!0,opacity:.1,depthWrite:!1});h.materials.push(ee),le.push(ee);const H=new ct(_e,ee);H.position.set(3.12,1.95,-3.1),H.rotation.y=-Math.PI/2,K.add(H)}const de=new Jt;de.name="DoorPivot",de.position.set(.15,0,-6.5);const be=new ct(I,u);be.name="DoorLeaf",be.position.set(.72,1.38,0),de.add(be),T.add(O,V,$,X,te,z,K,de),x.add(T);const Ae=new Jt;Ae.name="PartyGroup",Ae.position.set(-1.15,0,y.partyPosZ);const ue=Fr("Scout1",1.82,!0,!1,!1,h);ue.position.set(.55,0,0);const Ce=Fr("Scout2",1.74,!1,!0,!1,h);Ce.position.set(-.22,0,.55);const tt=Fr("Scout3",1.68,!1,!1,!0,h);tt.position.set(-.82,0,1.05);const Ee=new Ot;Ee.position.set(...y.lanternTarget),x.add(Ee);const He=new Ef(16498468,y.lanternIntensity,22,Math.PI/4.2,.55,1.4);He.name="LanternSpotLight",He.position.set(.42,1.35,-.4),He.target=Ee,ue.add(He);const nt=new Tf(16096779,3.2,7.5,1.8);nt.name="LanternPointLight",nt.position.set(.42,1.35,-.25),ue.add(nt),Ae.add(ue,Ce,tt),x.add(Ae);const Ie=70,pt=new Float32Array(Ie*3);for(let ee=0;ee<Ie;ee++)pt[ee*3]=(Math.random()-.5)*4.8,pt[ee*3+1]=.4+Math.random()*2.8,pt[ee*3+2]=-5.8+Math.random()*8.5;const ot=new Wt;ot.setAttribute("position",new Bn(pt,3));const St=new gc({color:16639626,size:.045,transparent:!0,opacity:0,depthWrite:!1});h.geometries.push(ot),h.materials.push(St);const it=new cf(ot,St);it.name="DustParticles",x.add(it);const vt=new Jt;vt.name="LaplaceGroup",vt.position.set(.95,0,-5.2);const xt=new Mf,U={surprised:xt.load(ns("surprised")),neutral:xt.load(ns("neutral")),happy:xt.load(ns("happy"))};Object.values(U).forEach(ee=>{ee.colorSpace=Gt,h.textures.push(ee)});const Me=new Mn(2.55,2.55),je=new gi({map:U.surprised,color:new Ze(328965),transparent:!0,opacity:0,alphaTest:.05,depthWrite:!0,side:ln});h.geometries.push(Me),h.materials.push(je);const P=new ct(Me,je);P.name="LaplaceBillboard",P.position.set(0,1.28,0);const ut=new ja(.85,24),ke=new gi({color:0,transparent:!0,opacity:0,depthWrite:!1});h.geometries.push(ut),h.materials.push(ke);const Ye=new ct(ut,ke);Ye.name="ContactShadow",Ye.rotation.x=-Math.PI/2,Ye.position.set(0,.02,0),vt.add(P,Ye),x.add(vt);const re=()=>{if(!c)return;const ee=Math.max(320,c.clientWidth||640),H=Math.max(200,c.clientHeight||256);_.aspect=ee/H,_.updateProjectionMatrix(),d.setSize(ee,H)};window.addEventListener("resize",re);let Ue=0;const we=new Nf,Re=new W,A=new W,v=new W;let G=.04,ne=.9,Q="surprised";const ce=()=>{Ue=requestAnimationFrame(ce);const ee=we.getElapsedTime(),H=n.current;Re.set(...H.cameraPos),A.set(...H.cameraLookAt),_.position.lerp(Re,.05),g.lerp(A,.06),_.lookAt(g),Ae.visible=H.partyVisible,Ae.position.z=jt.lerp(Ae.position.z,H.partyPosZ,.055),H.partyWalking?(ue.position.y=Math.abs(Math.sin(ee*5.2))*.065,Ce.position.y=Math.abs(Math.sin(ee*5.2+1.1))*.06,tt.position.y=Math.abs(Math.sin(ee*5.2+2.2))*.055):(ue.position.y=jt.lerp(ue.position.y,0,.12),Ce.position.y=jt.lerp(Ce.position.y,0,.12),tt.position.y=jt.lerp(tt.position.y,0,.12));const Y=1+Math.sin(ee*14)*.05+Math.cos(ee*23)*.03;He.intensity=jt.lerp(He.intensity,H.lanternIntensity*Y,.08),nt.intensity=H.partyVisible?3.2*Y:.2,v.set(...H.lanternTarget),H.lanternSweep&&(v.x+=Math.sin(ee*1.45)*1.85,v.y+=Math.cos(ee*1.1)*.25),Ee.position.lerp(v,.07),de.rotation.y=jt.lerp(de.rotation.y,H.doorAngleY,.06),le.forEach(Se=>{Se.opacity=jt.lerp(Se.opacity,H.chalkOpacity,.06)}),St.opacity=jt.lerp(St.opacity,H.dustOpacity,.05),it.position.y=Math.sin(ee*.6)*.12;const ae=H.laplaceMood==="happy"?"happy":H.laplaceMood==="neutral"?"neutral":"surprised";ae!==Q&&(Q=ae,je.map=U[ae],je.needsUpdate=!0),vt.visible=H.laplaceVisible||je.opacity>.01,G=jt.lerp(G,H.laplaceBrightness,.07),je.color.setRGB(G,G,G),je.opacity=jt.lerp(je.opacity,H.laplaceOpacity,.08),ne=jt.lerp(ne,H.laplaceScale,.07),P.scale.set(ne,ne,1),ke.opacity=jt.lerp(ke.opacity,H.shadowOpacity,.08),d.render(x,_)};return ce(),()=>{cancelAnimationFrame(Ue),window.removeEventListener("resize",re),h.geometries.forEach(ee=>ee.dispose()),h.materials.forEach(ee=>ee.dispose()),h.textures.forEach(ee=>ee.dispose()),d.dispose(),d.domElement.parentNode===c&&c.removeChild(d.domElement)}},[]);const o=ar(i),l=ns(e);return a.jsx("div",{ref:t,"data-testid":"laplace-three-stage","data-webgl-ready":s?"true":"false",className:"absolute inset-0 w-full h-full bg-stone-950",children:!s&&a.jsxs("div",{className:"absolute inset-0 flex items-end justify-between px-8 pb-2",children:[a.jsx("div",{"data-testid":"laplace-party-scouts",style:{opacity:o.partyVisible?1:0},className:"text-xs font-mono text-stone-400",children:"Esquadrão (Lampião a Óleo)"}),o.laplaceVisible&&a.jsx("img",{src:l,alt:"Laplace no corredor do Limiar","data-testid":"laplace-cutscene-portrait",className:`h-52 w-auto object-contain select-none ${o.laplaceBrightness>.5?"brightness-100 opacity-100":"brightness-0 opacity-70"}`})]})})},Ng=20,Fc=({isOpen:i,onComplete:e,isSoundOn:t=!0,voicePlayer:n,instantText:s=!1})=>{const[r,o]=De.useState(0),[l,c]=De.useState(""),[d,f]=De.useState(!1),[m,h]=De.useState(t),x=De.useRef(n??null);x.current||(x.current=Al()),De.useEffect(()=>{n&&(x.current=n)},[n]),De.useEffect(()=>{h(t)},[t]),De.useEffect(()=>{i||(o(0),x.current?.stop())},[i]),De.useEffect(()=>{m||x.current?.stop()},[m]),De.useEffect(()=>()=>{x.current?.stop()},[]);const _=Ii[r]??Ii[0],y=r>=Ii.length-1;if(De.useEffect(()=>{if(!i)return;if(_.playVoice&&m&&x.current?.playCue(_.mood),s){c(_.text),f(!1);return}c(""),f(!0);let L=0;const b=setInterval(()=>{L+=1,c(_.text.slice(0,L)),L>=_.text.length&&(clearInterval(b),f(!1))},Ng);return()=>clearInterval(b)},[i,_,m,s]),!i)return null;const g=()=>{if(d){c(_.text),f(!1);return}if(y){x.current?.stop(),e();return}o(L=>Math.min(Ii.length-1,L+1))},p=()=>{x.current?.stop(),e()},T=()=>{h(L=>!L)};return a.jsxs("div",{role:"dialog","aria-modal":"true","aria-label":"Encontro com Laplace no Limiar","data-testid":"laplace-discovery-cutscene","data-phase":_.phase,className:"fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4 tabular-nums",children:[a.jsx("style",{children:`
                @keyframes laplaceCompassTremble {
                    0%, 100% { transform: rotate(-18deg); }
                    25% { transform: rotate(22deg); }
                    50% { transform: rotate(-8deg); }
                    75% { transform: rotate(14deg); }
                }
                @keyframes laplaceEchoRing {
                    0% { transform: scale(0.6); opacity: 0.65; }
                    100% { transform: scale(1.75); opacity: 0; }
                }
                .laplace-compass-needle { transform-origin: center; animation: laplaceCompassTremble 1.6s ease-in-out infinite; }
                .laplace-echo-ring { transform-origin: center; animation: laplaceEchoRing 2.1s ease-out infinite; }
            `}),a.jsxs("div",{className:"w-full max-w-2xl bg-stone-900 border-2 border-stone-700 rounded overflow-hidden flex flex-col",children:[a.jsxs("div",{className:"px-4 py-2.5 bg-stone-950 border-b border-stone-700 flex items-center justify-between text-xs gap-2",children:[a.jsxs("span",{className:"font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider",children:[a.jsx(Sn,{size:13,"aria-hidden":!0}),"Ecos nas Galerias · Andar 20 do Limiar"]}),a.jsxs("div",{className:"flex items-center gap-2.5",children:[a.jsxs("button",{type:"button","data-testid":"laplace-cutscene-sound-toggle",onClick:T,"aria-label":m?"Silenciar voz de Laplace":"Ativar voz de Laplace","aria-pressed":m,className:"px-2 py-1 rounded bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 flex items-center gap-1 transition-colors",children:[m?a.jsx(zl,{size:12,"aria-hidden":!0}):a.jsx(mu,{size:12,"aria-hidden":!0}),a.jsx("span",{children:m?"Som":"Mudo"})]}),a.jsxs("span",{className:"text-stone-400 font-mono",children:[r+1,"/",Ii.length]})]})]}),a.jsxs("div",{className:"relative h-64 sm:h-72 bg-stone-950 overflow-hidden border-b border-stone-700",children:[a.jsx(Rg,{phase:_.phase,mood:_.mood}),_.phase==="echoes"&&a.jsxs("div",{className:"absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none",children:[a.jsxs("div",{className:"relative flex items-center justify-center w-20 h-20",children:[a.jsx("span",{className:"absolute inset-0 rounded-full border border-amber-500/60 laplace-echo-ring"}),a.jsx("span",{className:"absolute inset-0 rounded-full border border-amber-400/50 laplace-echo-ring",style:{animationDelay:"0.9s"}}),a.jsx("div",{className:"w-12 h-12 rounded-full bg-stone-950 border-2 border-amber-600/80 flex items-center justify-center",children:a.jsxs("svg",{viewBox:"0 0 32 32",className:"w-7 h-7","aria-hidden":"true",children:[a.jsx("circle",{cx:"16",cy:"16",r:"13",fill:"none",stroke:"#57534e",strokeWidth:"1.5"}),a.jsxs("g",{className:"laplace-compass-needle",children:[a.jsx("polygon",{points:"16,4 19,16 13,16",fill:"#f59e0b"}),a.jsx("polygon",{points:"16,28 19,16 13,16",fill:"#78716c"})]}),a.jsx("circle",{cx:"16",cy:"16",r:"2",fill:"#e7e5e4"})]})})]}),a.jsx("span",{className:"text-[10px] font-mono tracking-widest text-amber-400 uppercase bg-stone-950/90 border border-stone-700 px-2 py-0.5 rounded",children:"ECOS NOS ARCOS · BÚSSOLA INSTÁVEL..."})]})]}),a.jsxs("div",{className:"p-4 bg-stone-900 space-y-3",children:[a.jsx("div",{className:"flex items-center justify-between gap-2",children:a.jsx("span",{className:"text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-950 border border-stone-700 text-amber-400",children:_.speaker})}),a.jsx("p",{"data-testid":"laplace-cutscene-text",className:"min-h-[3.5rem] text-sm text-stone-100 bg-stone-950 border border-stone-700 rounded p-3 leading-relaxed",children:l}),a.jsxs("div",{className:"flex items-center justify-between gap-2",children:[a.jsxs("button",{type:"button","data-testid":"laplace-cutscene-skip",onClick:p,className:"px-3 py-1.5 rounded bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 font-bold text-xs flex items-center gap-1.5 transition-colors",children:[a.jsx(xu,{size:13,"aria-hidden":!0}),a.jsx("span",{children:"Pular"})]}),a.jsxs("button",{type:"button","data-testid":"laplace-cutscene-next",onClick:g,className:"px-4 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition-colors",children:[a.jsx("span",{children:d?"Completar":y?"Concluir":"Avançar"}),a.jsx(Ll,{size:13,"aria-hidden":!0})]})]})]})]})]})},Cg={rations:a.jsx(Mu,{size:15,className:"text-emerald-400","aria-hidden":!0}),stabilize:a.jsx(bu,{size:15,className:"text-amber-400","aria-hidden":!0}),chart_route:a.jsx(vu,{size:15,className:"text-sky-400","aria-hidden":!0})},Lg=({floor:i,dimensionalInstability:e,explorers:t,unlockedTechs:n=[],laplaceState:s,onRequestAid:r,now:o,isSoundOn:l=!0,voicePlayer:c,onReplayDiscovery:d,theme:f})=>{const[m,h]=De.useState(0),[x,_]=De.useState(null),[y,g]=De.useState(null),[p,T]=De.useState(!1),[L,b]=De.useState(()=>f??od()),R=De.useRef(c??null);R.current||(R.current=Al());const E=o??Date.now();De.useEffect(()=>{f!==void 0&&b(f)},[f]),De.useEffect(()=>{if(typeof window>"u")return;const z=K=>{const le=K.detail;yd(le)&&b(le)};return window.addEventListener(ho,z),()=>window.removeEventListener(ho,z)},[]),De.useEffect(()=>{c&&(R.current=c)},[c]),De.useEffect(()=>{l||R.current?.stop()},[l]),De.useEffect(()=>()=>{R.current?.stop()},[]);const u=z=>{l&&R.current?.playCue(z)};if(!wl(i))return a.jsxs("div",{"data-testid":"laplace-locked",className:"bg-stone-900 border border-stone-700 rounded p-6 flex flex-col items-center text-center gap-3",children:[a.jsx("div",{className:"w-12 h-12 rounded-full bg-stone-950 border border-stone-700 flex items-center justify-center text-stone-400",children:a.jsx(dn,{size:20,"aria-hidden":!0})}),a.jsxs("div",{className:"space-y-1 max-w-md",children:[a.jsxs("h3",{className:"text-sm font-bold text-stone-200 flex items-center justify-center gap-1.5",children:[a.jsx(Sn,{size:14,className:"text-amber-400","aria-hidden":!0})," Ecos nos Arcos · ",ji,"º Andar"]}),a.jsxs("p",{className:"text-xs text-stone-400 leading-relaxed",children:["Nossos guias ouviram ecos antigos e marcas de giz vindo do ",a.jsxs("strong",{className:"text-stone-200",children:["Andar ",ji]}),". Parece ser um sobrevivente veterano preso nas galerias há muito tempo. Alcance o 20º andar para encontrá-lo."]})]}),a.jsxs("span",{className:"text-[11px] font-mono tabular-nums px-2.5 py-1 rounded bg-stone-950 border border-stone-700 text-stone-300",children:["Progresso: Andar ",Math.max(1,Math.floor(i))," / ",ji]})]});const S=Rl(i),D=fd(i),w=ld(i),N=cd(L,i),B=dd(i,n),I=x?B.unlocked.find(z=>z.id===x)??null:null,O=ud({dimensionalInstability:e,explorers:t,activeEntry:I,recentAidId:y}),V=Nu({stage:S,mood:O,themeSelection:L,activeThemeId:N.id}),$=I?I.lines[Math.abs(m)%I.lines.length]:hd({floor:i,dimensionalInstability:e,explorers:t,lineIndex:m}),X=z=>{_(null),g(z),u(z==="chart_route"?"surprised":"happy"),r(z)},te=O==="serious"?"text-red-300 border-red-700":O==="happy"?"text-emerald-300 border-emerald-700":O==="surprised"?"text-sky-300 border-sky-700":"text-stone-300 border-stone-700";return a.jsxs("div",{"data-testid":"laplace-panel","data-laplace-stage":S,"data-laplace-mood":O,"data-laplace-theme":N.id,className:"space-y-4",children:[a.jsxs("div",{className:`${N.panelClass} p-4 flex flex-col sm:flex-row gap-4 items-start`,children:[a.jsx("div",{className:`w-24 h-24 sm:w-28 sm:h-28 overflow-hidden flex-shrink-0 ${N.portraitFrameClass}`,children:a.jsx("img",{src:V,alt:D.title,className:"w-full h-full object-cover object-top select-none"})}),a.jsxs("div",{className:"flex-1 min-w-0 space-y-2",children:[a.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[a.jsxs("h3",{className:"text-base font-bold text-stone-100 flex items-center gap-1.5",children:[a.jsx(Sn,{size:15,className:N.accentTextClass,"aria-hidden":!0})," ",D.title]}),a.jsx("span",{className:`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 ${N.badgeClass}`,children:D.badge}),a.jsxs("span",{"data-testid":"laplace-mood-badge",className:`text-[10px] font-bold px-2 py-0.5 border bg-stone-950 ${te}`,children:["Humor: ",fo[O]]}),a.jsxs("span",{className:`text-[10px] font-mono tabular-nums px-2 py-0.5 text-stone-300 ${N.insetClass}`,children:["Ajudas prestadas: ",s.helpCount]}),a.jsxs("select",{"data-testid":"laplace-theme-select","aria-label":"Estilo visual de Laplace",value:L,onChange:z=>{const K=z.target.value;b(K),md(K)},className:`text-[10px] font-bold px-2 py-0.5 text-stone-200 ${N.insetClass} focus:outline-none`,children:[a.jsxs("option",{value:"auto",children:["Auto (",po[w].label,")"]}),pd.map(z=>a.jsx("option",{value:z,children:po[z].label},z))]})]}),I&&a.jsxs("div",{className:`flex items-center justify-between gap-2 text-[11px] font-semibold ${N.accentTextClass}`,children:[a.jsxs("span",{children:["Cap. ",I.chapterNumber,": ",I.title]}),a.jsx("button",{type:"button",onClick:()=>{_(null),h(0)},className:"text-[10px] text-stone-400 hover:text-stone-200 underline",children:"Voltar ao diálogo livre"})]}),a.jsxs("p",{"data-testid":"laplace-dialogue-text",className:`text-xs sm:text-sm text-stone-200 ${N.insetClass} p-3 leading-relaxed italic`,children:['"',$,'"']}),a.jsxs("div",{className:"flex items-center justify-between gap-2 flex-wrap",children:[a.jsx("span",{className:"text-[11px] text-stone-400",children:D.subtitle}),a.jsxs("div",{className:"flex items-center gap-1.5 flex-wrap",children:[a.jsxs("button",{type:"button","data-testid":"laplace-replay-discovery",onClick:()=>{d?d():T(!0)},title:"Rever cena de encontro com Laplace",className:`px-2 py-1 text-[11px] font-bold flex items-center gap-1 transition-colors ${N.secondaryButtonClass}`,children:[a.jsx(gu,{size:12,"aria-hidden":!0}),a.jsx("span",{children:"Rever encontro"})]}),a.jsxs("button",{type:"button","data-testid":"laplace-play-voice",onClick:()=>u(O),disabled:!l,title:l?"Ouvir voz de Laplace":"Som desligado",className:`px-2 py-1 text-[11px] font-bold disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors ${N.secondaryButtonClass}`,children:[a.jsx(zl,{size:12,"aria-hidden":!0}),a.jsx("span",{children:"Voz"})]}),a.jsxs("button",{type:"button","data-testid":"laplace-next-line",onClick:()=>{h(z=>z+1),u(O)},className:`px-2.5 py-1 text-[11px] font-bold flex items-center gap-1.5 transition-colors ${N.secondaryButtonClass}`,children:[a.jsx(Pl,{size:12,"aria-hidden":!0}),a.jsx("span",{children:I?"Próxima fala":"Ouvir relato"})]})]})]})]})]}),D.passiveSummary.length>0&&a.jsxs("div",{"data-testid":"laplace-leadership-bonuses",className:`${N.panelClass} px-3 py-2.5 flex flex-wrap items-center gap-2 text-[11px]`,children:[a.jsx("span",{className:"font-bold text-stone-200 uppercase tracking-wider text-[10px]",children:"Bônus de Liderança & Ciência:"}),D.passiveSummary.map(z=>a.jsx("span",{className:`px-2 py-0.5 ${N.insetClass} text-emerald-300 font-semibold tabular-nums`,children:z},z))]}),S!=="director"&&a.jsx("div",{className:`${N.insetClass} px-3 py-2 text-[11px] text-stone-400`,children:S==="survivor"?`Próximo marco: no ${xd}º andar, Laplace começa a aplicar sua ciência e liderança na M.E.G.`:`Próximo marco: no ${gd}º andar, Laplace assume oficialmente a liderança da M.E.G.`}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:_d.map(z=>{const K=bd[z],le=vd(s,z,E),_e=le>0;return a.jsxs("div",{"data-testid":`laplace-aid-${z}`,className:`${N.cardClass} p-3 flex flex-col justify-between gap-3`,children:[a.jsxs("div",{className:"space-y-1.5",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[Cg[z],a.jsx("h4",{className:"text-xs font-bold text-stone-100",children:K.title})]}),a.jsx("p",{className:`text-[11px] font-bold tabular-nums ${N.accentTextClass}`,children:K.effectLabel}),a.jsx("p",{className:"text-[11px] text-stone-400 leading-snug",children:K.description})]}),a.jsx("button",{type:"button","data-testid":`laplace-aid-btn-${z}`,disabled:_e,onClick:()=>X(z),className:`w-full py-2 px-3 text-xs font-bold transition-colors tabular-nums ${_e?`${N.insetClass} text-stone-500 cursor-not-allowed`:N.primaryButtonClass}`,children:_e?`Aguardando (${Md(le)})`:"Pedir Ajuda"})]},z)})}),a.jsxs("div",{"data-testid":"laplace-tech-story",className:`${N.panelClass} p-3.5 space-y-3`,children:[a.jsxs("div",{className:`flex flex-wrap items-center justify-between gap-2 border-b ${N.dividerClass} pb-2`,children:[a.jsxs("h4",{className:"text-xs font-bold text-stone-100 flex items-center gap-1.5",children:[a.jsx(_u,{size:14,className:N.accentTextClass,"aria-hidden":!0}),"Diário Científico de Laplace (Árvore de Tecnologia M.E.G.)"]}),a.jsxs("span",{className:"text-[11px] font-mono tabular-nums text-stone-300",children:[B.unlocked.length," / ",B.total," capítulos"]})]}),a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2",children:Sd.map(z=>{const K=Ed(z,i,n),le=I?.id===z.id;return a.jsxs("button",{type:"button","data-testid":`laplace-story-${z.id}`,disabled:!K,onClick:()=>{_(z.id),h(0),u(z.mood)},className:`text-left p-2.5 transition-colors flex flex-col gap-1 ${le?N.cardSelectedClass:K?`${N.insetClass} text-stone-200 hover:border-stone-500`:`${N.insetClass} opacity-60 text-stone-500 cursor-not-allowed`}`,children:[a.jsxs("div",{className:"flex items-center justify-between gap-1 text-[10px] font-bold",children:[a.jsxs("span",{children:["Cap. ",z.chapterNumber]}),K?a.jsx("span",{className:N.accentTextClass,children:fo[z.mood]}):a.jsx(dn,{size:11,"aria-hidden":!0})]}),a.jsx("div",{className:"text-[11px] font-semibold leading-tight",children:z.title}),!K&&a.jsxs("div",{className:"text-[10px] text-stone-500 leading-tight",children:["Req.: ",z.requiredTechLabel]})]},z.id)})})]}),!d&&p&&a.jsx(Fc,{isOpen:p,isSoundOn:l,voicePlayer:c,onComplete:()=>T(!1)})]})},Pg={exploradores:{title:"Esquadrão",summary:"Envie agentes para explorar setores, colete sucata/água/peças e suba o andar."},entidades:{title:"Bestiário",summary:"A equipe contém as criaturas que aparecem. Cada uma dá um bônus e libera o estudo de tecnologias."},sitio19:{title:"Sítio-19",summary:"Mantenha anomalias presas com a energia da Indústria e transforme itens no SCP-914."},laplace:{title:"Laplace",summary:"Peça ajuda ao Laplace para a expedição e acompanhe o papel dele na M.E.G."},conquista:{title:"Fortificações",summary:"Reforce o Posto Avançado para reduzir danos e conter invasões dimensionais."},noclip:{title:"Salas Secretas",summary:"Expedições especiais de alto impacto: cura total (Poolrooms) ou loot raro."},instabilidade:{title:"Fendas & Vila",summary:"Monitore a instabilidade da membrana e neutralize ameaças ligadas à Vila."},techTree:{title:"Tech Tree",summary:"Cada tecnologia nasce do estudo de uma criatura que a equipe já conteve."},marcos:{title:"Marcos",summary:"Resgate recompensas permanentes ao atingir andares específicos (1 a 100)."},contrabando:{title:"Contrabando",summary:"Despache comboios de risco em troca de ouro e Marcas do Caos."},deepDive:{title:"Deep-Dive",summary:"Desça cinco salas com seus heróis em troca de sucata, peças e relíquias."}},Dg=[{key:"flashlight",effect:"+Coleta e dano"},{key:"suit",effect:"+Defesa"},{key:"tracker",effect:"-Sanidade"}],Ig=i=>!Number.isFinite(i)||i<0||i>=3?null:(Math.floor(i)+1)*15,Ug=[{step:"1",title:"Explorar",text:"Recrute gente comum, escolha um setor em cada agente e clique em Explorar para coletar recursos e avançar de andar."},{step:"2",title:"Sobreviver",text:"Quando HP ou Sanidade baixarem, clique em Mandar Descansar ou use Água de Amêndoa."},{step:"3",title:"Equipar e Evoluir",text:"Melhore a luz, a roupa e o guia de cada agente com sucata. Cada era libera equipamento melhor."},{step:"4",title:"Pesquisar e Capturar",text:"Gaste Peças de Anomalia na Tech Tree e no Bestiário para liberar bônus permanentes no jogo."}],Fg=({activeTab:i,currentFloor:e=1,defaultExpanded:t})=>{const[n,s]=De.useState(t!==void 0?t:e<=2),r=Pg[i]??{title:"Terminal M.E.G.",summary:"Gerencie agentes, recursos e pesquisas do Limiar."};return a.jsxs("section",{"data-testid":"backrooms-quick-guide",className:"mx-3 md:mx-4 mt-3 bg-stone-900 border border-stone-700 rounded text-stone-200",children:[a.jsxs("div",{className:"flex items-center justify-between gap-2 px-3 py-2",children:[a.jsxs("div",{className:"flex items-center gap-2 min-w-0 text-[11px]",children:[a.jsx(Su,{size:14,className:"text-amber-500 flex-shrink-0","aria-hidden":!0}),a.jsxs("span",{className:"font-bold text-stone-100 whitespace-nowrap",children:[r.title,":"]}),a.jsx("span",{className:"text-stone-300 truncate",children:r.summary})]}),a.jsxs("button",{type:"button","data-testid":"toggle-backrooms-guide",onClick:()=>s(o=>!o),"aria-expanded":n,className:"flex-shrink-0 px-2 py-1 rounded border border-stone-700 bg-stone-950 hover:bg-stone-800 text-[10px] font-semibold text-stone-200 flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",children:[a.jsx("span",{children:n?"Ocultar guia":"Como funciona?"}),n?a.jsx(Eu,{size:12}):a.jsx(yu,{size:12})]})]}),n&&a.jsx("div",{"data-testid":"backrooms-quick-guide-steps",className:"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-800 border-t border-stone-800 text-[10px]",children:Ug.map(o=>a.jsxs("div",{className:"p-2.5 flex flex-col gap-1",children:[a.jsxs("div",{className:"flex items-center gap-1.5 font-bold text-stone-100",children:[a.jsx("span",{className:"inline-flex items-center justify-center w-4 h-4 rounded bg-amber-600 text-stone-950 text-[10px] tabular-nums",children:o.step}),a.jsx("span",{children:o.title})]}),a.jsx("p",{className:"text-stone-400 leading-snug",children:o.text})]},o.step))})]})},Hg=({isOpen:i,onClose:e,explorers:t,heroes:n=[],outpost:s,resources:r,logs:o,unlockedTechs:l=[],floor:c,floorProgress:d,bossHp:f,containedEntities:m=[],sectorModules:h={},activeNoclipEvent:x=null,dimensionalInstability:_=0,laplaceState:y,encounterChoices:g,heroPower:p=50,guildStatus:T=Ld,onNavigate:L,actions:b,currentTutorialIndex:R,liminalMarket:E,megFrontier:u,isSoundOn:S=!0,initialSection:D,scpSite:w,scpOpen:N=!1})=>{const[B,I]=De.useState({}),[O,V]=De.useState(()=>D==="sitio19"&&!(N&&w)?"entidades":D??(N&&w?.scpFoundation?.activeBreach?"sitio19":"exploradores")),$=y??Nd(),X=wl(c),te=Rl(c),[z,K]=De.useState(!1);De.useEffect(()=>{i&&Td(c)&&K(!0)},[i,c]);const[le,_e]=De.useState({}),[Ge,Z]=De.useState(null),[de,be]=De.useState(!0),[Ae,ue]=De.useState(null);if(De.useEffect(()=>{if(!i)return;const U=Me=>{(Me.key==="Escape"||Me.key==="Esc")&&e()};return window.addEventListener("keydown",U),()=>window.removeEventListener("keydown",U)},[i,e]),!i)return null;const Ce=t.filter(U=>!U.benched).sort((U,Me)=>+!!Me.heroId-+!!U.heroId),tt=Ad(c),Ee=Tl(c),He=Rd(c),nt=wd({floor:c,floorProgress:d,bossHp:f,explorers:Ce,resources:r,unlockedTechs:l,containedEntities:m,dimensionalInstability:_,guild:T,encounterTitle:g&&yl(c,g)?.title}),Ie=nt.target,pt=()=>{Ie==="guild"||Ie==="guild_war"?L?.(Ie):Ie&&V(Ie)},ot=mo("fortifications",c)||Object.keys(h).length>0,St=mo("noclip",c)||x!==null,it=U=>`andar ${U}`,vt={exploradores:{label:`Agentes (${Ce.length})`},deepDive:{label:"Deep-Dive",hidden:!u},laplace:{label:te==="director"?"Diretor Laplace":"Laplace",locked:X?void 0:it(ji)},entidades:{label:`Bestiário (${m.length}/${Ps.length})`},sitio19:{label:"Sítio-19 e SCP-914",hidden:!w,locked:N?void 0:"instale uma máquina na Indústria",alert:!!(N&&w?.scpFoundation?.activeBreach)},techTree:{label:"Tech Tree"},marcos:{label:"Marcos"},instabilidade:{label:`Fendas (${_.toFixed(0)}%)`,alert:_>=80},noclip:{label:"Salas Secretas",locked:St?void 0:it(xo("noclip")),alert:x!==null},conquista:{label:"Fortificações",locked:ot?void 0:it(xo("fortifications"))},contrabando:{label:"Contrabando",hidden:!E}},xt=[...Ps].sort((U,Me)=>U.minFloor-Me.minFloor);return a.jsxs("div",{onClick:U=>{U.target===U.currentTarget&&e()},className:"fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4 overflow-y-auto tabular-nums",children:[a.jsxs("div",{className:"bg-stone-950 border-2 sm:border-2 border-stone-700 rounded relative text-stone-300 flex flex-col tabular-nums w-full max-w-6xl h-[92vh] max-h-[92vh] my-auto overflow-hidden",children:[He&&de&&a.jsx("div",{className:"absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.22)_50%),linear-gradient(90deg,rgba(255,0,0,0.04),rgba(0,255,0,0.02),rgba(0,0,255,0.04))] bg-[size:100%_4px,6px_100%] opacity-40 z-50"}),a.jsxs("div",{className:"bg-stone-900 px-3 sm:px-4 py-2 sm:py-2.5 border-b-2 sm:border-b-4 border-amber-600 flex flex-wrap justify-between items-center gap-2 shrink-0 z-30",children:[a.jsxs("div",{className:"flex items-center gap-2.5",children:[a.jsx("div",{className:"w-7 h-7 sm:w-8 sm:h-8 rounded bg-stone-900 border border-amber-600 flex items-center justify-center text-sm sm:text-base",children:a.jsx(Sn,{size:16,"aria-hidden":!0})}),a.jsxs("div",{children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("h2",{className:"text-xs sm:text-sm font-bold text-stone-200",children:Ee.headquarters}),a.jsx("span",{className:"text-[10px] bg-red-950 text-red-400 border border-red-800 px-1.5 py-0.2 rounded font-bold",children:"Classificado"}),te==="director"&&a.jsxs("button",{type:"button",onClick:()=>V("laplace"),className:"flex items-center gap-1.5 bg-stone-950 hover:bg-stone-800 border border-purple-600 rounded px-1.5 py-0.5 text-[10px] font-bold text-purple-300 transition-colors",title:"Diretor Laplace lidera as operações da M.E.G.",children:[a.jsx("img",{src:Cu,alt:"Diretor Laplace",className:"w-4 h-4 rounded-sm object-cover object-top"}),a.jsx("span",{className:"hidden md:inline",children:"Diretor M.E.G.: Laplace"})]})]}),a.jsx("span",{className:"text-[10px] text-stone-300 font-bold hidden sm:inline",children:"Major Explorer Group • Bestiário • Conquista • Fendas Dimensionais"})]})]}),a.jsxs("div",{className:"flex items-center gap-2 sm:gap-3 flex-wrap",children:[a.jsxs("div",{className:"flex gap-1.5 text-xs font-bold flex-wrap",children:[a.jsxs("span",{className:"bg-stone-950 px-2 py-0.5 rounded border border-amber-600 text-stone-200 flex items-center gap-1 text-[11px]",title:"Sucata Metálica — usada para recrutar agentes, melhorar equipamentos e evoluir instalações",children:[a.jsx(vi,{size:12,"aria-hidden":!0})," ",a.jsx("span",{className:"text-stone-400 font-normal hidden sm:inline",children:"Sucata"})," ",a.jsx("span",{className:"text-stone-100 font-bold tabular-nums",children:r.scrap})]}),a.jsxs("span",{className:"bg-stone-950 px-2 py-0.5 rounded border border-emerald-600 text-emerald-400 flex items-center gap-1 text-[11px]",title:"Água de Amêndoa — recupera HP e Sanidade dos agentes",children:[a.jsx(Gr,{size:12,"aria-hidden":!0})," ",a.jsx("span",{className:"text-stone-400 font-normal hidden sm:inline",children:"Água"})," ",a.jsx("span",{className:"text-stone-100 font-bold tabular-nums",children:r.almondWater})]}),a.jsxs("span",{className:"bg-stone-950 px-2 py-0.5 rounded border border-stone-700 text-stone-200 flex items-center gap-1 text-[11px]",title:"Peças de Anomalia — usadas na Tech Tree e captura de entidades",children:[a.jsx(kr,{size:12,"aria-hidden":!0})," ",a.jsx("span",{className:"text-stone-400 font-normal hidden sm:inline",children:"Peças"})," ",a.jsx("span",{className:"text-stone-100 font-bold tabular-nums",children:r.anomalyParts})]}),a.jsxs("span",{className:"bg-stone-950 px-2 py-0.5 rounded border border-stone-700 text-stone-200 flex items-center gap-1 text-[11px]",title:"Fluido Liminar — recurso exótico de salas secretas",children:[a.jsx(Ol,{size:12,"aria-hidden":!0})," ",a.jsx("span",{className:"text-stone-400 font-normal hidden sm:inline",children:"Fluido"})," ",a.jsx("span",{className:"text-stone-100 font-bold tabular-nums",children:r.liminalFluid||0})]}),a.jsxs("span",{className:"bg-stone-950 px-2 py-0.5 rounded border border-stone-700 text-stone-200 flex items-center gap-1 text-[11px]",title:"Liga do Vazio — recurso cósmico avançado",children:[a.jsx(Il,{size:12,"aria-hidden":!0})," ",a.jsx("span",{className:"text-stone-400 font-normal hidden sm:inline",children:"Liga"})," ",a.jsx("span",{className:"text-stone-100 font-bold tabular-nums",children:r.voidAlloy||0})]}),a.jsxs("span",{className:`px-2 py-0.5 rounded border flex items-center gap-1 text-[11px] tabular-nums ${_>=80?"bg-red-950 border-red-600 text-red-400":_>=40?"bg-stone-900 border-yellow-600 text-yellow-400":"bg-stone-900 border-emerald-600 text-emerald-400"}`,title:"Instabilidade da Membrana Dimensional (0% = Perfeita, 100% = Invasão Iminente)",children:["Instabilidade: ",a.jsxs("strong",{className:"text-stone-100 font-bold",children:[_.toFixed(0),"%"]})]})]}),He&&a.jsxs("button",{onClick:()=>be(U=>!U),className:`p-1 sm:px-2 sm:py-1 rounded border text-[10px] flex items-center gap-1 transition-colors ${de?"bg-stone-900 text-stone-200 border-amber-600":"bg-stone-950 text-stone-400 border-stone-700"}`,title:"Alternar efeito de monitor CRT",children:[a.jsx(Tu,{size:13}),a.jsx("span",{className:"hidden md:inline",children:"CRT"})]}),a.jsxs("button",{onClick:e,className:"bg-stone-900 hover:bg-stone-800 text-stone-100 px-3 sm:px-4 py-1 sm:py-1.5 rounded border border-stone-700 hover:border-stone-500 cursor-pointer flex items-center gap-1.5 text-xs font-bold transition-colors shrink-0",title:"Fechar (ESC)",children:[a.jsx(vo,{size:16,className:"stroke-[3] text-stone-100"}),a.jsx("span",{children:"FECHAR"}),a.jsx("span",{className:"text-[10px] bg-red-950 px-1 py-0.2 rounded text-red-200 border border-red-800 tabular-nums",children:"ESC"})]})]})]}),a.jsxs("div",{className:"bg-stone-950 px-3 md:px-4 py-1.5 border-b border-stone-700 flex flex-wrap justify-between items-center gap-2 text-[10px] md:text-xs font-bold shrink-0 z-20 overflow-x-auto",children:[a.jsx(Lu,{section:O,status:vt,onSelect:V}),a.jsxs("div",{className:"flex items-center gap-2 text-[10px] md:text-xs",children:[a.jsx("span",{className:"text-stone-200 font-bold",children:"Andar:"}),a.jsxs("span",{className:"bg-stone-900 px-2 py-0.5 rounded border border-stone-700 text-stone-200 font-bold text-[11px]",children:[c,"/100"]}),a.jsxs("div",{className:"w-24 sm:w-32 bg-stone-950 h-3 border border-stone-700 rounded overflow-hidden relative p-0.5",children:[a.jsx("div",{className:"bg-amber-600 h-full rounded transition-all duration-300",style:{width:`${Math.min(100,d)}%`}}),a.jsxs("span",{className:"absolute inset-0 flex items-center justify-center text-[10px] text-stone-100 font-bold",children:[d.toFixed(1),"%"]})]})]})]}),a.jsx(Pu,{section:O,status:vt,onSelect:V}),a.jsxs("div",{className:"flex-1 min-h-0 overflow-y-auto custom-scroll bg-stone-950 flex flex-col z-10",children:[x&&a.jsxs("div",{className:"bg-stone-900 border-b-2 border-amber-600 p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs tabular-nums text-stone-200 z-20",children:[a.jsx("div",{className:"flex items-center gap-2",children:a.jsxs("div",{children:[a.jsx("div",{className:"font-bold text-stone-200 flex items-center gap-1.5",children:"EVENTO DE NOCLIP EM ANDAMENTO!"}),a.jsxs("div",{className:"text-[11px] text-stone-200",children:["Uma falha na matriz revelou acesso imediato a:",a.jsx("strong",{className:"text-stone-100 ml-1",children:go.find(U=>U.id===x.secretLevelId)?.name||"Sala Secreta"})]})]})}),a.jsxs("div",{className:"flex gap-2 shrink-0",children:[a.jsx("button",{onClick:()=>b.resolveNoclip&&b.resolveNoclip("enter"),className:"bg-amber-600 hover:bg-amber-500 text-stone-950 px-3 py-1.5 rounded font-bold text-xs cursor-pointer transition-colors",children:"Entrar na Sala Secreta"}),a.jsx("button",{onClick:()=>b.resolveNoclip&&b.resolveNoclip("ignore"),className:"bg-stone-800 hover:bg-stone-700 text-stone-300 px-3 py-1.5 rounded font-bold text-xs cursor-pointer",children:"Ignorar e Selar"})]})]}),X&&$.helpCount===0&&O==="exploradores"&&a.jsxs("div",{className:"bg-stone-900 border-b border-amber-600/80 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs",children:[a.jsxs("span",{className:"text-amber-300 font-semibold flex items-center gap-1.5",children:[a.jsx(Sn,{size:14,"aria-hidden":!0}),"Sobrevivente encontrado no ",ji,"º andar: ",a.jsx("strong",{children:"Laplace"})," está pronto para ajudar o esquadrão."]}),a.jsx("button",{type:"button",onClick:()=>V("laplace"),className:"px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[11px] transition-colors",children:"Falar com Laplace"})]}),_>=80&&a.jsxs("div",{className:"bg-red-950 border-b-2 border-red-500 p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs tabular-nums text-red-200 z-20",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx(Br,{size:22,className:"text-red-400 shrink-0"}),a.jsxs("div",{children:[a.jsx("div",{className:"font-bold text-red-400 flex items-center gap-1.5",children:"ALERTA: INVASÃO DE FENDA NA VILA IMINENTE!"}),a.jsxs("div",{className:"text-[11px] text-red-400",children:["Instabilidade dimensional em ",_.toFixed(0),"%. Entidades liminares estão prestes a romper a membrana e atacar a superfície!"]})]})]}),a.jsxs("div",{className:"flex gap-2 shrink-0 flex-wrap",children:[a.jsx("button",{onClick:()=>b.sealDimensionalRift&&b.sealDimensionalRift("scrap"),disabled:r.scrap<50||r.almondWater<2,className:`px-3 py-1.5 rounded font-bold text-xs flex items-center gap-1 transition-colors ${r.scrap>=50&&r.almondWater>=2?"bg-amber-600 hover:bg-amber-500 text-stone-950 cursor-pointer":"bg-stone-900 text-stone-500 border border-stone-700 cursor-not-allowed"}`,title:"Gasta 50 Sucatas e 2 Águas de Amêndoa (-35% instabilidade)",children:"Âncora de Sucata (-35%)"}),a.jsx("button",{onClick:()=>b.sealDimensionalRift&&b.sealDimensionalRift("heroCombat"),className:"bg-red-600 hover:bg-red-500 text-stone-100 px-3 py-1.5 rounded font-bold text-xs cursor-pointer flex items-center gap-1",title:"Envia heróis para derrotar os monstros da fenda (-50% instabilidade, concede Peças e Liga do Vazio)",children:"Patrulha Militar (-50%)"})]})]}),f!==null&&tt&&a.jsxs("div",{className:"bg-red-950 border-b-2 border-red-800 p-3 flex flex-col gap-2 z-10 tabular-nums text-[10px] md:text-xs text-red-400",children:[a.jsxs("div",{className:"flex justify-between items-center font-bold",children:[a.jsxs("span",{className:"flex items-center gap-1.5 text-red-400 font-bold",children:[a.jsx(Is,{size:14})," CHEFE DA ENTRADA (Andar ",c,")"]}),a.jsx("span",{className:"px-2 py-0.5 border border-red-800 bg-red-950 text-[10px] rounded font-bold",children:"Bloqueio de Setor"})]}),a.jsx("p",{className:"text-red-200",children:"Armas e magias dos heróis não o ferem. Só a equipe da M.E.G. sabe enfrentá-lo."}),a.jsxs("div",{className:"flex flex-col sm:flex-row sm:items-center gap-3",children:[a.jsxs("div",{className:"font-bold text-red-200 flex items-center gap-1.5",children:[a.jsx("span",{children:tt.emoji}),a.jsx("span",{children:tt.name})]}),a.jsxs("div",{className:"flex-1 flex items-center gap-2",children:[a.jsx("span",{className:"text-[10px] font-bold",children:"HP:"}),a.jsxs("div",{className:"flex-1 bg-stone-950 h-3.5 border border-red-800 rounded overflow-hidden relative p-0.5",children:[a.jsx("div",{className:"bg-red-600 h-full rounded transition-all duration-300",style:{width:`${Math.max(0,f/tt.maxHp*100)}%`}}),a.jsxs("span",{className:"absolute inset-0 flex items-center justify-center text-[10px] text-stone-100 font-bold",children:[f," / ",tt.maxHp]})]})]})]})]}),a.jsxs("div",{"data-testid":"meg-suggestion",className:"mx-3 md:mx-4 mt-3 bg-stone-900 border border-stone-700 rounded px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs",children:[a.jsxs("p",{className:"flex items-start gap-2 text-stone-200 min-w-0",children:[a.jsx(Sn,{size:16,className:"text-amber-500 flex-shrink-0","aria-hidden":!0}),a.jsxs("span",{children:[a.jsx("strong",{className:"text-stone-100",children:"Próximo passo:"})," ",nt.text]})]}),Ie&&Ie!==O&&a.jsx("button",{onClick:pt,className:"px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300",children:Ie==="guild"?"Abrir Guilda":Ie==="guild_war"?"Abrir Guerra de Clãs":"Ir para lá"})]}),O==="exploradores"&&g&&b.chooseEncounter&&a.jsx(Iu,{floor:c,choices:g,explorers:Ce,resources:r,onChoose:b.chooseEncounter}),a.jsx(Fg,{activeTab:O,currentFloor:c}),O==="exploradores"&&a.jsx(Uu,{floor:c,gate:Cd(c,T)}),R!==void 0&&a.jsx(Ou,{currentTutorialIndex:R}),O==="exploradores"&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col lg:flex-row gap-4",children:[a.jsxs("div",{className:"flex-1 flex flex-col gap-4",children:[a.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3",children:[a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2",children:[a.jsxs("div",{className:"flex justify-between items-center border-b border-stone-700 pb-1",children:[a.jsxs("h3",{className:"text-xs font-bold text-stone-200 flex items-center gap-1",children:[a.jsx(Au,{size:13})," Recrutamento"]}),a.jsxs("span",{className:"text-[10px] text-stone-300 tabular-nums",children:[Ee.recruitCost," sucata cada"]})]}),a.jsxs("p",{className:"text-[10px] text-stone-300 leading-tight",children:["Gente comum da ",Ee.name," disposta a entrar. Escolha a função de cada pessoa."]}),a.jsx("div",{className:"flex flex-col gap-1.5",children:Object.keys(vn).map(U=>{const Me=r.scrap>=Ee.recruitCost;return a.jsxs("button",{onClick:()=>b.recruitExplorer(U),disabled:!Me,"aria-label":`Recrutar ${vn[U].label}`,className:`px-2.5 py-1.5 rounded border transition-colors flex items-center gap-2 text-left ${Me?"bg-stone-950 border-amber-600 text-stone-100 hover:bg-stone-800 cursor-pointer":"bg-stone-950 text-stone-500 border-stone-700 cursor-not-allowed"}`,children:[a.jsx("span",{className:"text-lg","aria-hidden":!0,children:Ee.professions[U].emoji}),a.jsxs("span",{className:"flex flex-col leading-tight min-w-0",children:[a.jsx("span",{className:"text-xs font-bold",children:vn[U].label}),a.jsxs("span",{className:"text-[10px] text-stone-400",children:[Ee.professions[U].title,". ",vn[U].hint]})]})]},U)})})]}),a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2",children:[a.jsxs("div",{className:"flex justify-between items-center border-b border-stone-700 pb-1",children:[a.jsxs("h3",{className:"text-xs font-bold text-stone-200 flex items-center gap-1",children:[a.jsx(vi,{size:13})," Instalações do Posto"]}),a.jsx("span",{className:"text-[10px] text-stone-300",children:"M.E.G. Base"})]}),a.jsxs("div",{className:"flex flex-col gap-2 text-[10px]",children:[a.jsxs("div",{className:"flex justify-between items-center gap-2 bg-stone-950 p-1.5 rounded border border-stone-700",children:[a.jsxs("div",{className:"flex flex-col min-w-0",children:[a.jsxs("span",{className:"font-semibold text-stone-200",children:["Refinaria (Nv ",s.refinery,")"]}),a.jsx("span",{className:"text-stone-400 leading-tight",children:"Melhora a cura da Água de Amêndoa"})]}),a.jsxs("button",{onClick:()=>b.upgradeOutpost("refinery"),disabled:r.scrap<(s.refinery+1)*20||r.anomalyParts<s.refinery*2,className:"flex-shrink-0 px-2 py-1 rounded border border-amber-600 bg-stone-900 text-stone-200 text-[10px] hover:bg-stone-800 disabled:opacity-50 font-bold tabular-nums",children:[(s.refinery+1)*20," sucata, ",s.refinery*2," peças"]})]}),a.jsxs("div",{className:"flex justify-between items-center gap-2 bg-stone-950 p-1.5 rounded border border-stone-700",children:[a.jsxs("div",{className:"flex flex-col min-w-0",children:[a.jsxs("span",{className:"font-semibold text-stone-200",children:["Dormitórios (Nv ",s.quarters,")"]}),a.jsx("span",{className:"text-stone-400 leading-tight",children:"Acelera recuperação de Sanidade no descanso"})]}),a.jsxs("button",{onClick:()=>b.upgradeOutpost("quarters"),disabled:r.scrap<(s.quarters+1)*20||r.anomalyParts<s.quarters*2,className:"flex-shrink-0 px-2 py-1 rounded border border-amber-600 bg-stone-900 text-stone-200 text-[10px] hover:bg-stone-800 disabled:opacity-50 font-bold tabular-nums",children:[(s.quarters+1)*20," sucata, ",s.quarters*2," peças"]})]})]})]})]}),a.jsx(Fu,{explorers:Ce,heroes:n,unlockedTechs:l,onEnlist:b.enlistMegHero,onDismiss:b.dismissMegHero}),a.jsxs("div",{className:"flex flex-col gap-3",children:[a.jsxs("div",{className:"flex justify-between items-center border-b border-stone-700 pb-1",children:[a.jsxs("h3",{className:"text-xs font-bold text-stone-200 flex items-center gap-1.5",children:[a.jsx(zr,{size:13})," Agentes do Esquadrão (",Ce.length,")"]}),a.jsx("span",{className:"text-[10px] text-stone-300",children:"Nível & Talentos Ativos"})]}),Ce.length===0?a.jsx("div",{className:"text-center py-6 text-xs text-stone-300 border border-dashed border-stone-700 rounded",children:"Nenhum explorador contratado. Recrute agentes no painel acima!"}):a.jsx("div",{className:"grid grid-cols-1 gap-3 max-h-[44vh] overflow-y-auto pr-1 custom-scroll",children:Ce.map(U=>{const Me=U.status==="lost",je=B[U.id]||ts[0]?.id||"",P=U.level||1,ut=P*100,ke=Math.floor(U.xp||0),Ye=Ae===U.id,re=Pd.filter(Ue=>Ue.classType===U.classType);return a.jsxs("div",{className:`border-2 p-3 rounded flex flex-col gap-2 bg-stone-950 transition-colors ${Me?"border-red-800 opacity-50 bg-red-950":"border-stone-700 hover:border-amber-600"}`,children:[a.jsxs("div",{className:"flex justify-between items-center text-xs",children:[a.jsxs("span",{className:"font-bold flex items-center gap-1.5",children:[a.jsx("span",{className:"text-lg",children:U.emoji}),a.jsx("span",{className:"text-stone-200 font-bold",children:U.name}),a.jsx("span",{className:"text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded font-bold border border-stone-700",children:[U.heroId?"Herói":Dd(U)?.title,vn[U.classType].label].filter(Boolean).join(" • ")}),a.jsxs("span",{className:"text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded font-bold border border-stone-700",children:["Nv. ",P]})]}),a.jsx("span",{className:`text-[10px] font-bold px-2 py-0.5 rounded border ${U.status==="exploring"?"bg-stone-900 text-stone-200 border-stone-700":U.status==="resting"?"bg-stone-900 text-emerald-400 border-stone-700":U.status==="lost"?"bg-red-950 text-red-400 border-red-800 font-bold":"bg-stone-950 text-stone-300 border-stone-700"}`,children:U.status==="lost"?"Perdido":U.status==="exploring"?"Explorando":U.status==="resting"?"Descansando":"Ocioso"})]}),!Me&&a.jsxs("div",{className:"flex items-center gap-2 text-[10px] tabular-nums text-stone-200",children:[a.jsx("span",{children:"XP:"}),a.jsx("div",{className:"flex-1 bg-stone-950 h-2 rounded overflow-hidden border border-stone-700 p-0.5",children:a.jsx("div",{className:"bg-amber-600 h-full rounded transition-all duration-300",style:{width:`${Math.min(100,ke/ut*100)}%`}})}),a.jsxs("span",{children:[ke,"/",ut]})]}),!Me&&a.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] tabular-nums",children:[a.jsxs("div",{className:"flex flex-col gap-0.5",children:[a.jsxs("div",{className:"flex justify-between text-red-400 font-bold",children:[a.jsxs("span",{children:["HP: ",Math.ceil(U.hp),"/",U.maxHp]}),a.jsxs("span",{children:[Math.round(U.hp/U.maxHp*100),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-950 h-2 rounded overflow-hidden border border-red-800 p-0.5",children:a.jsx("div",{className:"bg-red-600 h-full rounded transition-all duration-300",style:{width:`${U.hp/U.maxHp*100}%`}})})]}),a.jsxs("div",{className:"flex flex-col gap-0.5",children:[a.jsxs("div",{className:"flex justify-between text-stone-200 font-bold",children:[a.jsxs("span",{children:["Sanidade: ",Math.ceil(U.sanity),"/",U.maxSanity]}),a.jsxs("span",{children:[Math.round(U.sanity/U.maxSanity*100),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-950 h-2 rounded overflow-hidden border border-stone-700 p-0.5",children:a.jsx("div",{className:"bg-sky-500 h-full rounded transition-all duration-300",style:{width:`${U.sanity/U.maxSanity*100}%`}})})]})]}),!Me&&a.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 bg-stone-950 p-2 rounded border border-stone-700 text-[10px] tabular-nums",children:[a.jsx("div",{className:"flex flex-wrap gap-1.5",children:Dg.map(Ue=>{const we=U.equipment[Ue.key],Re=Ig(we),A=Ee.gear[Ue.key],v=Re!==null&&we>=Ee.gearCap,G=Re!==null&&!v&&r.scrap>=Re;return a.jsxs("button",{type:"button",onClick:()=>b.craftGear(U.id,Ue.key),disabled:!G,title:`${A} (${Ue.effect}): ${Re===null?"nível máximo":v?"exige uma era mais moderna":`melhorar por ${Re} sucata`}`,className:"px-2 py-1 rounded border border-stone-700 bg-stone-900 hover:bg-stone-800 disabled:opacity-55 disabled:cursor-not-allowed text-left flex flex-col leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",children:[a.jsxs("span",{className:"font-semibold text-stone-200",children:[A," ",we,"/3"]}),a.jsxs("span",{className:"text-[10px] text-stone-400",children:[Ue.effect," • ",Re===null?"MÁX":v?"próxima era":`${Re} sucata`]})]},Ue.key)})}),a.jsxs("button",{onClick:()=>ue(Ye?null:U.id),className:"px-2 py-1 rounded border border-amber-600 bg-stone-900 text-stone-200 font-bold hover:bg-stone-800 flex items-center gap-1 cursor-pointer",children:[a.jsx(Si,{size:11})," ",Ye?"Fechar Talentos":`Talentos (${(U.talents||[]).length}/3)`]})]}),!Me&&Ye&&a.jsxs("div",{className:"bg-stone-950 p-2.5 rounded border border-stone-700 flex flex-col gap-2 text-[10px]",children:[a.jsxs("div",{className:"text-[10px] font-bold text-stone-200 border-b border-stone-700 pb-1 flex justify-between",children:[a.jsxs("span",{children:["Árvore de Especialização • ",vn[U.classType].label]}),a.jsxs("span",{className:"text-stone-300",children:["Nível do Agente: ",P]})]}),a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-2",children:re.map(Ue=>{const we=(U.talents||[]).includes(Ue.id),Re=P>=Ue.requiredLevel&&!we;return a.jsxs("div",{className:`p-2 rounded border flex flex-col justify-between gap-1.5 ${we?"border-emerald-600 bg-stone-900 text-emerald-200":Re?"border-amber-600 bg-stone-900 text-stone-200":"border-stone-700 bg-stone-950 text-stone-500 opacity-60"}`,children:[a.jsxs("div",{children:[a.jsxs("div",{className:"font-bold text-[10px] flex items-center justify-between",children:[a.jsx("span",{children:Ue.name}),a.jsx("span",{className:"text-[10px]",children:Ue.icon||a.jsx(On,{size:12,"aria-hidden":!0})})]}),a.jsx("p",{className:"text-[10px] leading-tight text-stone-300 mt-1",children:Ue.description})]}),a.jsx("div",{className:"mt-1",children:we?a.jsxs("span",{className:"text-[10px] text-emerald-400 font-bold flex items-center gap-1",children:[a.jsx(Kn,{size:11})," Desbloqueado"]}):a.jsx("button",{onClick:()=>b.unlockExplorerTalent&&b.unlockExplorerTalent(U.id,Ue.id),disabled:!Re,className:`w-full py-1 rounded text-[10px] font-bold border transition-colors ${Re?"bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500 cursor-pointer":"bg-stone-950 text-stone-500 border-stone-700 cursor-not-allowed"}`,children:P<Ue.requiredLevel?`Requer Nv. ${Ue.requiredLevel}`:"Desbloquear"})})]},Ue.id)})})]}),!Me&&a.jsxs("div",{className:"flex flex-wrap gap-2 mt-1 text-[10px]",children:[U.status==="idle"&&a.jsxs("div",{className:"flex items-center gap-1.5 w-full sm:w-auto",children:[a.jsx("select",{value:je,onChange:Ue=>I(we=>({...we,[U.id]:Ue.target.value})),className:"bg-stone-950 border border-stone-700 text-stone-200 rounded p-1 text-[10px] focus:outline-none",children:ts.map(Ue=>a.jsxs("option",{value:Ue.id,disabled:c<Ue.minFloor,children:[Ue.name,c<Ue.minFloor?" (não alcançado)":""]},Ue.id))}),a.jsx("button",{onClick:()=>b.sendExplorer(U.id,je),className:"bg-amber-600 text-stone-950 border border-amber-500 hover:bg-amber-500 px-3 py-1 rounded font-bold cursor-pointer",children:"Explorar"})]}),U.status==="exploring"&&a.jsx("button",{onClick:()=>b.recallExplorer(U.id),className:"bg-stone-950 border border-stone-700 text-stone-200 hover:bg-stone-900 px-3 py-1 rounded text-[10px] font-bold cursor-pointer",children:"Chamar de Volta"}),U.status==="resting"&&a.jsx("button",{onClick:()=>b.recallExplorer(U.id),className:"bg-stone-950 border border-emerald-500 text-emerald-400 hover:bg-stone-800 px-3 py-1 rounded text-[10px] font-bold cursor-pointer",children:"Despertar Agente"}),U.status==="idle"&&a.jsx("button",{onClick:()=>b.restExplorer(U.id),className:"bg-stone-900 border border-emerald-600 text-emerald-400 hover:bg-stone-800 px-3 py-1 rounded text-[10px] font-bold cursor-pointer",children:"Mandar Descansar"}),U.sanity<U.maxSanity&&r.almondWater>=1&&a.jsx("button",{onClick:()=>b.useAlmondWater(U.id),className:"bg-stone-950 border border-stone-700 text-stone-200 hover:bg-stone-900 px-3 py-1 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer",children:"Beber Almond Water"})]})]},U.id)})})]})]}),a.jsxs("div",{className:"w-full md:w-80 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-2 border-amber-600 bg-stone-950 rounded p-3 flex flex-col gap-2 h-64 md:h-[42vh]",children:[a.jsxs("div",{className:"flex justify-between items-center text-[10px] font-bold text-stone-200 border-b border-stone-700 pb-1",children:[a.jsxs("span",{className:"flex items-center gap-1.5",children:[a.jsx(zr,{size:12,className:"text-stone-300"})," ",He?"LIVE RADAR FEED":"Diário da expedição"]}),He&&a.jsxs("span",{className:"flex items-center gap-1 text-emerald-400",children:[a.jsx("span",{className:"w-1.5 h-1.5 bg-emerald-500 rounded-full"})," ONLINE"]})]}),a.jsx("div",{className:"flex-1 overflow-y-auto flex flex-col-reverse gap-1 text-[10px] tabular-nums leading-tight pr-1 custom-scroll",children:o.length===0?a.jsx("div",{className:"text-stone-300",children:"Nenhum sinal detectado..."}):o.map((U,Me)=>a.jsx("div",{className:`p-1 rounded ${U.includes("⚠️")||U.includes("PERIGO")||U.includes("💀")?"text-red-400 bg-red-950":U.includes("🛡️")||U.includes("🧭")?"text-stone-200 bg-stone-900":U.includes("🧴")||U.includes("⛺")?"text-emerald-400 bg-stone-900":"text-stone-300"}`,children:U},Me))})]}),a.jsxs("div",{className:"border border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2 text-[10px] text-stone-300",children:[a.jsxs("div",{className:"font-bold text-stone-200 flex items-center gap-1 border-b border-stone-700 pb-1",children:[a.jsx(Sn,{size:13})," Setores Liminares Conhecidos"]}),a.jsx("div",{className:"flex flex-col gap-2 max-h-[22vh] overflow-y-auto pr-1 custom-scroll",children:ts.map(U=>a.jsxs("div",{className:"border-b border-stone-700 pb-1.5 flex flex-col gap-0.5",children:[a.jsxs("div",{className:"font-bold text-stone-200 flex justify-between",children:[a.jsxs("span",{children:[U.emoji," ",U.name]}),a.jsx("span",{className:`text-[10px] px-1.5 py-0.2 border rounded font-bold ${U.dangerLevel==="deadly"?"bg-red-950 text-red-400 border-red-800":(U.dangerLevel==="high","bg-stone-900 text-stone-200 border-stone-700")}`,children:U.dangerLevel})]}),a.jsx("p",{className:"text-[10px] leading-relaxed text-stone-300",children:U.description})]},U.id))})]})]})]}),O==="entidades"&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-b border-stone-700 pb-2 flex justify-between items-center flex-wrap gap-2",children:[a.jsxs("div",{children:[a.jsxs("h3",{className:"text-sm font-bold text-stone-200 flex items-center gap-2",children:[a.jsx(Is,{size:16})," Câmaras de Contenção & Bestiário M.E.G."]}),a.jsx("p",{className:"text-[11px] text-stone-300",children:"A equipe da M.E.G. enfrenta as criaturas; heróis não participam. O grupo volta ferido e descansa, e cada criatura contida libera o estudo de novas tecnologias."})]}),a.jsxs("div",{className:"text-xs bg-stone-900 px-3 py-1 rounded border border-stone-700 text-stone-200 font-bold",children:["Contidas: ",a.jsx("strong",{className:"text-stone-100",children:m.length})," / ",Ps.length]})]}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3",children:xt.map(U=>{const Me=c>=U.minFloor,je=m.some(re=>(re.entityId||re.id)===U.id),P=U.captureCost,ut=Me&&r.almondWater>=P.almondWater&&r.anomalyParts>=P.anomalyParts&&(!P.liminalFluid||(r.liminalFluid||0)>=P.liminalFluid),ke=Id(U,Ce),Ye=an.filter(re=>re.creatureId===U.id);return a.jsxs("div",{className:`border-2 p-3 rounded flex flex-col justify-between gap-3 transition-colors ${je?"border-emerald-500 bg-stone-900":"border-stone-700 bg-stone-950 hover:border-amber-600"}`,children:[a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsxs("div",{className:"flex justify-between items-start",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-2xl",children:U.emoji}),a.jsxs("div",{children:[a.jsx("h4",{className:"font-bold text-xs text-stone-200",children:U.name}),a.jsxs("span",{className:"text-[10px] text-stone-400 tabular-nums",children:["Andar ",U.minFloor]})]})]}),a.jsxs("span",{className:`text-[10px] px-1.5 py-0.5 rounded font-bold border ${(U.threat||U.danger)==="extreme"||(U.threat||U.danger)==="deadly"?"bg-red-950 text-red-400 border-red-800":((U.threat||U.danger)==="high","bg-stone-900 text-stone-200 border-stone-700")}`,children:["Ameaça: ",U.threat||U.danger]})]}),a.jsxs("p",{className:"text-[10px] text-stone-300 leading-relaxed border-l-2 border-stone-700 pl-2",children:['"',U.description,'"']}),a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 flex flex-col gap-1 text-[10px]",children:[a.jsxs("span",{className:"text-[10px] font-bold text-stone-200 flex items-center gap-1",children:[a.jsx(Si,{size:11})," Sinergia Ativa:"]}),a.jsx("span",{className:"text-emerald-400 font-medium leading-tight",children:U.synergyEffect||U.synergyBonusText})]}),a.jsxs("p",{className:"text-[10px] text-stone-300 leading-snug",children:[a.jsx("span",{className:"font-bold text-stone-200",children:"Libera o estudo de:"})," ",Ye.map(re=>re.name).join(", ")]})]}),a.jsxs("div",{className:"border-t border-stone-700 pt-2 flex flex-col gap-2",children:[a.jsxs("div",{className:"flex items-center justify-between text-[10px] text-stone-400",children:[a.jsx("span",{children:"Custo de Contenção:"}),a.jsxs("div",{className:"flex gap-1.5 font-bold",children:[a.jsxs("span",{className:"text-emerald-400",children:[P.almondWater," água"]}),a.jsxs("span",{className:"text-stone-200",children:[P.anomalyParts," peças"]}),P.liminalFluid?a.jsxs("span",{className:"text-stone-200",children:[P.liminalFluid," fluido"]}):null]})]}),!je&&a.jsxs("div",{className:"flex items-start justify-between gap-2 text-[10px] text-stone-400",children:[a.jsx("span",{children:"Equipe:"}),a.jsx("span",{className:"text-right text-stone-200",children:Ud(U)})]}),!je&&Me&&a.jsx("p",{className:`text-[10px] ${ke.ready?"text-stone-300":"text-red-400"}`,children:ke.ready?`Vai: ${ke.team.map(re=>re.name).join(", ")}`:`Falta em condições: ${ke.missing.join(", ")}`}),je?a.jsxs("div",{className:"bg-stone-900 border border-emerald-500 text-emerald-400 py-1.5 rounded text-center text-xs font-bold flex items-center justify-center gap-1.5",children:[a.jsx(Kn,{size:14,className:"text-emerald-400"})," CÂMARA ATIVA & OPERACIONAL"]}):a.jsxs("button",{onClick:()=>b.captureEntity&&b.captureEntity(U.id),disabled:!ut||!ke.ready,className:`w-full py-1.5 rounded text-xs font-bold border transition-colors flex items-center justify-center gap-1.5 ${ut&&ke.ready?"bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500 cursor-pointer":"bg-stone-950 text-stone-500 border-stone-700 cursor-not-allowed"}`,children:[a.jsx(dn,{size:12})," ",Me?"Conter Entidade":`Aparece no andar ${U.minFloor}`]})]})]},U.id)})})]}),O==="sitio19"&&w&&a.jsx("div",{className:"p-3 md:p-4",children:a.jsx(Du,{site:w,heroes:n,partyPower:p})}),O==="conquista"&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-b border-stone-700 pb-2",children:[a.jsxs("h3",{className:"text-sm font-bold text-stone-200 flex items-center gap-2",children:[a.jsx(Bl,{size:16})," Fortificação & Conquista de Setores"]}),a.jsx("p",{className:"text-[11px] text-stone-300",children:"Instale módulos de defesa e apoio nos setores liminares. Setores com 100% de progresso e módulos operam como postos fortificados."})]}),a.jsx("div",{className:"grid grid-cols-1 lg:grid-cols-2 gap-3",children:ts.map(U=>{const Me=h[U.id]||{radioTower:0,waterCondenser:0,scrapBeacon:0},je=Fd(U.id,h);return a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col gap-3",children:[a.jsxs("div",{className:"flex justify-between items-center border-b border-stone-700 pb-1.5",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-xl",children:U.emoji}),a.jsxs("div",{children:[a.jsx("h4",{className:"font-bold text-xs text-stone-200",children:U.name}),a.jsxs("span",{className:"text-[10px] text-stone-400",children:["Perigo: ",U.dangerLevel]})]})]}),a.jsx("span",{className:`text-[10px] font-bold px-2 py-0.5 rounded border ${je?"bg-stone-900 text-emerald-400 border-emerald-600":"bg-stone-950 text-stone-400 border-stone-700"}`,children:je?"Setor Conquistado":"Operação Inicial"})]}),a.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px]",children:[a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 flex flex-col justify-between gap-1.5",children:[a.jsxs("div",{children:[a.jsxs("div",{className:"font-bold text-stone-200 flex items-center justify-between",children:[a.jsx("span",{children:"Rádio SOS"}),a.jsxs("span",{className:"text-stone-300 tabular-nums",children:["Nv.",Me.radioTower,"/3"]})]}),a.jsx("p",{className:"text-[10px] text-stone-400 mt-0.5",children:"Evita perdição/morte de agentes no setor."})]}),a.jsx("button",{onClick:()=>b.upgradeSectorModule&&b.upgradeSectorModule(U.id,"radioTower"),disabled:Me.radioTower>=3||r.scrap<50*(Me.radioTower+1),className:"w-full py-1 rounded bg-stone-900 hover:bg-stone-800 border border-amber-600 text-[10px] text-stone-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:Me.radioTower>=3?"MAX":`${50*(Me.radioTower+1)} sucata`})]}),a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 flex flex-col justify-between gap-1.5",children:[a.jsxs("div",{children:[a.jsxs("div",{className:"font-bold text-stone-200 flex items-center justify-between",children:[a.jsx("span",{children:"Condensador"}),a.jsxs("span",{className:"text-stone-300 tabular-nums",children:["Nv.",Me.waterCondenser,"/3"]})]}),a.jsx("p",{className:"text-[10px] text-stone-400 mt-0.5",children:"Purifica Água de Amêndoa passiva."})]}),a.jsx("button",{onClick:()=>b.upgradeSectorModule&&b.upgradeSectorModule(U.id,"waterCondenser"),disabled:Me.waterCondenser>=3||r.scrap<35*(Me.waterCondenser+1),className:"w-full py-1 rounded bg-stone-900 hover:bg-stone-800 border border-stone-700 text-[10px] text-stone-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:Me.waterCondenser>=3?"MAX":`${35*(Me.waterCondenser+1)} sucata`})]}),a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 flex flex-col justify-between gap-1.5",children:[a.jsxs("div",{children:[a.jsxs("div",{className:"font-bold text-stone-200 flex items-center justify-between",children:[a.jsx("span",{children:"Baliza"}),a.jsxs("span",{className:"text-stone-300 tabular-nums",children:["Nv.",Me.scrapBeacon,"/3"]})]}),a.jsx("p",{className:"text-[10px] text-stone-400 mt-0.5",children:"+25% de sucata extraída por nível."})]}),a.jsx("button",{onClick:()=>b.upgradeSectorModule&&b.upgradeSectorModule(U.id,"scrapBeacon"),disabled:Me.scrapBeacon>=3||r.scrap<40*(Me.scrapBeacon+1),className:"w-full py-1 rounded bg-stone-900 hover:bg-stone-800 border border-amber-600 text-[10px] text-stone-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:Me.scrapBeacon>=3?"MAX":`${40*(Me.scrapBeacon+1)} sucata`})]})]})]},U.id)})})]}),O==="noclip"&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-b border-stone-700 pb-2",children:[a.jsxs("h3",{className:"text-sm font-bold text-stone-200 flex items-center gap-2",children:[a.jsx(wu,{size:16})," Arquivo de Salas Secretas & Noclip Dimensional"]}),a.jsx("p",{className:"text-[11px] text-stone-300",children:"Falhas dimensionais (Noclip) abrem caminhos raros para níveis além da rota convencional. Risco elevado, recompensas supremas em recursos exóticos."})]}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:go.map(U=>a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col justify-between gap-3",children:[a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-2xl",children:U.emoji}),a.jsxs("div",{children:[a.jsx("h4",{className:"font-bold text-xs text-stone-200",children:U.name}),a.jsxs("span",{className:`text-[10px] px-1.5 py-0.2 rounded font-bold border ${(U.hazardLevel||U.danger)==="critical"||(U.hazardLevel||U.danger)==="deadly"?"bg-red-950 text-red-400 border-red-800":(U.hazardLevel||U.danger)==="safe"||(U.hazardLevel||U.danger)==="peaceful"?"bg-stone-900 text-emerald-400 border-stone-700":"bg-stone-900 text-stone-200 border-stone-700"}`,children:["Perigo: ",U.hazardLevel||U.danger]})]})]}),a.jsx("p",{className:"text-[10px] text-stone-300 leading-relaxed",children:U.description})]}),a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 text-[10px]",children:[a.jsx("div",{className:"text-stone-200 font-bold mb-1",children:"Recompensas Exóticas:"}),a.jsx("div",{className:"flex flex-wrap gap-1",children:(U.exoticDrops||[]).map((Me,je)=>a.jsx("span",{className:"bg-stone-900 px-2 py-0.5 rounded border border-stone-700 text-stone-200 text-[10px]",children:Me},je))})]})]},U.id))})]}),O==="instabilidade"&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-b border-red-800 pb-2",children:[a.jsxs("h3",{className:"text-sm font-bold text-red-400 flex items-center gap-2",children:[a.jsx(Br,{size:16})," Matriz Dimensional & Fendas na Vila"]}),a.jsx("p",{className:"text-[11px] text-red-400",children:"A exploração contínua do Limiar desgasta a membrana de contenção entre o labirinto e a superfície."})]}),a.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[a.jsxs("div",{className:"border-2 border-red-800 bg-stone-950 p-4 rounded flex flex-col gap-3",children:[a.jsxs("div",{className:"flex justify-between items-center text-xs font-bold",children:[a.jsx("span",{className:"text-red-400",children:"Status da Membrana Dimensional"}),a.jsxs("span",{className:"tabular-nums text-stone-100 text-sm",children:[_.toFixed(1),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-950 h-4 rounded overflow-hidden border border-red-800 p-0.5",children:a.jsx("div",{className:`h-full rounded transition-all duration-500 ${_>=80?"bg-red-600":_>=40?"bg-yellow-500":"bg-emerald-500"}`,style:{width:`${Math.min(100,_)}%`}})}),a.jsx("div",{className:"text-[10px] text-stone-300 leading-relaxed",children:_>=80?a.jsx("span",{className:"text-red-400 font-bold",children:"ESTADO CRÍTICO: Fendas se abriram na Vila! Invasores atacam distritos terrestres até que a fenda seja selada."}):_>=40?a.jsx("span",{className:"text-stone-200 font-medium",children:"AVISO: Micro-tremores liminares detectados. Instabilidade moderada acumulada."}):a.jsx("span",{className:"text-emerald-400 font-medium",children:"ESTÁVEL: A membrana resiste sem fissuras visíveis."})})]}),a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-950 p-4 rounded flex flex-col justify-between gap-3",children:[a.jsxs("div",{children:[a.jsx("h4",{className:"text-xs font-bold text-stone-200 mb-2",children:"Protocolos de Estabilização"}),a.jsx("p",{className:"text-[10px] text-stone-400 leading-relaxed mb-3",children:"Selecione uma estratégia para reforçar a membrana e fechar brechas liminares:"})]}),a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsxs("button",{onClick:()=>b.sealDimensionalRift&&b.sealDimensionalRift("scrap"),disabled:r.scrap<50||r.almondWater<2||_<=0,className:"p-2 rounded border border-amber-600 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-bold flex justify-between items-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors",children:[a.jsxs("span",{className:"flex items-center gap-1.5",children:[a.jsx(vi,{size:13})," Instalar Âncora de Sucata (-35%)"]}),a.jsx("span",{className:"text-[10px] tabular-nums text-stone-200",children:"50 sucata, 2 água"})]}),a.jsxs("button",{onClick:()=>b.sealDimensionalRift&&b.sealDimensionalRift("heroCombat"),disabled:_<=0,className:"p-2 rounded border border-red-600 bg-red-950 hover:bg-red-950 text-red-400 text-xs font-bold flex justify-between items-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors",children:[a.jsxs("span",{className:"flex items-center gap-1.5",children:[a.jsx(Is,{size:13})," Despachar Patrulha da Guilda (-50%)"]}),a.jsx("span",{className:"text-[10px] tabular-nums text-red-400",children:"+2 peças / +1"})]})]})]})]})]}),O==="techTree"&&a.jsx("div",{className:"p-3 md:p-4",children:a.jsx(Bu,{floor:c,resources:r,unlockedTechs:l,containedEntities:m,onShowCreatures:()=>V("entidades"),onResearchTech:U=>b.researchTech&&b.researchTech(U)})}),O==="marcos"&&a.jsx("div",{className:"p-3 md:p-4",children:a.jsx(zu,{floor:c,isUnlocked:!0})}),O==="deepDive"&&u&&a.jsx("div",{className:"p-3 md:p-4",children:a.jsx(Ru,{frontier:u})}),O==="laplace"&&a.jsx("div",{className:"p-3 md:p-4",children:a.jsx(Lg,{floor:c,dimensionalInstability:_,explorers:Ce,unlockedTechs:l,laplaceState:$,onRequestAid:U=>b.requestLaplaceAid?.(U),isSoundOn:S,onReplayDiscovery:()=>K(!0)})}),O==="contrabando"&&E&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-b border-stone-700 pb-2 flex flex-wrap justify-between items-center gap-2",children:[a.jsxs("div",{children:[a.jsx("h3",{className:"text-sm font-bold text-stone-200 flex items-center gap-2",children:"Mercado Negro & Contrabando Liminar"}),a.jsx("p",{className:"text-[11px] text-stone-200",children:"Leilões clandestinos e comboios entre o Limiar e a Guerra de Guildas."})]}),a.jsxs("div",{className:"flex flex-wrap gap-2 text-[11px] font-bold",children:[a.jsxs("span",{className:"bg-stone-900 border border-stone-700 text-stone-200 px-2.5 py-1 rounded",children:["Marcas do Caos: ",a.jsx("strong",{className:"text-stone-100",children:E.state.chaosMarks})]}),a.jsxs("span",{className:"bg-stone-900 border border-emerald-600 text-emerald-200 px-2.5 py-1 rounded",children:["Defesa Guilda: ",a.jsxs("strong",{className:"text-stone-100",children:["+",(E.state.guildDefenseBonus*100).toFixed(0),"%"]})]})]})]}),!E.isBlackMarketUnlocked&&a.jsxs("div",{className:"bg-stone-900 border border-amber-600 text-stone-200 p-3 rounded text-xs",children:["Pesquise ",a.jsx("strong",{children:'"Rotas do Mercado Negro"'})," (",a.jsx("code",{children:"tech_black_market"}),") em Tech Tree & Marcos para liberar lances e despacho de comboios."]}),Ge&&a.jsxs("div",{className:"bg-stone-900 border border-stone-700 text-stone-100 px-3 py-2 rounded text-xs flex justify-between items-center",children:[a.jsx("span",{children:Ge}),a.jsx("button",{onClick:()=>Z(null),className:"text-stone-200 hover:text-stone-100 text-[10px] font-bold cursor-pointer",children:"OK"})]}),a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsx("h4",{className:"text-xs font-bold text-stone-200",children:"Leilões Ativos"}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:E.state.auctions.map(U=>{const Me=U.currentBid+1,je=Number(le[U.id]??Me),P=U.isWon||U.timeLeftSeconds<=0,ut=U.currency==="gold"?"Ouro":U.currency==="chaos_marks"?"Marcas":"Liga do Vazio";return a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col justify-between gap-2",children:[a.jsxs("div",{children:[a.jsxs("div",{className:"flex justify-between items-start gap-2",children:[a.jsxs("span",{className:"font-bold text-xs text-stone-200",children:[U.icon," ",U.name]}),a.jsx("span",{className:`text-[10px] px-1.5 py-0.5 rounded font-bold border ${U.isWon?"bg-stone-900 text-emerald-400 border-stone-700":P?"bg-stone-900 text-stone-400 border-stone-700":"bg-stone-900 text-stone-200 border-stone-700"}`,children:U.isWon?"Vencido":P?"Encerrado":`${Math.ceil(U.timeLeftSeconds)}s`})]}),a.jsx("p",{className:"text-[10px] text-stone-400 mt-1",children:U.description})]}),a.jsxs("div",{className:"flex flex-wrap justify-between items-center text-[10px] bg-stone-950 p-2 rounded border border-stone-700 gap-2",children:[a.jsxs("span",{children:["Lance atual: ",a.jsxs("strong",{className:"text-stone-200",children:[U.currentBid," ",ut]})]}),a.jsxs("span",{className:U.highestBidder==="player"?"text-emerald-400 font-bold":"text-stone-400",children:["Maior: ",U.highestBidder==="player"?"Você":"NPC"]})]}),a.jsxs("div",{className:"flex gap-2",children:[a.jsx("input",{type:"number",min:Me,value:le[U.id]??String(Me),disabled:P||!E.isBlackMarketUnlocked,onChange:ke=>_e(Ye=>({...Ye,[U.id]:ke.target.value})),className:"w-28 bg-stone-950 border border-stone-700 rounded px-2 py-1 text-xs text-stone-100 disabled:opacity-40"}),a.jsx("button",{disabled:P||!E.isBlackMarketUnlocked,onClick:()=>{const ke=E.placeBid(U.id,je);Z(ke.message)},className:"flex-1 px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:"Dar Lance"})]})]},U.id)})})]}),a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsx("h4",{className:"text-xs font-bold text-stone-200",children:"Rotas de Contrabando"}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:E.convoyRoutes.map(U=>a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col justify-between gap-2",children:[a.jsxs("div",{children:[a.jsxs("div",{className:"flex justify-between items-center gap-1",children:[a.jsx("span",{className:"font-bold text-xs text-stone-200",children:U.name}),a.jsxs("span",{className:`text-[10px] px-1.5 py-0.5 rounded font-bold border ${U.riskLevel==="high"?"bg-red-950 text-red-400 border-red-800":U.riskLevel==="medium"?"bg-stone-900 text-stone-200 border-stone-700":"bg-stone-900 text-emerald-400 border-stone-700"}`,children:["Risco ",U.riskLevel]})]}),a.jsxs("div",{className:"text-[10px] text-stone-400 mt-1",children:["Carga: ",Object.entries(U.cargoRequired).map(([Me,je])=>`${je}x ${Me}`).join(", ")]}),a.jsxs("div",{className:"text-[10px] text-emerald-400 mt-1",children:["Recompensa: +",U.rewardChaosMarks," Marcas • +",U.rewardGold," Ouro • ",U.durationSeconds,"s"]})]}),a.jsx("button",{disabled:!E.isBlackMarketUnlocked,onClick:()=>{const Me=E.dispatchConvoy(U.id);Z(Me.message)},className:"w-full py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:"Despachar Comboio"})]},U.id))})]}),E.state.convoys.length>0&&a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsx("h4",{className:"text-xs font-bold text-stone-200",children:"Comboios em Operação"}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-2",children:E.state.convoys.map(U=>{const Me=Math.max(0,(Date.now()-U.dispatchedAt)/1e3),je=!U.completed&&Me>=U.durationSeconds,P=Math.max(0,Math.ceil(U.durationSeconds-Me));return a.jsxs("div",{className:"bg-stone-950 border border-stone-700 rounded p-2.5 flex justify-between items-center gap-2 text-[11px]",children:[a.jsxs("div",{children:[a.jsx("div",{className:"font-bold text-stone-200",children:U.name}),a.jsx("div",{className:"text-[10px] text-stone-400",children:U.completed?U.intercepted?"Interceptado (50% resgatado)":"Concluído":je?"Pronto para coleta!":`Em trânsito (${P}s)`})]}),!U.completed&&a.jsx("button",{disabled:!je,onClick:()=>{const ut=E.claimConvoy(U.id);Z(ut.message)},className:"px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[10px] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:"Coletar"})]},U.id)})})]})]})]}),a.jsxs("div",{className:"bg-stone-950 px-4 py-2 border-t-2 border-stone-700 flex flex-wrap justify-between items-center gap-2 text-[10px] text-stone-300 tabular-nums shrink-0 z-30",children:[a.jsxs("div",{className:"flex items-center gap-3",children:[a.jsxs("span",{className:"flex items-center gap-1 text-emerald-400 font-bold",children:[a.jsx(Nl,{size:12})," ",He?"SISTEMA OPERACIONAL M.E.G. ONLINE":Ee.name]}),a.jsx("span",{className:"text-stone-400 hidden sm:inline",children:"•"}),a.jsxs("span",{className:"text-stone-300 hidden sm:inline",children:["Pressione ",a.jsx("kbd",{className:"bg-stone-950 border border-stone-700 px-1 py-0.2 rounded text-[10px] text-stone-200 font-bold",children:"ESC"})," para fechar"]})]}),a.jsxs("button",{onClick:e,className:"bg-red-950 hover:bg-red-950 text-red-200 hover:text-stone-100 border-2 border-red-600 hover:border-red-400 px-3 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer ml-auto",title:"Sair do Limiar (ESC)",children:[a.jsx(vo,{size:14,className:"text-red-400"})," Sair do Limiar [ESC]"]})]})]}),z&&a.jsx(Fc,{isOpen:z,isSoundOn:S,onComplete:()=>{Od(),K(!1),V("laplace")}})]})};export{Hg as BackroomsManagerModal};
//# sourceMappingURL=BackroomsManagerModal-BtrMA8gP.js.map
