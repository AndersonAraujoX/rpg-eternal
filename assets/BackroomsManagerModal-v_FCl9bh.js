import{j as a,r as Ie}from"./vendor-react-Dbtp9m1z.js";import{jU as Fr,jV as qc,jW as $c,gn as Yc,jX as Kc,hp as wl,jY as Zc,jZ as Jc,j_ as Qc,j$ as ed,k0 as td,bc as on,aK as Rl,k1 as nd,k2 as co,k3 as id,b2 as sd,b0 as rd,b3 as ad,be as Nl,k4 as od,a$ as ld,k5 as cd,k6 as dd,b8 as ud,aY as Na,k7 as hd,d4 as uo,h0 as ti,a_ as fd,k8 as ir,aV as Ls,k9 as pd,ka as md,kb as sr,jv as Cl,kc as Di,gM as xd,gN as ho,aO as Ll,kd as Hi,jx as gd,gO as _d,ke as vd,kf as bd,kg as Md,gQ as Pl,aI as Sd,kh as fo,jy as Ed,jz as po,jA as yd,ki as Td,kj as Ad,kk as wd,kl as Rd,km as Nd,kn as Cd,ko as Ld,kp as Pd,gP as Dd,kq as Id,G as Ud,kr as Fd,aD as mo,aR as xo,ks as Od,kt as go,aw as Bd,aL as zd,aA as Gd,ku as kd,kv as Hd,kw as jd,b7 as rr,kx as Vd,aW as Wd,ky as Xd,kz as qd,kA as $d}from"./game-engine-D7D5OePS.js";import{L as tn,u as Yd,bi as Dl,K as Or,bp as Br,s as Il,aS as _i,bA as Kd,b1 as Zd,A as Ul,I as Jd,bB as Fl,bC as Qd,aC as Xi,aI as eu,bl as tu,bv as nu,aP as Yn,aQ as _o,aV as Ol,a0 as Bl,aw as iu,a7 as su,h as Mn,bD as ru,bE as au,a3 as ou,O as Hs,aq as zl,bF as lu,_ as cu,bG as du,Z as Fn,$ as uu,bH as hu,bI as fu,X as pu,bJ as mu,R as xu,bK as gu,av as _u,m as vu,az as Gl,aj as kl,al as Hl,e as bu,aR as Mi,aN as jl,J as Ps,bL as Mu,C as Su,bt as Eu,ai as zr,bM as Gr,T as yu,bj as Tu,F as Au,bh as wu,S as Ru,b2 as Nu,b as Ds,V as Vl,r as Cu,aY as Lu,bN as Pu,g as Du,bO as Iu,ar as Uu,aF as Fu,a$ as Ou,b0 as Bu,bP as zu,aE as vo,a_ as Gu,bf as ku}from"./vendor-icons-BQB17WdX.js";import{U as Hu,Q as ts,z as ju,V as Vu}from"./index-CXkbzMM3.js";import{D as Wu}from"./FrontierPanels-BfHSZiYk.js";const Wl="focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300",Xl=()=>a.jsx("span",{className:"w-2 h-2 rounded-full bg-red-500",role:"img","aria-label":"Precisa de atenção"}),Xu=({section:i,status:e,onSelect:t})=>{const n=Fr(i),s=qc.filter(r=>r.sections.some(o=>!e[o].hidden));return a.jsx("nav",{"aria-label":"Áreas do Terminal M.E.G.",className:"flex flex-wrap gap-1.5",children:s.map((r,o)=>{const l=r.id===n.id;return a.jsxs("button",{type:"button","data-testid":`meg-tab-${r.id}`,"aria-current":l?"page":void 0,onClick:()=>{l||t($c(r,e))},className:`px-3 py-1.5 rounded border text-xs font-bold flex items-center gap-1.5 transition-colors ${Wl} ${l?"bg-amber-600 text-stone-950 border-amber-500":"bg-stone-900 text-stone-200 border-stone-700 hover:border-stone-500"}`,children:[o+1,". ",r.label,!l&&r.sections.some(c=>e[c].alert)&&a.jsx(Xl,{})]},r.id)})})},qu=({section:i,status:e,onSelect:t})=>{const n=Fr(i).sections.filter(s=>!e[s].hidden);return n.length<2?null:a.jsx("div",{role:"group","aria-label":Fr(i).label,className:"flex flex-wrap gap-x-4 gap-y-1 px-3 md:px-4 bg-stone-900 border-b border-stone-700 shrink-0",children:n.map(s=>{const{label:r,locked:o,alert:l}=e[s],c=s===i;return a.jsxs("button",{type:"button","data-testid":`meg-section-${s}`,"aria-pressed":c,disabled:!!o,onClick:()=>t(s),className:`py-2 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors disabled:cursor-not-allowed disabled:text-stone-500 ${Wl} ${c?"border-amber-600 text-stone-100":"border-transparent text-stone-400 enabled:hover:text-stone-100"}`,children:[o&&a.jsx(tn,{size:12,"aria-hidden":!0}),r,o?` (${o})`:"",l&&a.jsx(Xl,{})]},s)})})},$u=({site:i,heroes:e=[],partyPower:t=1e3})=>{const{inventory:n,toggleScpChamber:s,assignHeroToScp:r,executeScp914:o,respondToBreach:l,unlockScpSite:c}=i,d=i.scpFoundation||Yc,h=Kc(d.anomalies),[m,u]=Ie.useState("iron_ingot"),[p,_]=Ie.useState("Fine"),[S,g]=Ie.useState(null),[x,w]=Ie.useState(null),L=d.unlocked;return Ie.useEffect(()=>{L||c?.()},[L,c]),a.jsxs("div",{className:"space-y-6",children:[a.jsxs("div",{className:"bg-stone-900 p-4 rounded border border-red-800 flex flex-col md:flex-row md:items-center justify-between gap-4",children:[a.jsxs("div",{className:"flex items-center gap-3",children:[a.jsx("div",{className:"w-12 h-12 rounded bg-red-950 border border-red-800 flex items-center justify-center text-2xl",children:a.jsx(Yd,{size:20,"aria-hidden":!0})}),a.jsxs("div",{children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("h3",{className:"text-lg font-bold text-red-400 tabular-nums",children:"SÍTIO-19 • INSTALAÇÃO SUBTERRÂNEA SCP"}),a.jsx("span",{className:"text-[10px] bg-red-950 text-red-200 border border-red-800 px-2 py-0.5 rounded tabular-nums font-bold",children:"NÍVEL -4 FACTORIO"})]}),a.jsx("p",{className:"text-xs text-stone-400 tabular-nums",children:"Contenção de Anomalias • Estação de Transmutação SCP-914 • Comandantes MTF"})]})]}),a.jsxs("div",{className:"flex items-center gap-2 flex-wrap",children:[a.jsxs("div",{className:"px-3 py-1.5 border-red-800 text-center",children:[a.jsx("div",{className:"text-[10px] text-stone-400 tabular-nums",children:"Câmaras Ativas"}),a.jsxs("div",{className:"text-sm font-bold tabular-nums text-red-400",children:[d.anomalies.filter(M=>M.active).length," / ",d.anomalies.length]})]}),a.jsxs("div",{className:"px-3 py-1.5 border-red-800 text-center",children:[a.jsx("div",{className:"text-[10px] text-stone-400 tabular-nums",children:"Dreno da Rede"}),a.jsxs("div",{className:"text-sm font-bold tabular-nums text-stone-200",children:[d.anomalies.filter(M=>M.active).reduce((M,R)=>M+R.powerRequired,0)," MW"]})]}),a.jsxs("div",{className:"px-3 py-1.5 border-red-800 text-center",children:[a.jsx("div",{className:"text-[10px] text-stone-400 tabular-nums",children:"Status de Alerta"}),a.jsx("div",{className:`text-sm font-bold tabular-nums ${d.activeBreach?"text-red-400 animate-pulse":"text-emerald-400"}`,children:d.activeBreach?"BRECHA ATIVA":"CONTIDO"})]})]})]}),a.jsxs("div",{className:"bg-stone-900 border border-stone-700 p-3 rounded flex items-center justify-between gap-2 text-xs tabular-nums text-stone-300 flex-wrap",children:[a.jsxs("span",{className:"font-bold text-stone-400 flex items-center gap-1.5",children:[a.jsx(Dl,{size:14,className:"text-red-400"})," Bônus Globais do Sítio:"]}),a.jsxs("div",{className:"flex gap-4 flex-wrap",children:[a.jsxs("span",{className:h.attackSpeedBonus>0?"text-emerald-400":"text-stone-400",children:["+",(h.attackSpeedBonus*100).toFixed(0),"% Velocidade (SCP-999)"]}),a.jsxs("span",{className:h.defenseBonus>0?"text-stone-200":"text-stone-400",children:["+",(h.defenseBonus*100).toFixed(0),"% Defesa (SCP-173)"]}),a.jsxs("span",{className:h.lifestealBonus>0?"text-stone-200":"text-stone-400",children:["+",(h.lifestealBonus*100).toFixed(0),"% Roubo de Vida (SCP-049)"]}),a.jsxs("span",{className:h.siegeDamageBonus>0?"text-red-400":"text-stone-400",children:["+",(h.siegeDamageBonus*100).toFixed(0),"% Cerco (SCP-682)"]})]})]}),d.activeBreach&&a.jsxs("div",{className:"bg-red-950 border-2 border-red-500 p-4 rounded space-y-3",children:[a.jsxs("div",{className:"flex justify-between items-center",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx(Or,{size:24,className:"text-red-400"}),a.jsxs("div",{children:[a.jsx("h4",{className:"text-sm font-bold text-stone-100 tabular-nums",children:"ALARME CÓDIGO VERMELHO: BRECHA DE CONTENÇÃO ATIVA!"}),a.jsx("p",{className:"text-xs text-red-400 tabular-nums",children:d.activeBreach.penaltyDescription})]})]}),a.jsxs("div",{className:"bg-stone-950 px-3 py-1.5 rounded border border-red-500 tabular-nums text-center",children:[a.jsx("div",{className:"text-[10px] text-stone-400",children:"Tempo Restante"}),a.jsxs("div",{className:"text-lg font-bold text-red-400",children:[Math.ceil(d.activeBreach.timer),"s"]})]})]}),a.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-2 pt-2",children:[a.jsxs("button",{"data-testid":"breach-blast-doors-btn",onClick:()=>{const M=l?.(d.activeBreach.anomalyId,"blast_doors",t);M&&w(M.message)},className:"bg-stone-900 hover:bg-stone-800 border border-red-800 p-2.5 rounded flex flex-col items-center text-center transition-colors group",children:[a.jsx("span",{className:"text-sm",children:"Comportas Pneumáticas"}),a.jsx("span",{className:"text-[10px] text-stone-400 tabular-nums mt-0.5",children:"Custo: 15 Placas de Aço"})]}),a.jsxs("button",{"data-testid":"breach-mtf-strike-btn",onClick:()=>{const M=l?.(d.activeBreach.anomalyId,"mtf_strike",t);M&&w(M.message)},className:"bg-stone-900 hover:bg-stone-800 border border-red-800 p-2.5 rounded flex flex-col items-center text-center transition-colors group",children:[a.jsx("span",{className:"text-sm",children:"Força-Tarefa MTF"}),a.jsxs("span",{className:"text-[10px] text-stone-400 tabular-nums mt-0.5",children:["Requer: Poder ",t,"/800"]})]}),a.jsxs("button",{"data-testid":"breach-sedative-btn",onClick:()=>{const M=l?.(d.activeBreach.anomalyId,"sedative",t);M&&w(M.message)},className:"bg-stone-900 hover:bg-stone-800 border border-red-800 p-2.5 rounded flex flex-col items-center text-center transition-colors group",children:[a.jsx("span",{className:"text-sm",children:"Sedativo Químico"}),a.jsx("span",{className:"text-[10px] text-stone-400 tabular-nums mt-0.5",children:"Custo: 2 Sedativos (Alquimia) ou 5 Ácido Sulfúrico"})]})]}),x&&a.jsx("div",{className:"text-xs tabular-nums text-center p-2 rounded bg-stone-950 border border-red-800 text-stone-100",children:x})]}),a.jsxs("div",{className:"space-y-3",children:[a.jsxs("div",{className:"flex items-center justify-between",children:[a.jsxs("h4",{className:"text-xs font-bold text-stone-400 tabular-nums flex items-center gap-1.5",children:[a.jsx(Br,{size:14,className:"text-red-400"})," Câmaras de Contenção de Anomalias:"]}),a.jsx("span",{className:"text-[10px] tabular-nums text-stone-400",children:"Mantenha a rede elétrica estável para evitar perdas de contenção."})]}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3",children:d.anomalies.map(M=>{const R=M.classification==="Safe"?"bg-stone-900 text-emerald-400 border-stone-700":M.classification==="Euclid"?"bg-stone-900 text-stone-200 border-stone-700":"bg-red-950 text-red-400 border-red-800",y=(M.stability>60||M.stability>30,"");return a.jsxs("div",{className:`bg-stone-900 border rounded p-3.5 flex flex-col justify-between transition-colors ${M.breached?"border-red-500 ring-2 ring-red-800":M.active?"border-stone-700":"border-stone-700 opacity-65"}`,children:[a.jsxs("div",{className:"space-y-2",children:[a.jsxs("div",{className:"flex items-center justify-between",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-xl",children:M.icon}),a.jsx("div",{children:a.jsxs("div",{className:"text-xs font-bold tabular-nums text-stone-100 flex items-center gap-1.5",children:[a.jsx("span",{children:M.itemNumber}),a.jsx("span",{className:"text-[10px] text-stone-400 truncate max-w-[120px] font-normal",children:M.name})]})})]}),a.jsx("span",{className:`text-[10px] font-bold px-2 py-0.5 rounded border ${R}`,children:M.classification})]}),a.jsx("p",{className:"text-[10px] text-stone-400 leading-tight",children:M.description}),a.jsxs("div",{className:"space-y-1 pt-1",children:[a.jsxs("div",{className:"flex justify-between text-[10px] tabular-nums",children:[a.jsx("span",{className:"text-stone-400",children:"Estabilidade da Câmara:"}),a.jsxs("span",{className:M.stability<30?"text-red-400 font-bold":"text-stone-300",children:[M.stability.toFixed(0),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-950 rounded h-1.5 overflow-hidden border border-stone-700",children:a.jsx("div",{className:`h-full bg-amber-600 ${y} transition-all duration-300`,style:{width:`${Math.max(0,Math.min(100,M.stability))}%`}})})]}),a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 space-y-1 text-[10px] tabular-nums",children:[a.jsxs("div",{className:"flex justify-between text-stone-400",children:[a.jsx("span",{children:"Consumo de Energia:"}),a.jsxs("span",{className:"text-stone-200 font-bold",children:[M.powerRequired," MW"]})]}),a.jsxs("div",{className:"flex justify-between text-stone-400",children:[a.jsx("span",{children:"Subproduto:"}),a.jsxs("span",{className:"text-emerald-400 font-bold",children:[M.outputItemIcon," ",M.outputItemName," (+",M.outputRate,")"]})]}),a.jsxs("div",{className:"flex justify-between text-stone-400 pt-0.5 border-t border-stone-700",children:[a.jsx("span",{children:"No Estoque:"}),a.jsx("span",{className:"text-stone-100 font-bold",children:n[M.outputItemId]||0})]})]}),a.jsxs("div",{className:"pt-1",children:[a.jsx("label",{className:"text-[10px] text-stone-400 tabular-nums block mb-1",children:"Oficial MTF Designado:"}),a.jsxs("select",{value:M.assignedHeroId||"",onChange:f=>r?.(M.id,f.target.value||null),className:"w-full bg-stone-950 border border-stone-700 text-stone-200 text-xs rounded p-1.5 tabular-nums focus:outline-none focus:border-red-500",children:[a.jsx("option",{value:"",children:"Nenhum Oficial Designado"}),e.map(f=>a.jsxs("option",{value:f.id,children:[f.name," (",f.class||"Herói",")"]},f.id))]})]})]}),a.jsx("button",{onClick:()=>s?.(M.id),className:`mt-3 w-full py-1.5 rounded tabular-nums text-xs font-bold transition-colors ${M.active?"bg-red-950 hover:bg-red-950 border border-red-800 text-red-200":"bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-300"}`,children:M.active?"DESLIGAR CÂMARA":"ATIVAR CONTENÇÃO"})]},M.id)})})]}),a.jsxs("div",{className:"bg-stone-900 border-2 border-stone-700 p-4 rounded space-y-4",children:[a.jsxs("div",{className:"flex items-center justify-between border-b border-stone-700 pb-3",children:[a.jsxs("div",{className:"flex items-center gap-3",children:[a.jsx("div",{className:"w-10 h-10 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-xl",children:a.jsx(Il,{size:20,"aria-hidden":!0})}),a.jsxs("div",{children:[a.jsx("h4",{className:"text-sm font-bold text-stone-200 tabular-nums",children:'SCP-914 • "O MECANISMO DE TRANSMUTAÇÃO"'}),a.jsx("p",{className:"text-xs text-stone-400 tabular-nums",children:"Insira um item industrial no compartimento de entrada e regule o mostrador mecânico."})]})]}),a.jsx("span",{className:"text-xs tabular-nums text-stone-200 bg-stone-900 px-3 py-1 rounded border border-stone-700",children:"CLASSIFICAÇÃO: SAFE"})]}),a.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[a.jsxs("div",{className:"space-y-3",children:[a.jsxs("div",{children:[a.jsx("label",{className:"text-xs tabular-nums text-stone-300 block mb-1 font-bold",children:"1. Compartimento de Entrada (Item a Inserir):"}),a.jsxs("select",{"data-testid":"scp914-item-select",value:m,onChange:M=>u(M.target.value),className:"w-full bg-stone-950 border border-stone-700 text-stone-200 text-xs rounded p-2 tabular-nums focus:outline-none focus:border-amber-600",children:[Object.keys(n).filter(M=>(n[M]||0)>0&&M!=="gold").map(M=>a.jsxs("option",{value:M,children:[M," (Disponível: ",n[M],")"]},M)),Object.keys(n).filter(M=>(n[M]||0)>0&&M!=="gold").length===0&&a.jsx("option",{value:"",children:"Nenhum item industrial no estoque"})]})]}),a.jsxs("div",{children:[a.jsx("label",{className:"text-xs tabular-nums text-stone-300 block mb-1 font-bold",children:"2. Regulagem da Chave (Mostrador dos 5 Modos):"}),a.jsx("div",{className:"grid grid-cols-5 gap-1.5",children:["Rough","Coarse","1:1","Fine","Very Fine"].map(M=>a.jsx("button",{"data-testid":`scp914-mode-${M.toLowerCase().replace(" ","-")}`,onClick:()=>_(M),className:`py-2 px-1 rounded text-xs tabular-nums font-bold transition-colors border text-center ${p===M?"bg-amber-600 text-stone-950 border-amber-500 scale-105":"bg-stone-950 text-stone-400 border-stone-700 hover:text-stone-100 hover:bg-stone-800"}`,children:M},M))})]}),a.jsxs("button",{"data-testid":"scp914-transmute-btn",onClick:()=>{if(!m)return;const M=o?.(m,p);M&&g(M.message)},disabled:!m||(n[m]||0)<1,className:"w-full bg-amber-600 hover:bg-amber-500 text-stone-950 tabular-nums font-bold py-2.5 rounded text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2",children:[a.jsx(_i,{size:16})," GIRAR A CHAVE DO SCP-914"]})]}),a.jsxs("div",{className:"bg-stone-950 p-3 rounded border border-stone-700 flex flex-col justify-between space-y-2 tabular-nums",children:[a.jsx("div",{className:"text-xs font-bold text-stone-400",children:"Resultado da Câmara de Saída:"}),a.jsx("div",{className:"flex-1 flex items-center justify-center p-3 text-center",children:S?a.jsx("div",{className:"text-xs text-stone-200",children:S}):a.jsx("div",{className:"text-xs text-stone-400",children:"Aguardando acionamento da engrenagem central..."})}),a.jsxs("div",{className:"pt-2 border-t border-stone-700",children:[a.jsx("div",{className:"text-[10px] text-stone-400 mb-1",children:"Últimos Registros:"}),a.jsxs("div",{className:"space-y-1 max-h-20 overflow-y-auto",children:[(d.transmuterHistory||[]).slice(0,3).map((M,R)=>a.jsxs("div",{className:"text-[10px] text-stone-400 flex justify-between",children:[a.jsxs("span",{children:[M.inputItem," ",M.outputItem]}),a.jsxs("span",{className:"text-stone-200 font-bold",children:["[",M.mode,"]"]})]},R)),(d.transmuterHistory||[]).length===0&&a.jsx("div",{className:"text-[10px] text-stone-400",children:"Nenhuma transmutação no registro."})]})]})]})]})]})]})},Yu=({floor:i,choices:e,explorers:t,resources:n,onChoose:s})=>{const r=wl(i,e);if(!r)return null;const o=Zc(e);return a.jsxs("section",{"data-testid":"meg-encounter",className:"mx-3 md:mx-4 mt-3 bg-stone-900 border border-amber-600 rounded p-3 text-xs tabular-nums",children:[a.jsxs("div",{className:"flex flex-wrap items-baseline justify-between gap-2",children:[a.jsxs("h3",{className:"flex items-center gap-2 text-sm font-bold text-stone-100",children:[a.jsx(Kd,{size:16,className:"text-amber-500","aria-hidden":!0})," ",r.title]}),a.jsxs("span",{className:"text-[11px] text-stone-400",children:["Encontro do andar ",r.floor,". Pistas de Laplace: ",o,"/",Jc]})]}),a.jsx("p",{className:"mt-1 text-stone-300",children:r.text}),a.jsx("div",{className:"mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2",children:r.options.map(l=>{const c=Qc(l,t,n),d=ed(l,t),{gains:h,costs:m}=td(l);return a.jsxs("button",{type:"button","data-testid":`encounter-option-${l.id}`,disabled:c!==null,onClick:()=>s(l.id),className:"text-left bg-stone-950 hover:bg-stone-800 border border-stone-700 hover:border-amber-600 rounded px-3 py-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-stone-950 disabled:hover:border-stone-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300",children:[a.jsxs("span",{className:"flex flex-wrap items-baseline justify-between gap-x-2",children:[a.jsx("span",{className:"font-bold text-stone-100",children:l.label}),l.role&&a.jsx("span",{className:"text-[10px] text-stone-400",children:on[l.role].label})]}),a.jsx("span",{className:"block mt-1 text-[11px] text-emerald-400",children:h.join(". ")}),m.length>0&&a.jsxs("span",{className:"block text-[11px] text-stone-400",children:["Custa ",m.join(" e "),l.toll&&d?` (${d.name})`:""]}),c&&a.jsx("span",{className:"block text-[11px] text-red-400 font-bold",children:c})]},l.id)})})]})},Ku=({floor:i,gate:e})=>{const t=Rl(i),n=nd(i);return a.jsx("section",{"data-testid":"meg-era-panel",className:"mx-3 md:mx-4 mt-3 bg-stone-900 border border-stone-700 rounded text-[11px]",children:a.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-800",children:[a.jsxs("div",{className:"p-3",children:[a.jsxs("div",{className:"flex items-baseline justify-between gap-2",children:[a.jsx("h3",{className:"text-xs font-bold text-stone-100",children:t.name}),a.jsxs("span",{className:"text-stone-400 tabular-nums",children:[co.indexOf(t)+1," de ",co.length]})]}),a.jsx("ul",{className:"mt-1.5 space-y-1 text-stone-300",children:t.unlocks.map(s=>a.jsxs("li",{className:"flex items-start gap-1.5",children:[a.jsx(Zd,{size:14,className:"text-emerald-400 flex-shrink-0","aria-hidden":!0})," ",s]},s))})]}),a.jsx("div",{className:"p-3",children:n?a.jsxs(a.Fragment,{children:[a.jsxs("div",{className:"flex items-baseline justify-between gap-2",children:[a.jsxs("h4",{className:"text-xs font-bold text-stone-300 flex items-center gap-1.5",children:[a.jsx(Ul,{size:14,"aria-hidden":!0})," ",n.name]}),a.jsxs("span",{className:"text-stone-400 tabular-nums",children:["Andar ",n.minFloor]})]}),a.jsx("ul",{className:"mt-1.5 space-y-1 text-stone-400",children:n.unlocks.map(s=>a.jsxs("li",{className:"flex items-start gap-1.5",children:[a.jsx(tn,{size:14,className:"flex-shrink-0","aria-hidden":!0})," ",s]},s))}),e&&a.jsxs("p",{"data-testid":"meg-gate",className:`mt-2 pt-2 border-t border-stone-800 flex items-start gap-1.5 tabular-nums ${e.open?"text-emerald-400":"text-stone-200"}`,children:[a.jsx(Jd,{size:14,className:"flex-shrink-0","aria-hidden":!0}),`Entrada dos andares ${e.from} a ${e.to}: ${e.open?"encontrada":"escondida em um território"}`]})]}):a.jsx("p",{className:"text-stone-300",children:"Todas as eras foram alcançadas."})})]})})},Zu=["soldier","scientist","scout"],bo={soldier:"Guardas",scientist:"Pesquisadores",scout:"Exploradores"},Mo={low:{label:"Risco baixo",tone:"text-emerald-400"},medium:{label:"Risco médio",tone:"text-yellow-400"},high:{label:"Risco alto",tone:"text-red-400"}},So="w-8 h-8 flex items-center justify-center rounded border border-stone-700 bg-stone-950 text-stone-100 hover:bg-stone-800 disabled:text-stone-600 disabled:hover:bg-stone-950 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",Ju=i=>i.toLocaleString("pt-BR",{maximumFractionDigits:1}),Qu=i=>i.escorted?"Com escolta":i.escortResting?"Escolta fora de campo":"Sem escolta",eh=({explorers:i,floor:e,study:t,onAdjust:n,onEmergencyRescue:s})=>{const r=id(i,e),o=r.filter(p=>p.unlocked),l=r.find(p=>!p.unlocked),c=sd(i),d=rd(i),h=d?c.find(p=>p.emergencyRescue):void 0,m=d&&c.some(p=>!p.emergencyRescue),u=Math.round(Nl(t)*100);return a.jsxs("section",{"data-testid":"meg-sector-board",className:"border-2 border-stone-700 bg-stone-900 rounded text-xs",children:[a.jsxs("div",{className:"flex flex-wrap justify-between items-center gap-x-4 gap-y-1 px-3 py-2 border-b border-stone-700",children:[a.jsxs("h3",{className:"font-bold text-stone-200 flex items-center gap-1.5",children:[a.jsx(Fl,{size:13,"aria-hidden":!0})," Equipe por setor"]}),a.jsxs("span",{className:"text-[11px] text-stone-300 tabular-nums",title:"Pesquisadores em campo estudam. O desconto vale para a próxima tecnologia e recomeça depois dela.",children:["Estudo ",Math.floor(t),"%: próxima tecnologia ",u,"% mais barata"]})]}),d&&a.jsxs("div",{role:"status",className:"flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-red-950 border-b border-red-800 text-red-200",children:[a.jsx("span",{children:h?`Busca de emergência: ${h.name} ${Math.floor(h.rescueProgress??0)}%`:`${c.map(p=>p.name).join(", ")}: ninguém pode ir atrás sem um explorador.`}),m&&s&&a.jsxs("button",{type:"button",onClick:s,title:"Não custa nada, mas leva o triplo do tempo de um explorador",className:"px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300",children:[a.jsx(Qd,{size:14,"aria-hidden":!0})," Resgate de Emergência (grátis, 3x mais lento)"]})]}),a.jsxs("ul",{className:"divide-y divide-stone-700",children:[[...o].reverse().map(p=>a.jsxs("li",{"data-testid":`meg-sector-${p.level.id}`,className:"px-3 py-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2",children:[a.jsxs("div",{className:"min-w-0 flex-1 basis-56",children:[a.jsxs("p",{className:"font-semibold text-stone-100",children:[p.level.name,p.isFront&&a.jsx("span",{className:"ml-2 text-amber-400 font-bold",children:"Frente de avanço"})]}),a.jsxs("p",{className:"text-[11px] text-stone-300 flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5 tabular-nums",children:[a.jsxs("span",{className:"flex items-center gap-1",children:[p.escorted?a.jsx(Xi,{size:12,"aria-hidden":!0}):a.jsx(eu,{size:12,"aria-hidden":!0})," ",Qu(p)]}),a.jsx("span",{className:Mo[p.risk].tone,children:Mo[p.risk].label}),a.jsxs("span",{children:["Rende ",Ju(p.yieldMultiplier),"x"]}),p.lost>0&&a.jsxs("span",{className:"text-red-400 font-bold",children:[p.lost," ",p.lost===1?"perdido":"perdidos"]})]})]}),a.jsx("div",{className:"grid grid-cols-3 gap-x-2 sm:gap-x-4 w-full sm:w-auto",children:Zu.map(_=>{const S=p.posted[_],g=on[_].label,x=ad(i,_)!==null;return a.jsxs("div",{role:"group","aria-label":`${bo[_]} no ${p.level.name}`,className:"flex flex-col items-center gap-1",children:[a.jsx("span",{className:"text-[11px] text-stone-300",children:bo[_]}),a.jsxs("div",{className:"flex items-center gap-0.5",children:[a.jsx("button",{type:"button",className:So,disabled:!n||S===0,"aria-label":`Tirar ${g}`,onClick:()=>n?.(p.level.id,_,-1),children:a.jsx(tu,{size:14,"aria-hidden":!0})}),a.jsx("span",{className:"w-6 text-center text-sm font-bold text-stone-100 tabular-nums","data-testid":`count-${_}`,children:S}),a.jsx("button",{type:"button",className:So,disabled:!n||!x,title:x?void 0:`Nenhum ${g.toLowerCase()} sem setor`,"aria-label":`Alocar ${g}`,onClick:()=>n?.(p.level.id,_,1),children:a.jsx(nu,{size:14,"aria-hidden":!0})})]})]},_)})})]},p.level.id)),l&&a.jsxs("li",{className:"px-3 py-2 text-[11px] text-stone-400 flex items-center gap-1.5",children:[a.jsx(tn,{size:12,"aria-hidden":!0})," ",l.level.name,": abre no andar ",l.level.minFloor]})]})]})},th=({explorers:i,heroes:e,unlockedTechs:t,onEnlist:n,onDismiss:s})=>{const[r,o]=Ie.useState(""),l=od(i),c=ld(t),d=cd.filter(u=>!t.includes(u)),h=e.filter(u=>u.unlocked&&!l.some(p=>p.heroId===u.id)),m=h.find(u=>u.id===r)??h[0];return a.jsxs("section",{"data-testid":"meg-hero-slots",className:"border-2 border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2",children:[a.jsxs("div",{className:"flex justify-between items-center border-b border-stone-700 pb-1",children:[a.jsxs("h3",{className:"text-xs font-bold text-stone-200 flex items-center gap-1",children:[a.jsx(Xi,{size:13,"aria-hidden":!0})," Heróis na M.E.G."]}),a.jsxs("span",{className:"text-[10px] text-stone-300 tabular-nums",children:[l.length," de ",c," ",c===1?"vaga":"vagas"]})]}),a.jsx("p",{className:"text-[10px] text-stone-300 leading-tight",children:"Heróis nunca se perdem e continuam lutando na campanha enquanto exploram."}),a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-1.5",children:Array.from({length:dd},(u,p)=>{const _="min-h-14 p-2 rounded border bg-stone-950 text-[10px] flex",S=l[p];if(S)return a.jsxs("div",{className:`${_} items-center gap-2 border-stone-700`,children:[a.jsx("span",{className:"text-lg","aria-hidden":!0,children:a.jsx(Hu,{glyph:S.emoji,size:18})}),a.jsxs("span",{className:"flex flex-col leading-tight min-w-0 flex-1",children:[a.jsx("span",{className:"text-xs font-bold text-stone-100 truncate",children:S.name}),a.jsx("span",{className:"text-stone-400",children:on[S.classType].label})]}),S.heroId!==ud.id&&a.jsx("button",{onClick:()=>s?.(S.heroId),"aria-label":`Tirar ${S.name} da M.E.G.`,className:"px-2 py-1 rounded border border-stone-700 bg-stone-900 text-stone-200 hover:bg-stone-800",children:"Tirar"})]},S.id);if(p>=c){const g=Na.find(x=>x.id===d[p-c]);return a.jsxs("div",{className:`${_} items-center gap-2 border-stone-800 text-stone-400`,children:[a.jsx(tn,{size:14,className:"flex-shrink-0","aria-hidden":!0}),a.jsxs("span",{className:"leading-tight",children:["Pesquise ",g?.name," (andar ",g?.minFloor,")"]})]},p)}return p>l.length||!m?a.jsx("div",{className:`${_} items-center border-dashed border-stone-700 text-stone-400`,children:m?"Vaga livre":"Vaga livre. Recrute outro herói na Taverna."},p):a.jsxs("div",{className:`${_} flex-col gap-1.5 border-dashed border-stone-700`,children:[a.jsx("select",{value:m.id,onChange:g=>o(g.target.value),"aria-label":"Herói para a M.E.G.",className:"w-full bg-stone-900 border border-stone-700 rounded px-1 py-1 text-stone-200",children:h.map(g=>a.jsxs("option",{value:g.id,children:[g.name," (",on[hd(g.class)].label,")"]},g.id))}),a.jsx("button",{onClick:()=>n?.(m),className:"px-2 py-1 rounded bg-amber-600 text-stone-950 font-bold hover:bg-amber-500",children:"Colocar na vaga"})]},p)})})]})},nh=({currentTutorialIndex:i})=>{const[e,t]=Ie.useState(!1),[n,s]=Ie.useState(!1),r=i>=uo.length,o=r?null:uo[i];if(r)return a.jsxs("div",{className:"mx-4 mt-4 bg-stone-900 border-2 border-emerald-600 rounded p-3.5 relative tabular-nums overflow-hidden",children:[a.jsx("div",{className:"absolute top-0 right-0 bg-stone-800 text-stone-300 text-[10px] font-bold px-2 py-0.5 rounded-bl",children:"SISTEMA SEGURO"}),a.jsxs("div",{className:"flex items-start gap-3",children:[a.jsx("div",{className:"w-9 h-9 rounded-full overflow-hidden bg-stone-900 border border-emerald-500 flex items-center justify-center text-lg flex-shrink-0",children:n?a.jsx("span",{children:ti.avatar}):a.jsx("img",{src:ti.image,alt:ti.name,className:"w-full h-full object-cover object-top",onError:()=>s(!0)})}),a.jsxs("div",{children:[a.jsxs("h4",{className:"text-xs font-bold text-emerald-400 flex items-center gap-1.5",children:[a.jsx(Yn,{size:16})," DIRETRIZ TUTORIAL CONCLUÍDA"]}),a.jsxs("p",{className:"text-[10px] text-stone-300 leading-relaxed mt-1",children:[ti.completedBanner," Todas as tarefas de transição e estabelecimento do terminal foram concluídas com sucesso. O setor está estabilizado."]})]})]})]});if(!o)return null;const l=o.npcAvatar||ti.avatar,c=o.npcImage||ti.image;return a.jsxs("div",{className:"mx-4 mt-4 flex-shrink-0 bg-stone-900 text-stone-300 border border-stone-700 rounded p-4 relative tabular-nums overflow-hidden",children:[a.jsx("div",{className:"absolute top-0 right-0 bg-stone-800 text-stone-300 text-[10px] font-bold px-2 py-0.5 rounded-bl",children:"TRANSMISSÃO M.E.G."}),a.jsxs("div",{className:"flex flex-col gap-3 relative z-10",children:[a.jsxs("div",{className:"flex items-center justify-between border-b border-stone-700 pb-1.5",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("div",{className:"w-8 h-8 rounded-full overflow-hidden bg-stone-800 border border-stone-700 flex items-center justify-center text-sm flex-shrink-0",children:n?a.jsx("span",{children:l}):a.jsx("img",{src:c,alt:o.npcName,className:"w-full h-full object-cover object-top",onError:()=>s(!0)})}),a.jsxs("div",{children:[a.jsx("span",{className:"text-xs font-bold text-stone-300 block",children:o.npcName}),o.npcRole&&a.jsx("span",{className:"text-[10px] text-stone-300 font-bold block",children:o.npcRole})]})]}),o.hint&&a.jsxs("button",{onClick:()=>t(!e),className:"text-[10px] font-bold bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 px-2 py-0.5 rounded flex items-center gap-1 transition-colors",children:[a.jsx(_o,{size:11}),a.jsx("span",{children:e?"Ocultar Dica":"Ver Dica"})]})]}),a.jsxs("div",{className:"text-[11px] leading-relaxed text-stone-300 font-medium bg-stone-900 p-2.5 rounded border border-stone-700",children:['"',o.dialogue,'"']}),e&&o.hint&&a.jsxs("div",{className:"text-[10px] bg-stone-900 border border-stone-700 p-2 rounded text-stone-300 flex items-start gap-1.5",children:[a.jsx(_o,{size:12,className:"text-stone-300 flex-shrink-0 mt-0.5"}),a.jsxs("div",{children:[a.jsx("strong",{children:"Dica da Guia:"})," ",o.hint]})]}),a.jsxs("div",{className:"bg-stone-900 text-stone-200 p-2.5 rounded border-2 border-amber-600",children:[a.jsxs("div",{className:"flex items-center gap-1.5 text-[10px] font-bold text-stone-300",children:[a.jsx(Ol,{size:10})," OBJETIVO ATUAL:"]}),a.jsx("div",{className:"text-xs font-bold mt-1 text-stone-100 leading-tight",children:o.objectiveDescription})]}),a.jsxs("div",{className:"flex flex-wrap items-center gap-2 text-[10px] font-bold text-stone-300",children:[a.jsx("span",{children:"Recompensa:"}),a.jsxs("div",{className:"flex flex-wrap gap-1.5",children:[o.reward.gold&&a.jsxs("span",{className:"bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300",children:[o.reward.gold," Ouro"]}),o.reward.backroomsScrap&&a.jsxs("span",{className:"bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300",children:[o.reward.backroomsScrap," Sucata"]}),o.reward.almondWater&&a.jsxs("span",{className:"bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300",children:[o.reward.almondWater," Água de Amêndoa"]}),o.reward.anomalyParts&&a.jsxs("span",{className:"bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300",children:[o.reward.anomalyParts," Peças"]})]})]})]})]})},ar=({techId:i})=>{const e=pd(i);return e?a.jsxs("p",{className:"text-[10px] text-stone-300 leading-snug",children:[a.jsx("b",{children:"Na Indústria:"})," ",e,"."]}):null},Ii={"Era Medieval":{icon:Su,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#d97706",label:"Era 1: Medieval"},"Era Industrial & Vapor":{icon:Il,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#ea580c",label:"Era 2: Industrial"},"Era Atômica & Digital":{icon:Mu,color:"text-emerald-400",border:"border-stone-700",bg:"bg-stone-900",accent:"#10b981",label:"Era 3: Atômica"},"Era Quântica & Fusão":{icon:Ps,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#06b6d4",label:"Era 4: Quântica"},"Era Espacial":{icon:Bl,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#6366f1",label:"Era 5: Espacial"},"Era Inter-Dimensional":{icon:Hs,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#c026d3",label:"Era 6: Inter-Dimensional"},"Inovações Liminares":{icon:Hs,color:"text-stone-200",border:"border-stone-700",bg:"bg-stone-900",accent:"#f43f5e",label:"Era 7: Inovações Liminares"}},ns={alchemical_distill:{icon:Hl,category:"Exploração",targetModule:"economy"},cult_rotation:{icon:kl,category:"Economia",targetModule:"economy"},iron_metallurgy:{icon:Gl,category:"Economia",targetModule:"economy"},windmills:{icon:vu,category:"Economia",targetModule:"economy"},steam_engine:{icon:_u,category:"Economia",targetModule:"economy"},superconductors_liminal:{icon:Fn,category:"Economia",targetModule:"industry"},large_mining:{icon:gu,category:"Economia",targetModule:"economy"},liminal_beacons:{icon:xu,category:"Economia",targetModule:"industry"},fission_nuclear:{icon:mu,category:"Combate",targetModule:"combat"},quantum_automation:{icon:pu,category:"Economia",targetModule:"industry"},silicon_network:{icon:fu,category:"Combate",targetModule:"combat"},dimensional_science_pack:{icon:hu,category:"Economia",targetModule:"industry"},cosmic_radar:{icon:uu,category:"Exploração",targetModule:"galaxy"},clean_fusion:{icon:Fn,category:"Economia",targetModule:"economy"},quantum_computing:{icon:du,category:"Combate",targetModule:"combat"},antimatter_reactor:{icon:cu,category:"Economia",targetModule:"industry"},hyperdense_alloy_hull:{icon:Xi,category:"Cósmico",targetModule:"galaxy"},antimatter_prop:{icon:lu,category:"Cósmico",targetModule:"galaxy"},asteroid_mining:{icon:zl,category:"Cósmico",targetModule:"galaxy"},space_warp:{icon:Hs,category:"Cósmico",targetModule:"galaxy"},stellar_void_portal:{icon:Hs,category:"Cósmico",targetModule:"galaxy"},vacuum_siphon:{icon:ou,category:"Cósmico",targetModule:"cosmic"},dimensional_singularity:{icon:au,category:"Cósmico",targetModule:"cosmic"},tech_black_market:{icon:ru,category:"Economia",targetModule:"economy"},tech_deep_dive:{icon:Mn,category:"Exploração",targetModule:"combat"},tech_pet_bioengineering:{icon:su,category:"Exploração",targetModule:"economy"},tech_colosseum:{icon:iu,category:"Combate",targetModule:"combat"},tech_cosmic_fleets:{icon:Bl,category:"Cósmico",targetModule:"galaxy"}},ih=({floor:i,resources:e,unlockedTechs:t,study:n=0,containedEntities:s=[],onShowCreatures:r,onResearchTech:o})=>{const l=Ie.useMemo(()=>Na.map(T=>({...T,cost:fd(T.cost,n)})),[n]),c=Math.round(Nl(n)*100),[d,h]=Ie.useState("tree"),[m,u]=Ie.useState("all"),[p,_]=Ie.useState("all"),[S,g]=Ie.useState(""),[x,w]=Ie.useState(l[0]?.id||""),L=Object.keys(Ii),M=Ie.useMemo(()=>l.find(T=>T.id===x)||l[0],[l,x]),R=l.length,y=t.length,f=Math.round(y/R*100),E=Ie.useMemo(()=>l.filter(T=>{const P=m==="all"||T.era===m,B=ns[T.id],N=p==="all"||B&&B.category===p,D=S.trim()===""||T.name.toLowerCase().includes(S.toLowerCase())||T.description.toLowerCase().includes(S.toLowerCase())||T.effectText.toLowerCase().includes(S.toLowerCase());return P&&N&&D}),[l,m,p,S]),O=T=>ir(T,s)===null&&e.scrap>=T.cost.scrap&&e.almondWater>=T.cost.almondWater&&e.anomalyParts>=T.cost.anomalyParts;return a.jsxs("div",{className:"flex flex-col gap-4 tabular-nums text-stone-300",children:[a.jsxs("div",{className:"bg-stone-900 border border-stone-700 rounded p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3",children:[a.jsxs("div",{className:"flex items-center gap-3",children:[a.jsx("div",{className:"w-10 h-10 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-xl",children:a.jsx(bu,{className:"text-stone-200",size:20})}),a.jsxs("div",{children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("h3",{className:"text-xs md:text-sm font-bold text-stone-200",children:"M.E.G. Matriz de Pesquisas Tecnológicas"}),a.jsx("span",{className:"text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded border border-stone-700",children:"v4.8 Quantum"})]}),a.jsxs("p",{className:"text-[10px] text-stone-300 mt-0.5",children:["Avance pelas Eras dimensionais estudando as criaturas que a equipe contém.",c>0&&` O estudo dos pesquisadores já poupa ${c}% na próxima.`]})]})]}),a.jsxs("div",{className:"flex items-center gap-3",children:[a.jsxs("div",{className:"flex flex-col items-end gap-1",children:[a.jsxs("div",{className:"flex items-center gap-2 text-[10px]",children:[a.jsx("span",{className:"text-stone-300 font-bold",children:"Índice Científico:"}),a.jsxs("span",{className:"font-bold text-emerald-400",children:[y,"/",R," (",f,"%)"]})]}),a.jsx("div",{className:"w-36 md:w-44 bg-stone-950 h-2 rounded overflow-hidden border border-stone-700 p-0.5",children:a.jsx("div",{className:"bg-amber-600 h-full rounded transition-all duration-500",style:{width:`${f}%`}})})]}),a.jsxs("div",{className:"flex rounded border border-stone-700 bg-stone-950 p-0.5 text-[10px] font-bold",children:[a.jsxs("button",{onClick:()=>h("tree"),className:`px-2.5 py-1 rounded flex items-center gap-1 transition-colors ${d==="tree"?"bg-amber-600 text-stone-950 font-bold":"text-stone-300 hover:text-stone-200"}`,title:"Modo Árvore de Conexões",children:[a.jsx(Mi,{size:12})," Árvore"]}),a.jsxs("button",{onClick:()=>h("matrix"),className:`px-2.5 py-1 rounded flex items-center gap-1 transition-colors ${d==="matrix"?"bg-amber-600 text-stone-950 font-bold":"text-stone-300 hover:text-stone-200"}`,title:"Modo Matriz de Grade",children:[a.jsx(jl,{size:12})," Matriz"]})]})]})]}),a.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 text-[10px]",children:[a.jsxs("div",{className:"flex flex-wrap gap-1 items-center",children:[a.jsx("button",{onClick:()=>u("all"),className:`px-2.5 py-1 rounded border transition-colors ${m==="all"?"bg-amber-600 text-stone-950 font-bold border-amber-500":"bg-stone-950 text-stone-300 border-stone-700 hover:border-stone-500"}`,children:"TODAS AS ERAS"}),L.map(T=>{const P=l.filter(k=>k.era===T).length,B=l.filter(k=>k.era===T&&t.includes(k.id)).length,N=P>0&&B===P,D=Ii[T];return a.jsxs("button",{onClick:()=>u(T),className:`px-2 py-1 rounded border flex items-center gap-1 transition-colors ${m===T?"bg-stone-900 text-stone-100 border-amber-600 font-bold":"bg-stone-950 text-stone-300 border-stone-700 hover:border-stone-500"}`,children:[a.jsx(D.icon,{size:16,"aria-hidden":!0}),a.jsx("span",{className:"hidden sm:inline",children:T.replace("Era ","")}),a.jsxs("span",{className:`text-[10px] px-1 rounded ${N?"bg-stone-900 text-emerald-400 border border-stone-700":"bg-stone-900 text-stone-300"}`,children:[B,"/",P]})]},T)})]}),a.jsxs("div",{className:"flex items-center gap-2 w-full sm:w-auto",children:[a.jsx("div",{className:"flex rounded border border-stone-700 bg-stone-950 p-0.5 text-[10px]",children:["all","Economia","Combate","Exploração","Cósmico"].map(T=>a.jsx("button",{onClick:()=>_(T),className:`px-2 py-0.5 rounded transition-colors ${p===T?"bg-stone-800 text-stone-100 font-bold":"text-stone-300 hover:text-stone-200"}`,children:T==="all"?"Todos":T},T))}),a.jsxs("div",{className:"relative flex-1 sm:w-40",children:[a.jsx("input",{type:"text",placeholder:"Buscar pesquisa...",value:S,onChange:T=>g(T.target.value),className:"w-full bg-stone-950 border border-stone-700 text-stone-200 placeholder-stone-300 text-[10px] rounded px-2 py-1 pl-6 focus:outline-none focus:border-amber-600"}),a.jsx(Eu,{size:11,className:"absolute left-1.5 top-2 text-stone-300"})]})]})]}),a.jsxs("div",{className:"grid grid-cols-1 lg:grid-cols-12 gap-4 items-start",children:[a.jsx("div",{className:"lg:col-span-8 flex flex-col gap-4",children:d==="tree"?a.jsx("div",{className:"flex flex-col gap-6 bg-stone-950 border border-stone-700 rounded p-4 max-h-[62vh] overflow-y-auto custom-scroll relative",children:L.filter(T=>m==="all"||T===m).map(T=>{const P=Ii[T],B=l.filter(D=>D.era===T),N=B.every(D=>t.includes(D.id));return a.jsxs("div",{className:"flex flex-col gap-3 relative",children:[a.jsxs("div",{className:`flex justify-between items-center px-3 py-1.5 rounded border ${P.border} ${P.bg}`,children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx(P.icon,{size:16,"aria-hidden":!0}),a.jsx("span",{className:`text-xs font-bold ${P.color}`,children:T})]}),a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsxs("span",{className:"text-[10px] text-stone-300",children:["Andares Requeridos: ",Math.min(...B.map(D=>D.minFloor))," - ",Math.max(...B.map(D=>D.minFloor))]}),N&&a.jsxs("span",{className:"text-[10px] bg-stone-900 text-emerald-400 border border-emerald-600 px-1.5 py-0.5 rounded flex items-center gap-1 font-bold",children:[a.jsx(Yn,{size:10})," 100%"]})]})]}),a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3 pl-2 sm:pl-4 border-l-2 border-stone-700 ml-2",children:B.map(D=>{const k=t.includes(D.id),$=i<D.minFloor,W=x===D.id,ee=O(D),z=ns[D.id]||{icon:Ps,category:"Exploração"};return a.jsxs("div",{onClick:()=>w(D.id),className:`relative cursor-pointer rounded border-2 p-3 flex flex-col gap-2 transition-colors group ${W?"border-amber-600 bg-stone-900 scale-[1.01]":k?"border-stone-700 bg-stone-900 hover:border-emerald-500":$?"border-red-800 bg-stone-950 opacity-60 hover:opacity-85":ee?"border-stone-700 bg-stone-900 hover:border-amber-600":"border-stone-700 bg-stone-950 hover:border-stone-500"}`,children:[a.jsxs("div",{className:"flex justify-between items-start gap-2",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-xl p-1 bg-stone-950 rounded border border-stone-700 flex items-center justify-center",children:a.jsx(z.icon,{size:20,"aria-hidden":!0})}),a.jsxs("div",{className:"flex flex-col",children:[a.jsx("span",{className:`text-xs font-bold ${k?"text-emerald-400":$?"text-red-400":"text-stone-200"}`,children:D.name}),a.jsxs("div",{className:"flex items-center gap-1 text-[10px] text-stone-300 mt-0.5",children:[a.jsx("span",{className:"px-1 rounded bg-stone-950 border border-stone-700",children:z.category}),a.jsxs("span",{children:["• Andar ",D.minFloor]})]})]})]}),a.jsx("div",{children:k?a.jsxs("span",{className:"text-[10px] bg-stone-900 text-emerald-400 border border-emerald-600 px-1.5 py-0.5 rounded flex items-center gap-1 font-bold",children:[a.jsx(Yn,{size:10})," Ativo"]}):$?a.jsxs("span",{className:"text-[10px] bg-red-950 text-red-400 border border-red-800 px-1.5 py-0.5 rounded flex items-center gap-1",children:[a.jsx(tn,{size:10})," Nv.",D.minFloor]}):ee?a.jsxs("span",{className:"text-[10px] bg-amber-600 text-stone-950 px-1.5 py-0.5 rounded font-bold flex items-center gap-1",children:[a.jsx(Fn,{size:10})," Pronto"]}):a.jsx("span",{className:"text-[10px] bg-stone-950 text-stone-300 border border-stone-700 px-1.5 py-0.5 rounded",children:ir(D,s)?"Falta criatura":"Pendente"})})]}),a.jsxs("div",{className:"bg-stone-950 p-1.5 rounded border border-stone-700 text-[10px] text-stone-200 flex items-center gap-1",children:[a.jsx(Mi,{size:11,className:"text-stone-300 flex-shrink-0"}),a.jsx("span",{className:"truncate",children:D.effectText})]}),a.jsx(ar,{techId:D.id}),!k&&a.jsxs("div",{className:"flex items-center justify-between text-[10px] pt-1 border-t border-stone-700 font-bold",children:[a.jsxs("span",{className:e.scrap>=D.cost.scrap?"text-yellow-400":"text-red-400",children:[a.jsx(_i,{size:12,className:"inline-block align-[-2px]","aria-label":"Sucata"})," ",D.cost.scrap]}),a.jsxs("span",{className:e.almondWater>=D.cost.almondWater?"text-emerald-400":"text-red-400",children:[a.jsx(zr,{size:12,className:"inline-block align-[-2px]","aria-label":"Água de Amêndoa"})," ",D.cost.almondWater]}),a.jsxs("span",{className:e.anomalyParts>=D.cost.anomalyParts?"text-stone-200":"text-red-400",children:[a.jsx(Gr,{size:12,className:"inline-block align-[-2px]","aria-label":"Peças Anômalas"})," ",D.cost.anomalyParts]})]})]},D.id)})})]},T)})}):a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[62vh] overflow-y-auto custom-scroll p-1",children:E.map(T=>{const P=t.includes(T.id),B=i<T.minFloor,N=x===T.id,D=O(T),k=ns[T.id]||{icon:Ps};return a.jsxs("div",{onClick:()=>w(T.id),className:`cursor-pointer rounded border-2 p-3 flex flex-col justify-between gap-3 transition-colors ${N?"border-amber-600 bg-stone-900":P?"border-stone-700 bg-stone-900 hover:border-emerald-500":B?"border-red-800 bg-stone-950 opacity-65 hover:opacity-90":"border-stone-700 bg-stone-950 hover:border-amber-600"}`,children:[a.jsxs("div",{children:[a.jsxs("div",{className:"flex justify-between items-start gap-1 pb-2 border-b border-stone-700",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-xl p-1 bg-stone-950 rounded border border-stone-700",children:a.jsx(k.icon,{size:20,"aria-hidden":!0})}),a.jsxs("div",{children:[a.jsx("h4",{className:`text-xs font-bold ${P?"text-emerald-400":"text-stone-200"}`,children:T.name}),a.jsx("span",{className:"text-[10px] text-stone-300",children:T.era})]})]}),a.jsx("span",{className:`text-[10px] px-1.5 py-0.5 rounded font-bold border ${P?"bg-stone-900 text-emerald-400 border-stone-700":B?"bg-red-950 text-red-400 border-red-800":D?"bg-amber-600 text-stone-950 border-amber-500":"bg-stone-950 text-stone-300 border-stone-700"}`,children:P?"Pesquisado":B?`Andar ${T.minFloor}`:"Disponível"})]}),a.jsx("p",{className:"text-[10px] text-stone-300 leading-relaxed mt-2 line-clamp-2",children:T.description})]}),a.jsxs("div",{className:"space-y-2 pt-2 border-t border-stone-700",children:[a.jsxs("div",{className:"bg-stone-950 p-1.5 rounded border border-stone-700 text-[10px] text-stone-200 flex items-center gap-1.5",children:[a.jsx(Fn,{size:11,className:"text-stone-300 flex-shrink-0"}),a.jsx("span",{className:"font-semibold",children:T.effectText})]}),a.jsx(ar,{techId:T.id}),!P&&a.jsxs("div",{className:"flex justify-between text-[10px] font-bold",children:[a.jsxs("span",{className:e.scrap>=T.cost.scrap?"text-yellow-400":"text-red-400",children:[a.jsx(_i,{size:12,className:"inline-block align-[-2px]","aria-label":"Sucata"})," ",T.cost.scrap]}),a.jsxs("span",{className:e.almondWater>=T.cost.almondWater?"text-emerald-400":"text-red-400",children:[a.jsx(zr,{size:12,className:"inline-block align-[-2px]","aria-label":"Água de Amêndoa"})," ",T.cost.almondWater]}),a.jsxs("span",{className:e.anomalyParts>=T.cost.anomalyParts?"text-stone-200":"text-red-400",children:[a.jsx(Gr,{size:12,className:"inline-block align-[-2px]","aria-label":"Peças Anômalas"})," ",T.cost.anomalyParts]})]})]})]},T.id)})})}),a.jsxs("div",{className:"lg:col-span-4 flex flex-col gap-3 bg-stone-950 border-2 border-amber-600 rounded p-4 relative",children:[a.jsxs("div",{className:"flex items-center justify-between border-b border-stone-700 pb-2",children:[a.jsx("div",{className:"flex items-center gap-2",children:a.jsx("h4",{className:"text-xs font-bold text-stone-200",children:"Terminal Inspetor M.E.G."})}),a.jsxs("span",{className:"text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded border border-stone-700",children:["Protocolo #",(M?.id||"").toUpperCase().slice(0,8)]})]}),M?(()=>{const T=t.includes(M.id),P=i<M.minFloor,B=O(M),N=ir(M,s),D=ns[M.id]||{icon:Ps,category:"Exploração"},k=Ii[M.era]||Ii["Era Medieval"];return a.jsxs("div",{className:"flex flex-col gap-3",children:[a.jsxs("div",{className:"flex items-start gap-3 bg-stone-900 p-2.5 rounded border border-stone-700",children:[a.jsx("div",{className:"text-3xl p-2 rounded bg-stone-950 border border-stone-700 flex items-center justify-center",children:a.jsx(D.icon,{size:20,"aria-hidden":!0})}),a.jsxs("div",{className:"flex-1 flex flex-col",children:[a.jsx("div",{className:"flex items-center justify-between",children:a.jsx("h3",{className:"text-sm font-bold text-stone-200",children:M.name})}),a.jsxs("span",{className:`text-[10px] font-bold mt-0.5 ${k.color}`,children:[M.era," • ",D.category]}),a.jsxs("span",{className:"text-[10px] text-stone-300 mt-0.5",children:["Requisito: Andar ",M.minFloor," (Atual: ",i,")"]}),a.jsxs("span",{className:`text-[10px] mt-0.5 ${N&&!T?"text-red-400":"text-stone-300"}`,children:["Criatura estudada: ",Ls.find($=>$.id===M.creatureId)?.name]})]})]}),a.jsxs("div",{className:"bg-stone-950 p-2.5 rounded border border-stone-700 text-[10px] text-stone-300 leading-relaxed space-y-1",children:[a.jsx("span",{className:"text-[10px] font-bold text-stone-200 block",children:"Registro de Pesquisa:"}),a.jsx("p",{children:M.description})]}),a.jsxs("div",{className:"bg-stone-900 p-2.5 rounded border border-stone-700 text-[10px] space-y-1",children:[a.jsxs("div",{className:"flex items-center gap-1 text-stone-200 font-bold text-[10px]",children:[a.jsx(Fn,{size:12,className:"text-stone-200"})," Efeito Global Ativo:"]}),a.jsx("div",{className:"text-stone-200 font-semibold pl-4",children:M.effectText}),a.jsx(ar,{techId:M.id})]}),a.jsxs("div",{className:"bg-stone-950 p-2.5 rounded border border-stone-700 flex flex-col gap-2",children:[a.jsx("span",{className:"text-[10px] font-bold text-stone-200",children:"Custos de Pesquisa:"}),a.jsxs("div",{className:"flex flex-col gap-0.5 text-[10px]",children:[a.jsxs("div",{className:"flex justify-between",children:[a.jsx("span",{className:"text-stone-200",children:"Sucata Metálica:"}),a.jsxs("span",{className:e.scrap>=M.cost.scrap?"text-emerald-400 font-bold":"text-red-400 font-bold",children:[e.scrap," / ",M.cost.scrap]})]}),a.jsx("div",{className:"w-full bg-stone-900 h-1.5 rounded overflow-hidden border border-stone-700",children:a.jsx("div",{className:`h-full transition-all ${e.scrap>=M.cost.scrap?"bg-amber-600":"bg-red-700"}`,style:{width:`${Math.min(100,e.scrap/Math.max(1,M.cost.scrap)*100)}%`}})})]}),a.jsxs("div",{className:"flex flex-col gap-0.5 text-[10px]",children:[a.jsxs("div",{className:"flex justify-between",children:[a.jsx("span",{className:"text-emerald-400",children:"Água de Amêndoa:"}),a.jsxs("span",{className:e.almondWater>=M.cost.almondWater?"text-emerald-400 font-bold":"text-red-400 font-bold",children:[e.almondWater," / ",M.cost.almondWater]})]}),a.jsx("div",{className:"w-full bg-stone-900 h-1.5 rounded overflow-hidden border border-stone-700",children:a.jsx("div",{className:`h-full transition-all ${e.almondWater>=M.cost.almondWater?"bg-emerald-500":"bg-red-700"}`,style:{width:`${Math.min(100,e.almondWater/Math.max(1,M.cost.almondWater)*100)}%`}})})]}),a.jsxs("div",{className:"flex flex-col gap-0.5 text-[10px]",children:[a.jsxs("div",{className:"flex justify-between",children:[a.jsx("span",{className:"text-stone-200",children:"Peças de Anomalia:"}),a.jsxs("span",{className:e.anomalyParts>=M.cost.anomalyParts?"text-emerald-400 font-bold":"text-red-400 font-bold",children:[e.anomalyParts," / ",M.cost.anomalyParts]})]}),a.jsx("div",{className:"w-full bg-stone-900 h-1.5 rounded overflow-hidden border border-stone-700",children:a.jsx("div",{className:`h-full transition-all ${e.anomalyParts>=M.cost.anomalyParts?"bg-amber-600":"bg-red-700"}`,style:{width:`${Math.min(100,e.anomalyParts/Math.max(1,M.cost.anomalyParts)*100)}%`}})})]})]}),a.jsx("div",{className:"pt-1",children:T?a.jsxs("div",{className:"w-full py-2.5 px-4 rounded border border-emerald-500 bg-stone-900 text-emerald-400 font-bold text-xs flex items-center justify-center gap-2",children:[a.jsx(Yn,{size:16})," Pesquisa Concluída & Ativa"]}):P?a.jsxs("div",{className:"w-full py-2.5 px-4 rounded border border-red-800 bg-red-950 text-red-400 font-bold text-xs flex items-center justify-center gap-2 text-center",children:[a.jsx(tn,{size:14})," Bloqueado: Alcance o Andar ",M.minFloor]}):N?a.jsxs("button",{onClick:r,className:"w-full py-2.5 px-4 rounded border border-amber-600 bg-stone-900 hover:bg-stone-800 text-stone-200 font-bold text-xs flex items-center justify-center gap-2 text-center",children:[a.jsx(tn,{size:14,"aria-hidden":!0})," Conter ",N.name]}):a.jsxs("button",{onClick:()=>o(M.id),disabled:!B,className:`w-full py-2.5 px-4 rounded text-xs font-bold flex items-center justify-center gap-2 transition-colors ${B?"bg-amber-600 hover:bg-amber-500 text-stone-950 border-2 border-amber-500 cursor-pointer":"bg-stone-950 text-stone-300 border border-stone-700 cursor-not-allowed"}`,children:[a.jsx(Fn,{size:14})," Iniciar Pesquisa"]})})]})})():a.jsx("div",{className:"py-8 text-center text-xs text-stone-300",children:"Selecione uma tecnologia para inspecionar seus parâmetros."})]})]})]})},is=[{floor:2,title:"Sifão Criogênico",description:"Drena a resistência elemental das anomalias liminares.",effect:"-25% Resistência ao Gelo de Inimigos",category:"Combate",icon:a.jsx(Au,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:10,title:"Isca de Almond Water",description:"Utiliza néctar de amêndoa para atrair peixes míticos.",effect:"+15% Chance de Pesca Lendária",category:"Minijogos",icon:a.jsx(wu,{size:16}),color:"text-emerald-400 border-stone-700 bg-stone-900"},{floor:18,title:"Estandarte de Combate M.E.G.",description:"Bandeira tática para defesa territorial em guerras.",effect:"+5% de defesa em todos os seus territórios",category:"Guilda",icon:a.jsx(Xi,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:30,title:"Injetor de Ocultamento Quântico",description:"Campos de invisibilidade que amplificam o impacto crítico.",effect:"+100% Dano Crítico ao Atacar em Furtividade",category:"Combate",icon:a.jsx(Ru,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:38,title:"Sobrecarga de Pulso Cinético",description:"Vibrações ressonantes que duplicam impactos minerais.",effect:"Dobra o acúmulo de combo no Mining Clicker (2x)",category:"Minijogos",icon:a.jsx(Gl,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:45,title:"Gerador de Escudo Territorial",description:"Bateria de campo de força avançado para esquadrões de guilda.",effect:"+15% de defesa em todos os seus territórios",category:"Guilda",icon:a.jsx(Xi,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:55,title:"Acelerador Temporal da Realidade",description:"Distorce os segundos para recarga quase instantânea de magias.",effect:"-30% Tempo de Recarga das Habilidades de Heróis",category:"Combate",icon:a.jsx(Fn,{size:16}),color:"text-yellow-400 border-stone-700 bg-stone-900"},{floor:65,title:"Sorte Estabilizada por Dados",description:"Previsão quântica de probabilidades de cassino e apostas.",effect:"+12% Modificador de Sorte no Dice Game",category:"Minijogos",icon:a.jsx(Nu,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:72,title:"Drones de Cerco GvG",description:"Aparelhos automatizados que abrem caminhos rápidos em território hostil.",effect:"+20% Aceleração de Expedições de Guilda",category:"Guilda",icon:a.jsx(Mn,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:85,title:"Supercompressor de Matéria Escura",description:"Armazena vácuo denso para detonações singulares em combate.",effect:"10% de Chance de Explosão de Vácuo em Ataques",category:"Combate",icon:a.jsx(Mi,{size:16}),color:"text-stone-200 border-stone-700 bg-stone-900"},{floor:92,title:"Solo Hipercorrompido do Vazio",description:"Nutrientes de dimensões esquecidas que revitalizam a botânica.",effect:"Desbloqueia aprimoramentos do Vazio no Jardim Místico",category:"Minijogos",icon:a.jsx(kl,{size:16}),color:"text-emerald-400 border-stone-700 bg-stone-900"},{floor:100,title:"Protocolo de Comando de Titãs",description:"Acesso total à autoridade suprema contra monstros cósmicos.",effect:"+20% Dano Adicional contra Chefes Mundiais (World Boss)",category:"Combate",icon:a.jsx(Ds,{size:16}),color:"text-red-400 border-red-800 bg-red-950"}],sh=({floor:i,isUnlocked:e=!0})=>{const t=md(i,e),{scalars:n}=t,s=is.filter(l=>i>=l.floor).length,r=is.length,o=is.find(l=>i<l.floor);return a.jsxs("div",{className:"flex flex-col gap-5 tabular-nums text-stone-300",children:[a.jsxs("div",{className:"bg-stone-900 border border-stone-700 rounded p-4 flex flex-col gap-3",children:[a.jsxs("div",{className:"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-stone-700 pb-2",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx(yu,{size:18,className:"text-stone-200"}),a.jsxs("h3",{className:"text-xs md:text-sm font-bold text-stone-200",children:["Escalares Contínuos Globais (Andar ",i,"/100)"]})]}),a.jsx("span",{className:"text-[10px] text-stone-300 font-bold bg-stone-950 px-2 py-0.5 rounded border border-stone-700",children:"Crescimento Passivo por Profundidade"})]}),a.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-3",children:[a.jsxs("div",{className:"bg-stone-950 border border-red-800 p-3 rounded flex flex-col gap-1.5",children:[a.jsxs("div",{className:"flex justify-between items-center text-[10px] text-red-400 font-bold",children:[a.jsx("span",{children:"Dano Elemental Global"}),a.jsxs("span",{className:"text-xs text-red-300 font-bold",children:["+",(n.globalElementalDamage*100).toFixed(2),"%"]})]}),a.jsx("div",{className:"w-full bg-red-950 h-2 rounded overflow-hidden border border-red-800 p-0.5",children:a.jsx("div",{className:"bg-red-600 h-full rounded transition-all duration-300",style:{width:`${Math.min(100,n.globalElementalDamage/.25*100)}%`}})}),a.jsx("span",{className:"text-[10px] text-red-400",children:"Máximo: +25.0% no Andar 100"})]}),a.jsxs("div",{className:"bg-stone-950 border border-stone-700 p-3 rounded flex flex-col gap-1.5",children:[a.jsxs("div",{className:"flex justify-between items-center text-[10px] text-stone-200 font-bold",children:[a.jsx("span",{children:"Velocidade Industrial"}),a.jsxs("span",{className:"text-xs text-stone-200 font-bold",children:["+",(n.industrialSpeed*100).toFixed(2),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-900 h-2 rounded overflow-hidden border border-stone-700 p-0.5",children:a.jsx("div",{className:"bg-amber-600 h-full rounded transition-all duration-300",style:{width:`${Math.min(100,n.industrialSpeed/.5*100)}%`}})}),a.jsx("span",{className:"text-[10px] text-stone-300",children:"Máximo: +50.0% no Andar 100"})]}),a.jsxs("div",{className:"bg-stone-950 border border-stone-700 p-3 rounded flex flex-col gap-1.5",children:[a.jsxs("div",{className:"flex justify-between items-center text-[10px] text-yellow-400 font-bold",children:[a.jsx("span",{children:"Ouro Offline Passivo"}),a.jsxs("span",{className:"text-xs text-yellow-400 font-bold",children:["+",(n.offlineGoldBonus*100).toFixed(2),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-900 h-2 rounded overflow-hidden border border-stone-700 p-0.5",children:a.jsx("div",{className:"bg-yellow-400 h-full rounded transition-all duration-300",style:{width:`${Math.min(100,n.offlineGoldBonus/.3*100)}%`}})}),a.jsx("span",{className:"text-[10px] text-yellow-400",children:"Máximo: +30.0% no Andar 100"})]})]})]}),a.jsxs("div",{className:"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx(Tu,{size:18,className:"text-stone-200"}),a.jsxs("h3",{className:"text-xs md:text-sm font-bold text-stone-200",children:["Marcos de Exploração Liminar (",s,"/",r," Desbloqueados)"]})]}),o&&a.jsxs("div",{className:"bg-stone-900 border border-stone-700 px-3 py-1 rounded flex items-center gap-2 text-[10px]",children:[a.jsx("span",{className:"text-stone-200 font-bold",children:"Próximo Marco:"}),a.jsxs("span",{className:"text-stone-200 font-bold",children:["Andar ",o.floor]}),a.jsxs("span",{className:"text-stone-300",children:["(",o.title,")"]})]})]}),a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[55vh] overflow-y-auto custom-scroll pr-1",children:is.map(l=>{const c=i>=l.floor;return a.jsxs("div",{className:`rounded border-2 p-3.5 flex flex-col justify-between gap-3 transition-colors ${c?"border-stone-700 bg-stone-900":"border-stone-700 bg-stone-950 opacity-60"}`,children:[a.jsxs("div",{className:"flex justify-between items-start gap-2",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("div",{className:`p-1.5 rounded border ${c?"border-emerald-600 bg-stone-900 text-emerald-400":"border-stone-700 bg-stone-950 text-stone-400"}`,children:l.icon}),a.jsxs("div",{children:[a.jsx("h4",{className:`text-xs font-bold ${c?"text-emerald-400":"text-stone-400"}`,children:l.title}),a.jsx("span",{className:"text-[10px] text-stone-300 font-semibold",children:l.category})]})]}),a.jsxs("span",{className:`text-[10px] font-bold px-1.5 py-0.5 rounded border flex items-center gap-1 ${c?"bg-stone-900 text-emerald-400 border-emerald-600":"bg-stone-950 text-stone-400 border-stone-700"}`,children:[c?a.jsx(Yn,{size:10}):a.jsx(tn,{size:10}),"Andar ",l.floor]})]}),a.jsx("p",{className:"text-[10px] text-stone-300 leading-relaxed min-h-[32px]",children:l.description}),a.jsxs("div",{className:`p-2 rounded border text-[10px] font-bold flex items-center gap-1.5 ${c?"bg-stone-950 border-stone-700 text-emerald-400":"bg-stone-950 border-stone-700 text-stone-400"}`,children:[a.jsx(Mi,{size:11,className:c?"text-emerald-400 flex-shrink-0":"text-stone-400 flex-shrink-0"}),a.jsx("span",{children:l.effect})]})]},l.floor)})})]})};const Ca="188",rh=0,Eo=1,ah=2,Is=1,oh=2,Gi=3,Kn=0,Ft=1,cn=2,vi=0,ji=1,yo=2,To=3,Ao=4,lh=5,mi=100,ch=101,dh=102,uh=103,hh=104,fh=200,ph=201,mh=202,xh=203,ql=204,$l=205,gh=206,_h=207,vh=208,bh=209,Mh=210,Sh=211,Eh=212,yh=213,Th=214,kr=0,Hr=1,jr=2,qi=3,Vr=4,Wr=5,Xr=6,qr=7,Yl=0,Ah=1,wh=2,yn=0,Kl=1,Zl=2,Jl=3,La=4,Ql=5,ec=6,tc=7,nc=300,Bn=301,Zn=302,Us=303,Fs=304,$r=1e3,Sn=1001,Yr=1002,_t=1003,or=1004,wo=1005,Ut=1006,Rh=1007,Si=1008,Ht=1009,ic=1010,sc=1011,$i=1012,Pa=1013,hn=1014,Qt=1015,fn=1016,Da=1017,Ia=1018,Ei=1020,rc=35902,ac=35899,oc=1021,lc=1022,dn=1023,wn=1026,vn=1027,cc=1028,Ua=1029,Jn=1030,Fa=1031,Oa=1033,Os=33776,Bs=33777,zs=33778,Gs=33779,Kr=35840,Zr=35841,Jr=35842,Qr=35843,ea=36196,ta=37492,na=37496,ia=37488,sa=37489,js=37490,ra=37491,aa=37808,oa=37809,la=37810,ca=37811,da=37812,ua=37813,ha=37814,fa=37815,pa=37816,ma=37817,xa=37818,ga=37819,_a=37820,va=37821,ba=36492,Ma=36494,Sa=36495,Ea=36283,ya=36284,Vs=36285,Ta=36286,Nh=3200,Aa=0,Ch=1,In="",Gt="srgb",Ws="srgb-linear",Xs="linear",lt="srgb",lr=7680,Lh=519,Ph=512,Dh=513,Ih=514,dc=515,Uh=516,Fh=517,uc=518,hc=519,Oh=35044,Ro="300 es",en=2e3,Yi=2001;function Bh(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Ki(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function zh(){const i=Ki("canvas");return i.style.display="block",i}const No={};function Co(...i){const e="THREE."+i.shift();console.log(e,...i)}function fc(i){const e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Oe(...i){i=fc(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function at(...i){i=fc(i);const e="THREE."+i.shift();{const t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function En(...i){const e=i.join(" ");e in No||(No[e]=!0,Oe(...i))}function Gh(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const kh={[kr]:kr,[jr]:Xr,[Vr]:Vr,[qi]:Wr,[Hr]:Hr,[Xr]:jr,[qr]:qr,[Wr]:qi};class ei{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}}const Lt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Lo=1234567;const Vi=Math.PI/180,yi=180/Math.PI;function wi(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Lt[i&255]+Lt[i>>8&255]+Lt[i>>16&255]+Lt[i>>24&255]+"-"+Lt[e&255]+Lt[e>>8&255]+"-"+Lt[e>>16&15|64]+Lt[e>>24&255]+"-"+Lt[t&63|128]+Lt[t>>8&255]+"-"+Lt[t>>16&255]+Lt[t>>24&255]+Lt[n&255]+Lt[n>>8&255]+Lt[n>>16&255]+Lt[n>>24&255]).toLowerCase()}function Ke(i,e,t){return Math.max(e,Math.min(t,i))}function Ba(i,e){return(i%e+e)%e}function Hh(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function jh(i,e,t){return i!==e?(t-i)/(e-i):0}function Wi(i,e,t){return(1-t)*i+t*e}function Vh(i,e,t,n){return Wi(i,e,1-Math.exp(-t*n))}function Wh(i,e=1){return e-Math.abs(Ba(i,e*2)-e)}function Xh(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function qh(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function $h(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Yh(i,e){return i+Math.random()*(e-i)}function Kh(i){return i*(.5-Math.random())}function Zh(i){i!==void 0&&(Lo=i);let e=Lo+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Jh(i){return i*Vi}function Qh(i){return i*yi}function ef(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function tf(i){return Math.pow(2,Math.ceil(Math.log2(i)))}function qs(i){return Math.pow(2,Math.floor(Math.log2(i)))}function nf(i,e,t,n,s){const r=Math.cos,o=Math.sin,l=r(t/2),c=o(t/2),d=r((e+n)/2),h=o((e+n)/2),m=r((e-n)/2),u=o((e-n)/2),p=r((n-e)/2),_=o((n-e)/2);switch(s){case"XYX":i.set(l*h,c*m,c*u,l*d);break;case"YZY":i.set(c*u,l*h,c*m,l*d);break;case"ZXZ":i.set(c*m,c*u,l*h,l*d);break;case"XZX":i.set(l*h,c*_,c*p,l*d);break;case"YXY":i.set(c*p,l*h,c*_,l*d);break;case"ZYZ":i.set(c*_,c*p,l*h,l*d);break;default:Oe("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function za(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function pc(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=za(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function mc(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;const t=za(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}const jt={DEG2RAD:Vi,RAD2DEG:yi,generateUUID:wi,clamp:Ke,euclideanModulo:Ba,mapLinear:Hh,inverseLerp:jh,lerp:Wi,damp:Vh,pingpong:Wh,smoothstep:Xh,smootherstep:qh,randInt:$h,randFloat:Yh,randFloatSpread:Kh,seededRandom:Zh,degToRad:Jh,radToDeg:Qh,isPowerOfTwo:ef,ceilPowerOfTwo:tf,floorPowerOfTwo:qs,setQuaternionFromProperEuler:nf,normalize:mc,denormalize:pc},$a=class $a{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};$a.prototype.isVector2=!0;let $e=$a;class Ri{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,l){let c=n[s+0],d=n[s+1],h=n[s+2],m=n[s+3],u=r[o+0],p=r[o+1],_=r[o+2],S=r[o+3];if(m!==S||c!==u||d!==p||h!==_){let g=c*u+d*p+h*_+m*S;g<0&&(u=-u,p=-p,_=-_,S=-S,g=-g);let x=1-l;if(g<.9995){const w=Math.acos(g),L=Math.sin(w);x=Math.sin(x*w)/L,l=Math.sin(l*w)/L,c=c*x+u*l,d=d*x+p*l,h=h*x+_*l,m=m*x+S*l}else{c=c*x+u*l,d=d*x+p*l,h=h*x+_*l,m=m*x+S*l;const w=1/Math.sqrt(c*c+d*d+h*h+m*m);c*=w,d*=w,h*=w,m*=w}}e[t]=c,e[t+1]=d,e[t+2]=h,e[t+3]=m}static multiplyQuaternionsFlat(e,t,n,s,r,o){const l=n[s],c=n[s+1],d=n[s+2],h=n[s+3],m=r[o],u=r[o+1],p=r[o+2],_=r[o+3];return e[t]=l*_+h*m+c*p-d*u,e[t+1]=c*_+h*u+d*m-l*p,e[t+2]=d*_+h*p+l*u-c*m,e[t+3]=h*_-l*m-c*u-d*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,o=e._order,l=Math.cos,c=Math.sin,d=l(n/2),h=l(s/2),m=l(r/2),u=c(n/2),p=c(s/2),_=c(r/2);switch(o){case"XYZ":this._x=u*h*m+d*p*_,this._y=d*p*m-u*h*_,this._z=d*h*_+u*p*m,this._w=d*h*m-u*p*_;break;case"YXZ":this._x=u*h*m+d*p*_,this._y=d*p*m-u*h*_,this._z=d*h*_-u*p*m,this._w=d*h*m+u*p*_;break;case"ZXY":this._x=u*h*m-d*p*_,this._y=d*p*m+u*h*_,this._z=d*h*_+u*p*m,this._w=d*h*m-u*p*_;break;case"ZYX":this._x=u*h*m-d*p*_,this._y=d*p*m+u*h*_,this._z=d*h*_-u*p*m,this._w=d*h*m+u*p*_;break;case"YZX":this._x=u*h*m+d*p*_,this._y=d*p*m+u*h*_,this._z=d*h*_-u*p*m,this._w=d*h*m-u*p*_;break;case"XZY":this._x=u*h*m-d*p*_,this._y=d*p*m-u*h*_,this._z=d*h*_+u*p*m,this._w=d*h*m+u*p*_;break;default:Oe("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],l=t[5],c=t[9],d=t[2],h=t[6],m=t[10],u=n+l+m;if(u>0){const p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-c)*p,this._y=(r-d)*p,this._z=(o-s)*p}else if(n>l&&n>m){const p=2*Math.sqrt(1+n-l-m);this._w=(h-c)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+d)/p}else if(l>m){const p=2*Math.sqrt(1+l-n-m);this._w=(r-d)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(c+h)/p}else{const p=2*Math.sqrt(1+m-n-l);this._w=(o-s)/p,this._x=(r+d)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ke(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,o=e._w,l=t._x,c=t._y,d=t._z,h=t._w;return this._x=n*h+o*l+s*d-r*c,this._y=s*h+o*c+r*l-n*d,this._z=r*h+o*d+n*c-s*l,this._w=o*h-n*l-s*c-r*d,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,l=this.dot(e);l<0&&(n=-n,s=-s,r=-r,o=-o,l=-l);let c=1-t;if(l<.9995){const d=Math.acos(l),h=Math.sin(d);c=Math.sin(c*d)/h,t=Math.sin(t*d)/h,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Ya=class Ya{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Po.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Po.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,l=e.z,c=e.w,d=2*(o*s-l*n),h=2*(l*t-r*s),m=2*(r*n-o*t);return this.x=t+c*d+o*m-l*h,this.y=n+c*h+l*d-r*m,this.z=s+c*m+r*h-o*d,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,o=t.x,l=t.y,c=t.z;return this.x=s*c-r*l,this.y=r*o-n*c,this.z=n*l-s*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return cr.copy(this).projectOnVector(e),this.sub(cr)}reflect(e){return this.sub(cr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ke(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Ya.prototype.isVector3=!0;let X=Ya;const cr=new X,Po=new Ri,Ka=class Ka{constructor(e,t,n,s,r,o,l,c,d){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,l,c,d)}set(e,t,n,s,r,o,l,c,d){const h=this.elements;return h[0]=e,h[1]=s,h[2]=l,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=d,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],l=n[3],c=n[6],d=n[1],h=n[4],m=n[7],u=n[2],p=n[5],_=n[8],S=s[0],g=s[3],x=s[6],w=s[1],L=s[4],M=s[7],R=s[2],y=s[5],f=s[8];return r[0]=o*S+l*w+c*R,r[3]=o*g+l*L+c*y,r[6]=o*x+l*M+c*f,r[1]=d*S+h*w+m*R,r[4]=d*g+h*L+m*y,r[7]=d*x+h*M+m*f,r[2]=u*S+p*w+_*R,r[5]=u*g+p*L+_*y,r[8]=u*x+p*M+_*f,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],l=e[5],c=e[6],d=e[7],h=e[8];return t*o*h-t*l*d-n*r*h+n*l*c+s*r*d-s*o*c}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],l=e[5],c=e[6],d=e[7],h=e[8],m=h*o-l*d,u=l*c-h*r,p=d*r-o*c,_=t*m+n*u+s*p;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const S=1/_;return e[0]=m*S,e[1]=(s*d-h*n)*S,e[2]=(l*n-s*o)*S,e[3]=u*S,e[4]=(h*t-s*c)*S,e[5]=(s*r-l*t)*S,e[6]=p*S,e[7]=(n*c-d*t)*S,e[8]=(o*t-n*r)*S,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,l){const c=Math.cos(r),d=Math.sin(r);return this.set(n*c,n*d,-n*(c*o+d*l)+o+e,-s*d,s*c,-s*(-d*o+c*l)+l+t,0,0,1),this}scale(e,t){return En("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(dr.makeScale(e,t)),this}rotate(e){return En("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(dr.makeRotation(-e)),this}translate(e,t){return En("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(dr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Ka.prototype.isMatrix3=!0;let ze=Ka;const dr=new ze,Do=new ze().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Io=new ze().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function sf(){const i={enabled:!0,workingColorSpace:Ws,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===lt&&(s.r=Tn(s.r),s.g=Tn(s.g),s.b=Tn(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===lt&&(s.r=bi(s.r),s.g=bi(s.g),s.b=bi(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===In?Xs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ws]:{primaries:e,whitePoint:n,transfer:Xs,toXYZ:Do,fromXYZ:Io,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Gt},outputColorSpaceConfig:{drawingBufferColorSpace:Gt}},[Gt]:{primaries:e,whitePoint:n,transfer:lt,toXYZ:Do,fromXYZ:Io,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Gt}}}),i}const nt=sf();function Tn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function bi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let ni;class rf{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ni===void 0&&(ni=Ki("canvas")),ni.width=e.width,ni.height=e.height;const s=ni.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=ni}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Ki("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Tn(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Tn(t[n]/255)*255):t[n]=Tn(t[n]);return{data:t,width:e.width,height:e.height}}else return Oe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let af=0;class Ga{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:af++}),this.uuid=wi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,l=s.length;o<l;o++)s[o].isDataTexture?r.push(ur(s[o].image)):r.push(ur(s[o]))}else r=ur(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function ur(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?rf.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Oe("Texture: Unable to serialize Texture."),{})}let of=0;const hr=new X;class Rt extends ei{constructor(e=Rt.DEFAULT_IMAGE,t=Rt.DEFAULT_MAPPING,n=Sn,s=Sn,r=Ut,o=Si,l=dn,c=Ht,d=Rt.DEFAULT_ANISOTROPY,h=In){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:of++}),this.uuid=wi(),this.name="",this.source=new Ga(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=d,this.format=l,this.internalFormat=null,this.type=c,this.offset=new $e(0,0),this.repeat=new $e(1,1),this.center=new $e(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ze,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(hr).x}get height(){return this.source.getSize(hr).y}get depth(){return this.source.getSize(hr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){Oe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Oe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==nc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case $r:e.x=e.x-Math.floor(e.x);break;case Sn:e.x=e.x<0?0:1;break;case Yr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case $r:e.y=e.y-Math.floor(e.y);break;case Sn:e.y=e.y<0?0:1;break;case Yr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Rt.DEFAULT_IMAGE=null;Rt.DEFAULT_MAPPING=nc;Rt.DEFAULT_ANISOTROPY=1;const Za=class Za{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=Ke(e.w,-1,1);this.w=2*Math.acos(t);const n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const c=e.elements,d=c[0],h=c[4],m=c[8],u=c[1],p=c[5],_=c[9],S=c[2],g=c[6],x=c[10];if(Math.abs(h-u)<.01&&Math.abs(m-S)<.01&&Math.abs(_-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(m+S)<.1&&Math.abs(_+g)<.1&&Math.abs(d+p+x-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const L=(d+1)/2,M=(p+1)/2,R=(x+1)/2,y=(h+u)/4,f=(m+S)/4,E=(_+g)/4;return L>M&&L>R?L<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(L),s=y/n,r=f/n):M>R?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=y/s,r=E/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=f/r,s=E/r),this.set(n,s,r,t),this}let w=Math.sqrt((g-_)*(g-_)+(m-S)*(m-S)+(u-h)*(u-h));return Math.abs(w)<.001&&(w=1),this.x=(g-_)/w,this.y=(m-S)/w,this.z=(u-h)/w,this.w=Math.acos((d+p+x-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ke(this.x,e.x,t.x),this.y=Ke(this.y,e.y,t.y),this.z=Ke(this.z,e.z,t.z),this.w=Ke(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ke(this.x,e,t),this.y=Ke(this.y,e,t),this.z=Ke(this.z,e,t),this.w=Ke(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ke(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Za.prototype.isVector4=!0;let pt=Za;class lf extends ei{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ut,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new pt(0,0,e,t),this.scissorTest=!1,this.viewport=new pt(0,0,e,t),this.textures=[];const s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Rt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:Ut,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){const l=this.textures[r],c=l.images?l.images[0]:l.image;c.width=e,c.height=t,c.depth=n,l.isData3DTexture!==!0&&(l.isArrayTexture=c.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ga(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class un extends lf{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class xc extends Rt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=_t,this.minFilter=_t,this.wrapR=Sn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class cf extends Rt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=_t,this.minFilter=_t,this.wrapR=Sn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Zs=class Zs{constructor(e,t,n,s,r,o,l,c,d,h,m,u,p,_,S,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,l,c,d,h,m,u,p,_,S,g)}set(e,t,n,s,r,o,l,c,d,h,m,u,p,_,S,g){const x=this.elements;return x[0]=e,x[4]=t,x[8]=n,x[12]=s,x[1]=r,x[5]=o,x[9]=l,x[13]=c,x[2]=d,x[6]=h,x[10]=m,x[14]=u,x[3]=p,x[7]=_,x[11]=S,x[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Zs().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,s=1/ii.setFromMatrixColumn(e,0).length(),r=1/ii.setFromMatrixColumn(e,1).length(),o=1/ii.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),l=Math.sin(n),c=Math.cos(s),d=Math.sin(s),h=Math.cos(r),m=Math.sin(r);if(e.order==="XYZ"){const u=o*h,p=o*m,_=l*h,S=l*m;t[0]=c*h,t[4]=-c*m,t[8]=d,t[1]=p+_*d,t[5]=u-S*d,t[9]=-l*c,t[2]=S-u*d,t[6]=_+p*d,t[10]=o*c}else if(e.order==="YXZ"){const u=c*h,p=c*m,_=d*h,S=d*m;t[0]=u+S*l,t[4]=_*l-p,t[8]=o*d,t[1]=o*m,t[5]=o*h,t[9]=-l,t[2]=p*l-_,t[6]=S+u*l,t[10]=o*c}else if(e.order==="ZXY"){const u=c*h,p=c*m,_=d*h,S=d*m;t[0]=u-S*l,t[4]=-o*m,t[8]=_+p*l,t[1]=p+_*l,t[5]=o*h,t[9]=S-u*l,t[2]=-o*d,t[6]=l,t[10]=o*c}else if(e.order==="ZYX"){const u=o*h,p=o*m,_=l*h,S=l*m;t[0]=c*h,t[4]=_*d-p,t[8]=u*d+S,t[1]=c*m,t[5]=S*d+u,t[9]=p*d-_,t[2]=-d,t[6]=l*c,t[10]=o*c}else if(e.order==="YZX"){const u=o*c,p=o*d,_=l*c,S=l*d;t[0]=c*h,t[4]=S-u*m,t[8]=_*m+p,t[1]=m,t[5]=o*h,t[9]=-l*h,t[2]=-d*h,t[6]=p*m+_,t[10]=u-S*m}else if(e.order==="XZY"){const u=o*c,p=o*d,_=l*c,S=l*d;t[0]=c*h,t[4]=-m,t[8]=d*h,t[1]=u*m+S,t[5]=o*h,t[9]=p*m-_,t[2]=_*m-p,t[6]=l*h,t[10]=S*m+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(df,e,uf)}lookAt(e,t,n){const s=this.elements;return Bt.subVectors(e,t),Bt.lengthSq()===0&&(Bt.z=1),Bt.normalize(),Nn.crossVectors(n,Bt),Nn.lengthSq()===0&&(Math.abs(n.z)===1?Bt.x+=1e-4:Bt.z+=1e-4,Bt.normalize(),Nn.crossVectors(n,Bt)),Nn.normalize(),ss.crossVectors(Bt,Nn),s[0]=Nn.x,s[4]=ss.x,s[8]=Bt.x,s[1]=Nn.y,s[5]=ss.y,s[9]=Bt.y,s[2]=Nn.z,s[6]=ss.z,s[10]=Bt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,o=n[0],l=n[4],c=n[8],d=n[12],h=n[1],m=n[5],u=n[9],p=n[13],_=n[2],S=n[6],g=n[10],x=n[14],w=n[3],L=n[7],M=n[11],R=n[15],y=s[0],f=s[4],E=s[8],O=s[12],T=s[1],P=s[5],B=s[9],N=s[13],D=s[2],k=s[6],$=s[10],W=s[14],ee=s[3],z=s[7],Z=s[11],ce=s[15];return r[0]=o*y+l*T+c*D+d*ee,r[4]=o*f+l*P+c*k+d*z,r[8]=o*E+l*B+c*$+d*Z,r[12]=o*O+l*N+c*W+d*ce,r[1]=h*y+m*T+u*D+p*ee,r[5]=h*f+m*P+u*k+p*z,r[9]=h*E+m*B+u*$+p*Z,r[13]=h*O+m*N+u*W+p*ce,r[2]=_*y+S*T+g*D+x*ee,r[6]=_*f+S*P+g*k+x*z,r[10]=_*E+S*B+g*$+x*Z,r[14]=_*O+S*N+g*W+x*ce,r[3]=w*y+L*T+M*D+R*ee,r[7]=w*f+L*P+M*k+R*z,r[11]=w*E+L*B+M*$+R*Z,r[15]=w*O+L*N+M*W+R*ce,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],l=e[5],c=e[9],d=e[13],h=e[2],m=e[6],u=e[10],p=e[14],_=e[3],S=e[7],g=e[11],x=e[15],w=c*p-d*u,L=l*p-d*m,M=l*u-c*m,R=o*p-d*h,y=o*u-c*h,f=o*m-l*h;return t*(S*w-g*L+x*M)-n*(_*w-g*R+x*y)+s*(_*L-S*R+x*f)-r*(_*M-S*y+g*f)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],l=e[9],c=e[2],d=e[6],h=e[10];return t*(o*h-l*d)-n*(r*h-l*c)+s*(r*d-o*c)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],l=e[5],c=e[6],d=e[7],h=e[8],m=e[9],u=e[10],p=e[11],_=e[12],S=e[13],g=e[14],x=e[15],w=t*l-n*o,L=t*c-s*o,M=t*d-r*o,R=n*c-s*l,y=n*d-r*l,f=s*d-r*c,E=h*S-m*_,O=h*g-u*_,T=h*x-p*_,P=m*g-u*S,B=m*x-p*S,N=u*x-p*g,D=w*N-L*B+M*P+R*T-y*O+f*E;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const k=1/D;return e[0]=(l*N-c*B+d*P)*k,e[1]=(s*B-n*N-r*P)*k,e[2]=(S*f-g*y+x*R)*k,e[3]=(u*y-m*f-p*R)*k,e[4]=(c*T-o*N-d*O)*k,e[5]=(t*N-s*T+r*O)*k,e[6]=(g*M-_*f-x*L)*k,e[7]=(h*f-u*M+p*L)*k,e[8]=(o*B-l*T+d*E)*k,e[9]=(n*T-t*B-r*E)*k,e[10]=(_*y-S*M+x*w)*k,e[11]=(m*M-h*y-p*w)*k,e[12]=(l*O-o*P-c*E)*k,e[13]=(t*P-n*O+s*E)*k,e[14]=(S*L-_*R-g*w)*k,e[15]=(h*R-m*L+u*w)*k,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,l=e.y,c=e.z,d=r*o,h=r*l;return this.set(d*o+n,d*l-s*c,d*c+s*l,0,d*l+s*c,h*l+n,h*c-s*o,0,d*c-s*l,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,o=t._y,l=t._z,c=t._w,d=r+r,h=o+o,m=l+l,u=r*d,p=r*h,_=r*m,S=o*h,g=o*m,x=l*m,w=c*d,L=c*h,M=c*m,R=n.x,y=n.y,f=n.z;return s[0]=(1-(S+x))*R,s[1]=(p+M)*R,s[2]=(_-L)*R,s[3]=0,s[4]=(p-M)*y,s[5]=(1-(u+x))*y,s[6]=(g+w)*y,s[7]=0,s[8]=(_+L)*f,s[9]=(g-w)*f,s[10]=(1-(u+S))*f,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=ii.set(s[0],s[1],s[2]).length();const l=ii.set(s[4],s[5],s[6]).length(),c=ii.set(s[8],s[9],s[10]).length();r<0&&(o=-o),$t.copy(this);const d=1/o,h=1/l,m=1/c;return $t.elements[0]*=d,$t.elements[1]*=d,$t.elements[2]*=d,$t.elements[4]*=h,$t.elements[5]*=h,$t.elements[6]*=h,$t.elements[8]*=m,$t.elements[9]*=m,$t.elements[10]*=m,t.setFromRotationMatrix($t),n.x=o,n.y=l,n.z=c,this}makePerspective(e,t,n,s,r,o,l=en,c=!1){const d=this.elements,h=2*r/(t-e),m=2*r/(n-s),u=(t+e)/(t-e),p=(n+s)/(n-s);let _,S;if(c)_=r/(o-r),S=o*r/(o-r);else if(l===en)_=-(o+r)/(o-r),S=-2*o*r/(o-r);else if(l===Yi)_=-o/(o-r),S=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return d[0]=h,d[4]=0,d[8]=u,d[12]=0,d[1]=0,d[5]=m,d[9]=p,d[13]=0,d[2]=0,d[6]=0,d[10]=_,d[14]=S,d[3]=0,d[7]=0,d[11]=-1,d[15]=0,this}makeOrthographic(e,t,n,s,r,o,l=en,c=!1){const d=this.elements,h=2/(t-e),m=2/(n-s),u=-(t+e)/(t-e),p=-(n+s)/(n-s);let _,S;if(c)_=1/(o-r),S=o/(o-r);else if(l===en)_=-2/(o-r),S=-(o+r)/(o-r);else if(l===Yi)_=-1/(o-r),S=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return d[0]=h,d[4]=0,d[8]=0,d[12]=u,d[1]=0,d[5]=m,d[9]=0,d[13]=p,d[2]=0,d[6]=0,d[10]=_,d[14]=S,d[3]=0,d[7]=0,d[11]=0,d[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Zs.prototype.isMatrix4=!0;let xt=Zs;const ii=new X,$t=new xt,df=new X(0,0,0),uf=new X(1,1,1),Nn=new X,ss=new X,Bt=new X,Uo=new xt,Fo=new Ri;class zn{constructor(e=0,t=0,n=0,s=zn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],o=s[4],l=s[8],c=s[1],d=s[5],h=s[9],m=s[2],u=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(Ke(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,d),this._z=0);break;case"YXZ":this._x=Math.asin(-Ke(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(l,p),this._z=Math.atan2(c,d)):(this._y=Math.atan2(-m,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ke(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-m,p),this._z=Math.atan2(-o,d)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ke(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,d));break;case"YZX":this._z=Math.asin(Ke(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,d),this._y=Math.atan2(-m,r)):(this._x=0,this._y=Math.atan2(l,p));break;case"XZY":this._z=Math.asin(-Ke(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,d),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:Oe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Uo.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Uo,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Fo.setFromEuler(this),this.setFromQuaternion(Fo,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}zn.DEFAULT_ORDER="XYZ";class gc{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let hf=0;const Oo=new X,si=new Ri,pn=new xt,rs=new X,Ui=new X,ff=new X,pf=new Ri,Bo=new X(1,0,0),zo=new X(0,1,0),Go=new X(0,0,1),ko={type:"added"},mf={type:"removed"},ri={type:"childadded",child:null},fr={type:"childremoved",child:null};let pr=!0,mr=!0;class Ot extends ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:hf++}),this.uuid=wi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ot.DEFAULT_UP.clone();const e=new X,t=new zn,n=new Ri,s=new X(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new xt},normalMatrix:{value:new ze}}),this.matrix=new xt,this.matrixWorld=new xt,this.matrixAutoUpdate=pr,this.matrixWorldAutoUpdate=mr,this.matrixWorldNeedsUpdate=!1,this.layers=new gc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return si.setFromAxisAngle(e,t),this.quaternion.multiply(si),this}rotateOnWorldAxis(e,t){return si.setFromAxisAngle(e,t),this.quaternion.premultiply(si),this}rotateX(e){return this.rotateOnAxis(Bo,e)}rotateY(e){return this.rotateOnAxis(zo,e)}rotateZ(e){return this.rotateOnAxis(Go,e)}translateOnAxis(e,t){return Oo.copy(e).applyQuaternion(this.quaternion),this.position.add(Oo.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Bo,e)}translateY(e){return this.translateOnAxis(zo,e)}translateZ(e){return this.translateOnAxis(Go,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(pn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?rs.copy(e):rs.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Ui.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?pn.lookAt(Ui,rs,this.up):pn.lookAt(rs,Ui,this.up),this.quaternion.setFromRotationMatrix(pn),s&&(pn.extractRotation(s.matrixWorld),si.setFromRotationMatrix(pn),this.quaternion.premultiply(si.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(at("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ko),ri.child=e,this.dispatchEvent(ri),ri.child=null):at("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(mf),fr.child=e,this.dispatchEvent(fr),fr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),pn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),pn.multiply(e.parent.matrixWorld)),e.applyMatrix4(pn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ko),ri.child=e,this.dispatchEvent(ri),ri.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ui,e,ff),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ui,pf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const r=this.children;for(let o=0,l=r.length;o<l;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(l=>({...l})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(l,c){return l[c.uuid]===void 0&&(l[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){const c=l.shapes;if(Array.isArray(c))for(let d=0,h=c.length;d<h;d++){const m=c[d];r(e.shapes,m)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const l=[];for(let c=0,d=this.material.length;c<d;c++)l.push(r(e.materials,this.material[c]));s.material=l}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let l=0;l<this.children.length;l++)s.children.push(this.children[l].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let l=0;l<this.animations.length;l++){const c=this.animations[l];s.animations.push(r(e.animations,c))}}if(t){const l=o(e.geometries),c=o(e.materials),d=o(e.textures),h=o(e.images),m=o(e.shapes),u=o(e.skeletons),p=o(e.animations),_=o(e.nodes);l.length>0&&(n.geometries=l),c.length>0&&(n.materials=c),d.length>0&&(n.textures=d),h.length>0&&(n.images=h),m.length>0&&(n.shapes=m),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),_.length>0&&(n.nodes=_)}return n.object=s,n;function o(l){const c=[];for(const d in l){const h=l[d];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return En('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),pr}static set DEFAULT_MATRIX_AUTO_UPDATE(e){En('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),pr=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return En('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),mr}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){En('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),mr=e}}Ot.DEFAULT_UP=new X(0,1,0);class Jt extends Ot{constructor(){super(),this.isGroup=!0,this.type="Group"}}const xf={type:"move"};class xr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Jt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Jt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Jt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null;const l=this._targetRay,c=this._grip,d=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(d&&e.hand){o=!0;for(const S of e.hand.values()){const g=t.getJointPose(S,n),x=this._getHandJoint(d,S);g!==null&&(x.matrix.fromArray(g.transform.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale),x.matrixWorldNeedsUpdate=!0,x.jointRadius=g.radius),x.visible=g!==null}const h=d.joints["index-finger-tip"],m=d.joints["thumb-tip"],u=h.position.distanceTo(m.position),p=.02,_=.005;d.inputState.pinching&&u>p+_?(d.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!d.inputState.pinching&&u<=p-_&&(d.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));l!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(xf)))}return l!==null&&(l.visible=s!==null),c!==null&&(c.visible=r!==null),d!==null&&(d.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Jt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const _c={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Yt={h:0,s:0,l:0},jn={h:0,s:0,l:0};function gr(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ze{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Gt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,nt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=nt.workingColorSpace){return this.r=e,this.g=t,this.b=n,nt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=nt.workingColorSpace){if(e=Ba(e,1),t=Ke(t,0,1),n=Ke(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=gr(o,r,e+1/3),this.g=gr(o,r,e),this.b=gr(o,r,e-1/3)}return nt.colorSpaceToWorking(this,s),this}setStyle(e,t=Gt){function n(r){r!==void 0&&parseFloat(r)<1&&Oe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const o=s[1],l=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Oe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Oe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Gt){const n=_c[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Oe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Tn(e.r),this.g=Tn(e.g),this.b=Tn(e.b),this}copyLinearToSRGB(e){return this.r=bi(e.r),this.g=bi(e.g),this.b=bi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Gt){return nt.workingToColorSpace(Pt.copy(this),e),Math.round(Ke(Pt.r*255,0,255))*65536+Math.round(Ke(Pt.g*255,0,255))*256+Math.round(Ke(Pt.b*255,0,255))}getHexString(e=Gt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=nt.workingColorSpace){nt.workingToColorSpace(Pt.copy(this),t);const n=Pt.r,s=Pt.g,r=Pt.b,o=Math.max(n,s,r),l=Math.min(n,s,r);let c,d;const h=(l+o)/2;if(l===o)c=0,d=0;else{const m=o-l;switch(d=h<=.5?m/(o+l):m/(2-o-l),o){case n:c=(s-r)/m+(s<r?6:0);break;case s:c=(r-n)/m+2;break;case r:c=(n-s)/m+4;break}c/=6}return e.h=c,e.s=d,e.l=h,e}getRGB(e,t=nt.workingColorSpace){return nt.workingToColorSpace(Pt.copy(this),t),e.r=Pt.r,e.g=Pt.g,e.b=Pt.b,e}getStyle(e=Gt){nt.workingToColorSpace(Pt.copy(this),e);const t=Pt.r,n=Pt.g,s=Pt.b;return e!==Gt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Yt),this.setHSL(Yt.h+e,Yt.s+t,Yt.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Yt),e.getHSL(jn),Yt.s===0&&(Yt.h=jn.h),jn.s===0&&(jn.h=Yt.h);const n=Wi(Yt.h,jn.h,t),s=Wi(Yt.s,jn.s,t),r=Wi(Yt.l,jn.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Pt=new Ze;Ze.NAMES=_c;class ka{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ze(e),this.density=t}clone(){return new ka(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class gf extends Ot{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new zn,this.environmentIntensity=1,this.environmentRotation=new zn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Kt=new X,mn=new X,_r=new X,xn=new X,ai=new X,oi=new X,Ho=new X,vr=new X,br=new X,Mr=new X,Sr=new pt,Er=new pt,yr=new pt;class Un{constructor(e=new X,t=new X,n=new X){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Kt.subVectors(e,t),s.cross(Kt);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Kt.subVectors(s,t),mn.subVectors(n,t),_r.subVectors(e,t);const o=Kt.dot(Kt),l=Kt.dot(mn),c=Kt.dot(_r),d=mn.dot(mn),h=mn.dot(_r),m=o*d-l*l;if(m===0)return r.set(0,0,0),null;const u=1/m,p=(d*c-l*h)*u,_=(o*h-l*c)*u;return r.set(1-p-_,_,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,xn)===null?!1:xn.x>=0&&xn.y>=0&&xn.x+xn.y<=1}static getInterpolation(e,t,n,s,r,o,l,c){return this.getBarycoord(e,t,n,s,xn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,xn.x),c.addScaledVector(o,xn.y),c.addScaledVector(l,xn.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return Sr.setScalar(0),Er.setScalar(0),yr.setScalar(0),Sr.fromBufferAttribute(e,t),Er.fromBufferAttribute(e,n),yr.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Sr,r.x),o.addScaledVector(Er,r.y),o.addScaledVector(yr,r.z),o}static isFrontFacing(e,t,n,s){return Kt.subVectors(n,t),mn.subVectors(e,t),Kt.cross(mn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Kt.subVectors(this.c,this.b),mn.subVectors(this.a,this.b),Kt.cross(mn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Un.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Un.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return Un.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return Un.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Un.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let o,l;ai.subVectors(s,n),oi.subVectors(r,n),vr.subVectors(e,n);const c=ai.dot(vr),d=oi.dot(vr);if(c<=0&&d<=0)return t.copy(n);br.subVectors(e,s);const h=ai.dot(br),m=oi.dot(br);if(h>=0&&m<=h)return t.copy(s);const u=c*m-h*d;if(u<=0&&c>=0&&h<=0&&c-h>0)return o=c/(c-h),t.copy(n).addScaledVector(ai,o);Mr.subVectors(e,r);const p=ai.dot(Mr),_=oi.dot(Mr);if(_>=0&&p<=_)return t.copy(r);const S=p*d-c*_;if(S<=0&&d>=0&&_<=0)return l=d/(d-_),t.copy(n).addScaledVector(oi,l);const g=h*_-p*m;if(g<=0&&m-h>=0&&p-_>=0)return Ho.subVectors(r,s),l=(m-h)/(m-h+(p-_)),t.copy(s).addScaledVector(Ho,l);const x=1/(g+S+u);return o=S*x,l=u*x,t.copy(n).addScaledVector(ai,o).addScaledVector(oi,l)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Ji{constructor(e=new X(1/0,1/0,1/0),t=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Zt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Zt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Zt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,l=r.count;o<l;o++)e.isMesh===!0?e.getVertexPosition(o,Zt):Zt.fromBufferAttribute(r,o),Zt.applyMatrix4(e.matrixWorld),this.expandByPoint(Zt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),as.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),as.copy(n.boundingBox)),as.applyMatrix4(e.matrixWorld),this.union(as)}const s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Zt),Zt.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Fi),os.subVectors(this.max,Fi),li.subVectors(e.a,Fi),ci.subVectors(e.b,Fi),di.subVectors(e.c,Fi),!Tr(_f,li,ci,di,os)))return!1;Cn.subVectors(ci,li),Ln.subVectors(di,ci),Vn.subVectors(li,di);let t=[0,-Cn.z,Cn.y,0,-Ln.z,Ln.y,0,-Vn.z,Vn.y,Cn.z,0,-Cn.x,Ln.z,0,-Ln.x,Vn.z,0,-Vn.x,-Cn.y,Cn.x,0,-Ln.y,Ln.x,0,-Vn.y,Vn.x,0];return Tr(t,li,ci,di,os)?(ls.crossVectors(Cn,Ln),t=[ls.x,ls.y,ls.z],Tr(t,li,ci,di,os)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Zt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Zt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(gn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),gn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),gn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),gn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),gn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),gn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),gn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),gn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(gn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const gn=[new X,new X,new X,new X,new X,new X,new X,new X],Zt=new X,as=new Ji,li=new X,ci=new X,di=new X,Cn=new X,Ln=new X,Vn=new X,Fi=new X,os=new X,ls=new X,Wn=new X,_f=[1,0,0,0,1,0,0,0,1];function Tr(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Wn.fromArray(i,r);const l=s.x*Math.abs(Wn.x)+s.y*Math.abs(Wn.y)+s.z*Math.abs(Wn.z),c=e.dot(Wn),d=t.dot(Wn),h=n.dot(Wn);if(Math.max(-Math.max(c,d,h),Math.min(c,d,h))>l)return!1}return!0}const Mt=new X,cs=new $e;let vf=0;class On extends ei{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:vf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Oh,this.updateRanges=[],this.gpuType=Qt,this.version=0,this._normalizationScale=e!==void 0?za(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)cs.fromBufferAttribute(this,t),cs.applyMatrix3(e),this.setXY(t,cs.x,cs.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyMatrix3(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyMatrix4(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.applyNormalMatrix(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Mt.fromBufferAttribute(this,t),Mt.transformDirection(e),this.setXYZ(t,Mt.x,Mt.y,Mt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):pc(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):mc(e,this.array)}}class vc extends On{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class bc extends On{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class wt extends On{constructor(e,t,n){super(new Float32Array(e),t,n)}}const bf=new Ji,Oi=new X,Ar=new X;class Js{constructor(e=new X,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):bf.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Oi.subVectors(e,this.center);const t=Oi.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Oi,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ar.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Oi.copy(e.center).add(Ar)),this.expandByPoint(Oi.copy(e.center).sub(Ar))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Mf=0;const Vt=new xt,wr=new Ot,ui=new X,zt=new Ji,Bi=new Ji,sn=new X,ds=new X,us=new X;class Wt extends ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Mf++}),this.uuid=wi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Bh(e)?bc:vc)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new ze().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Vt.makeRotationFromQuaternion(e),this.applyMatrix4(Vt),this}rotateX(e){return Vt.makeRotationX(e),this.applyMatrix4(Vt),this}rotateY(e){return Vt.makeRotationY(e),this.applyMatrix4(Vt),this}rotateZ(e){return Vt.makeRotationZ(e),this.applyMatrix4(Vt),this}translate(e,t,n){return Vt.makeTranslation(e,t,n),this.applyMatrix4(Vt),this}scale(e,t,n){return Vt.makeScale(e,t,n),this.applyMatrix4(Vt),this}lookAt(e){return wr.lookAt(e),wr.updateMatrix(),this.applyMatrix4(wr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ui).negate(),this.translate(ui.x,ui.y,ui.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new wt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Oe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ji);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){at("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];zt.setFromBufferAttribute(r),this.morphTargetsRelative?(ds.addVectors(this.boundingBox.min,zt.min),us.addVectors(this.boundingBox.max,zt.max),this.boundingBox.expandByPoint(ds),this.boundingBox.expandByPoint(us)):(this.boundingBox.expandByPoint(zt.min),this.boundingBox.expandByPoint(zt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&at('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Js);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){at("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new X,1/0);return}if(e){const n=this.boundingSphere.center;if(zt.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){const l=t[r];Bi.setFromBufferAttribute(l),this.morphTargetsRelative?(ds.addVectors(zt.min,Bi.min),us.addVectors(zt.max,Bi.max),zt.expandByPoint(ds),zt.expandByPoint(us)):(zt.expandByPoint(Bi.min),zt.expandByPoint(Bi.max))}zt.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)sn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(sn));if(t)for(let r=0,o=t.length;r<o;r++){const l=t[r],c=this.morphTargetsRelative;for(let d=0,h=l.count;d<h;d++)sn.fromBufferAttribute(l,d),c&&(ui.fromBufferAttribute(e,d),sn.add(ui)),s=Math.max(s,n.distanceToSquared(sn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&at('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){at("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;let o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new On(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));const l=[],c=[],d=new Uint8Array(n.count);for(let O=0;O<n.count;O++)l[O]=new X,c[O]=new X;const h=new X,m=new X,u=new X,p=new $e,_=new $e,S=new $e,g=new X,x=new X;function w(O,T,P){d[O]=d[T]=d[P]=1,h.fromBufferAttribute(n,O),m.fromBufferAttribute(n,T),u.fromBufferAttribute(n,P),p.fromBufferAttribute(r,O),_.fromBufferAttribute(r,T),S.fromBufferAttribute(r,P),m.sub(h),u.sub(h),_.sub(p),S.sub(p);const B=1/(_.x*S.y-S.x*_.y);isFinite(B)&&(g.copy(m).multiplyScalar(S.y).addScaledVector(u,-_.y).multiplyScalar(B),x.copy(u).multiplyScalar(_.x).addScaledVector(m,-S.x).multiplyScalar(B),l[O].add(g),l[T].add(g),l[P].add(g),c[O].add(x),c[T].add(x),c[P].add(x))}let L=this.groups;L.length===0&&(L=[{start:0,count:e.count}]);for(let O=0,T=L.length;O<T;++O){const P=L[O],B=P.start,N=P.count;for(let D=B,k=Math.min(e.count,B+N);D<k;D+=3)w(e.getX(D+0),e.getX(D+1),e.getX(D+2))}const M=new X,R=new X,y=new X,f=new X;function E(O){y.fromBufferAttribute(s,O),f.copy(y);const T=l[O];M.copy(T),M.sub(y.multiplyScalar(y.dot(T))).normalize(),M.lengthSq()===0&&(Math.abs(f.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(f,M).normalize()),R.crossVectors(f,T);const B=R.dot(c[O])<0?-1:1;o.setXYZW(O,M.x,M.y,M.z,B)}for(let O=0,T=n.count;O<T;++O)d[O]&&E(O);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new On(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);const s=new X,r=new X,o=new X,l=new X,c=new X,d=new X,h=new X,m=new X;if(e)for(let u=0,p=e.count;u<p;u+=3){const _=e.getX(u+0),S=e.getX(u+1),g=e.getX(u+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,S),o.fromBufferAttribute(t,g),h.subVectors(o,r),m.subVectors(s,r),h.cross(m),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,S),d.fromBufferAttribute(n,g),l.add(h),c.add(h),d.add(h),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(S,c.x,c.y,c.z),n.setXYZ(g,d.x,d.y,d.z)}else for(let u=0,p=t.count;u<p;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),h.subVectors(o,r),m.subVectors(s,r),h.cross(m),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)sn.fromBufferAttribute(e,t),sn.normalize(),e.setXYZ(t,sn.x,sn.y,sn.z)}toNonIndexed(){function e(l,c){const d=l.array,h=l.itemSize,m=l.normalized,u=new d.constructor(c.length*h);let p=0,_=0;for(let S=0,g=c.length;S<g;S++){l.isInterleavedBufferAttribute?p=c[S]*l.data.stride+l.offset:p=c[S]*h;for(let x=0;x<h;x++)u[_++]=d[p++]}return new On(u,h,m)}if(this.index===null)return Oe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Wt,n=this.index.array,s=this.attributes;for(const l in s){const c=s[l],d=e(c,n);t.setAttribute(l,d)}const r=this.morphAttributes;for(const l in r){const c=[],d=r[l];for(let h=0,m=d.length;h<m;h++){const u=d[h],p=e(u,n);c.push(p)}t.morphAttributes[l]=c}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let l=0,c=o.length;l<c;l++){const d=o[l];t.addGroup(d.start,d.count,d.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const c=this.parameters;for(const d in c)c[d]!==void 0&&(e[d]=c[d]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const d=n[c];e.data.attributes[c]=d.toJSON(e.data)}const s={};let r=!1;for(const c in this.morphAttributes){const d=this.morphAttributes[c],h=[];for(let m=0,u=d.length;m<u;m++){const p=d[m];h.push(p.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const l=this.boundingSphere;return l!==null&&(e.data.boundingSphere=l.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const d in s){const h=s[d];this.setAttribute(d,h.clone(t))}const r=e.morphAttributes;for(const d in r){const h=[],m=r[d];for(let u=0,p=m.length;u<p;u++)h.push(m[u].clone(t));this.morphAttributes[d]=h}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let d=0,h=o.length;d<h;d++){const m=o[d];this.addGroup(m.start,m.count,m.materialIndex)}const l=e.boundingBox;l!==null&&(this.boundingBox=l.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Rr=new X,Sf=new X,Ef=new ze;class Dn{constructor(e=new X(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=Rr.subVectors(n,t).cross(Sf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const s=e.delta(Rr),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Ef.getNormalMatrix(e),s=this.coplanarPoint(Rr).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let yf=0;class Ni extends ei{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:yf++}),this.uuid=wi(),this.name="",this.type="Material",this.blending=ji,this.side=Kn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ql,this.blendDst=$l,this.blendEquation=mi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=qi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Lh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=lr,this.stencilZFail=lr,this.stencilZPass=lr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){Oe(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Oe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const l in r){const c=r[l];delete c.metadata,o.push(c)}return o}if(t){const r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Dn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new $e().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new $e().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const _n=new X,Nr=new X,hs=new X,fs=new X;class Mc{constructor(e=new X,t=new X(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,_n)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=_n.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(_n.copy(this.origin).addScaledVector(this.direction,t),_n.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Nr.copy(e).add(t).multiplyScalar(.5),hs.copy(t).sub(e).normalize(),fs.copy(this.origin).sub(Nr);const r=e.distanceTo(t)*.5,o=-this.direction.dot(hs),l=fs.dot(this.direction),c=-fs.dot(hs),d=fs.lengthSq(),h=Math.abs(1-o*o);let m,u,p,_;if(h>0)if(m=o*c-l,u=o*l-c,_=r*h,m>=0)if(u>=-_)if(u<=_){const S=1/h;m*=S,u*=S,p=m*(m+o*u+2*l)+u*(o*m+u+2*c)+d}else u=r,m=Math.max(0,-(o*u+l)),p=-m*m+u*(u+2*c)+d;else u=-r,m=Math.max(0,-(o*u+l)),p=-m*m+u*(u+2*c)+d;else u<=-_?(m=Math.max(0,-(-o*r+l)),u=m>0?-r:Math.min(Math.max(-r,-c),r),p=-m*m+u*(u+2*c)+d):u<=_?(m=0,u=Math.min(Math.max(-r,-c),r),p=u*(u+2*c)+d):(m=Math.max(0,-(o*r+l)),u=m>0?r:Math.min(Math.max(-r,-c),r),p=-m*m+u*(u+2*c)+d);else u=o>0?-r:r,m=Math.max(0,-(o*u+l)),p=-m*m+u*(u+2*c)+d;return n&&n.copy(this.origin).addScaledVector(this.direction,m),s&&s.copy(Nr).addScaledVector(hs,u),p}intersectSphere(e,t){if(e.radius<0)return null;_n.subVectors(e.center,this.origin);const n=_n.dot(this.direction),s=_n.dot(_n)-n*n,r=e.radius*e.radius;if(s>r)return null;const o=Math.sqrt(r-s),l=n-o,c=n+o;return c<0?null:l<0?this.at(c,t):this.at(l,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,l,c;const d=1/this.direction.x,h=1/this.direction.y,m=1/this.direction.z,u=this.origin;return d>=0?(n=(e.min.x-u.x)*d,s=(e.max.x-u.x)*d):(n=(e.max.x-u.x)*d,s=(e.min.x-u.x)*d),h>=0?(r=(e.min.y-u.y)*h,o=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,o=(e.min.y-u.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),m>=0?(l=(e.min.z-u.z)*m,c=(e.max.z-u.z)*m):(l=(e.max.z-u.z)*m,c=(e.min.z-u.z)*m),n>c||l>s)||((l>n||n!==n)&&(n=l),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,_n)!==null}intersectTriangle(e,t,n,s,r){const o=this.origin,l=this.direction,c=l.x,d=l.y,h=l.z,m=e.x-o.x,u=e.y-o.y,p=e.z-o.z,_=t.x-o.x,S=t.y-o.y,g=t.z-o.z,x=n.x-o.x,w=n.y-o.y,L=n.z-o.z,M=Math.abs(c),R=Math.abs(d),y=Math.abs(h);let f,E,O,T,P,B,N,D,k,$,W,ee;if(M>=R&&M>=y?(O=c,B=m,k=_,ee=x,c>=0?(f=d,E=h,T=u,P=p,N=S,D=g,$=w,W=L):(f=h,E=d,T=p,P=u,N=g,D=S,$=L,W=w)):R>=y?(O=d,B=u,k=S,ee=w,d>=0?(f=h,E=c,T=p,P=m,N=g,D=_,$=L,W=x):(f=c,E=h,T=m,P=p,N=_,D=g,$=x,W=L)):(O=h,B=p,k=g,ee=L,h>=0?(f=c,E=d,T=m,P=u,N=_,D=S,$=x,W=w):(f=d,E=c,T=u,P=m,N=S,D=_,$=w,W=x)),O===0)return null;const z=f/O,Z=E/O,ce=1/O,ge=T-z*B,Be=P-Z*B,J=N-z*k,ue=D-Z*k,Me=$-z*ee,Te=W-Z*ee,re=Me*ue-Te*J,Le=ge*Te-Be*Me,Je=J*Be-ue*ge;if(s){if(re<0||Le<0||Je<0)return null}else if((re<0||Le<0||Je<0)&&(re>0||Le>0||Je>0))return null;const Ae=re+Le+Je;if(Ae===0)return null;const Xe=ce*(re*B+Le*k+Je*ee);return(Ae>0?Xe<0:Xe>0)?null:this.at(Xe/Ae,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class xi extends Ni{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zn,this.combine=Yl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const jo=new xt,Xn=new Mc,ps=new Js,Vo=new X,ms=new X,xs=new X,gs=new X,Wo=new X,Xo=new X,qo=new X,_s=new $e,vs=new $e,bs=new $e,Cr=new pt,Ms=new pt,$o=new X,Ss=new X;class ut extends Ot{constructor(e=new Wt,t=new xi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){const s=this.geometry,r=s.attributes[e],o=s.morphAttributes[e],l=s.morphTargetsRelative;n.fromBufferAttribute(r,t);const c=this.morphTargetInfluences;if(o&&c){Ms.setScalar(0);for(let d=0,h=o.length;d<h;d++){const m=c[d];m!==0&&(Cr.fromBufferAttribute(o[d],t),l?Ms.addScaledVector(Cr,m):Ms.addScaledVector(Cr.sub(n),m))}n.add(Ms)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ps.copy(n.boundingSphere),ps.applyMatrix4(r),Xn.copy(e.ray).recast(e.near),!(ps.containsPoint(Xn.origin)===!1&&(Xn.intersectSphere(ps,Vo)===null||Xn.origin.distanceToSquared(Vo)>(e.far-e.near)**2))&&(jo.copy(r).invert(),Xn.copy(e.ray).applyMatrix4(jo),!(n.boundingBox!==null&&Xn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Xn)))}_computeIntersections(e,t,n){let s;const r=this.geometry,o=this.material,l=r.index,c=r.attributes.position,d=r.attributes.uv,h=r.attributes.uv1,m=r.attributes.normal,u=r.groups,p=r.drawRange;if(l!==null)if(Array.isArray(o))for(let _=0,S=u.length;_<S;_++){const g=u[_],x=o[g.materialIndex],w=Math.max(g.start,p.start),L=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let M=w,R=L;M<R;M+=3){const y=l.getX(M),f=l.getX(M+1),E=l.getX(M+2);s=Es(this,x,e,n,d,h,m,y,f,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const _=Math.max(0,p.start),S=Math.min(l.count,p.start+p.count);for(let g=_,x=S;g<x;g+=3){const w=l.getX(g),L=l.getX(g+1),M=l.getX(g+2);s=Es(this,o,e,n,d,h,m,w,L,M),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let _=0,S=u.length;_<S;_++){const g=u[_],x=o[g.materialIndex],w=Math.max(g.start,p.start),L=Math.min(c.count,Math.min(g.start+g.count,p.start+p.count));for(let M=w,R=L;M<R;M+=3){const y=M,f=M+1,E=M+2;s=Es(this,x,e,n,d,h,m,y,f,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const _=Math.max(0,p.start),S=Math.min(c.count,p.start+p.count);for(let g=_,x=S;g<x;g+=3){const w=g,L=g+1,M=g+2;s=Es(this,o,e,n,d,h,m,w,L,M),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}}function Tf(i,e,t,n,s,r,o,l){let c;if(e.side===Ft?c=n.intersectTriangle(o,r,s,!0,l):c=n.intersectTriangle(s,r,o,e.side===Kn,l),c===null)return null;Ss.copy(l),Ss.applyMatrix4(i.matrixWorld);const d=t.ray.origin.distanceTo(Ss);return d<t.near||d>t.far?null:{distance:d,point:Ss.clone(),object:i}}function Es(i,e,t,n,s,r,o,l,c,d){i.getVertexAttribute("position",l,ms),i.getVertexAttribute("position",c,xs),i.getVertexAttribute("position",d,gs);const h=Tf(i,e,t,n,ms,xs,gs,$o);if(h){const m=new X;Un.getBarycoord($o,ms,xs,gs,m),s&&(i.getVertexAttribute("uv",l,_s),i.getVertexAttribute("uv",c,vs),i.getVertexAttribute("uv",d,bs),h.uv=new $e().addScaledVector(_s,m.x).addScaledVector(vs,m.y).addScaledVector(bs,m.z)),r&&(i.getVertexAttribute("uv1",l,_s),i.getVertexAttribute("uv1",c,vs),i.getVertexAttribute("uv1",d,bs),h.uv1=new $e().addScaledVector(_s,m.x).addScaledVector(vs,m.y).addScaledVector(bs,m.z)),o&&(i.getVertexAttribute("normal",l,Wo),i.getVertexAttribute("normal",c,Xo),i.getVertexAttribute("normal",d,qo),h.normal=new X().addScaledVector(Wo,m.x).addScaledVector(Xo,m.y).addScaledVector(qo,m.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:l,b:c,c:d,normal:new X,materialIndex:0};Un.getNormal(ms,xs,gs,u.normal),h.face=u,h.barycoord=m}return h}class Af extends Rt{constructor(e=null,t=1,n=1,s,r,o,l,c,d=_t,h=_t,m,u){super(null,o,l,c,d,h,s,r,m,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const qn=new Js,wf=new $e(.5,.5),ys=new X;class Zi{constructor(e=new Dn,t=new Dn,n=new Dn,s=new Dn,r=new Dn,o=new Dn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){const l=this.planes;return l[0].copy(e),l[1].copy(t),l[2].copy(n),l[3].copy(s),l[4].copy(r),l[5].copy(o),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=en,n=!1){const s=this.planes,r=e.elements,o=r[0],l=r[1],c=r[2],d=r[3],h=r[4],m=r[5],u=r[6],p=r[7],_=r[8],S=r[9],g=r[10],x=r[11],w=r[12],L=r[13],M=r[14],R=r[15];if(s[0].setComponents(d-o,p-h,x-_,R-w).normalize(),s[1].setComponents(d+o,p+h,x+_,R+w).normalize(),s[2].setComponents(d+l,p+m,x+S,R+L).normalize(),s[3].setComponents(d-l,p-m,x-S,R-L).normalize(),n)s[4].setComponents(c,u,g,M).normalize(),s[5].setComponents(d-c,p-u,x-g,R-M).normalize();else if(s[4].setComponents(d-c,p-u,x-g,R-M).normalize(),t===en)s[5].setComponents(d+c,p+u,x+g,R+M).normalize();else if(t===Yi)s[5].setComponents(c,u,g,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),qn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),qn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(qn)}intersectsSprite(e){qn.center.set(0,0,0);const t=wf.distanceTo(e.center);return qn.radius=.7071067811865476+t,qn.applyMatrix4(e.matrixWorld),this.intersectsSphere(qn)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(ys.x=s.normal.x>0?e.max.x:e.min.x,ys.y=s.normal.y>0?e.max.y:e.min.y,ys.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ys)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Yo=new xt;class Ha{constructor(){this.coordinateSystem=en,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];Yo.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Zi),n[s].setFromProjectionMatrix(Yo,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Zi),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new Ha().copy(this)}}class Sc extends Ni{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ze(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const Ko=new xt,wa=new Mc,Ts=new Js,As=new X;class Rf extends Ot{constructor(e=new Wt,t=new Sc){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ts.copy(n.boundingSphere),Ts.applyMatrix4(s),Ts.radius+=r,e.ray.intersectsSphere(Ts)===!1)return;Ko.copy(s).invert(),wa.copy(e.ray).applyMatrix4(Ko);const l=r/s.getMaxScaleOnAxis(),c=l*l,d=n.index,m=n.attributes.position;if(d!==null){const u=Math.max(0,o.start),p=Math.min(d.count,o.start+o.count);for(let _=u,S=p;_<S;_++){const g=d.getX(_);As.fromBufferAttribute(m,g),Zo(As,g,c,s,e,t,this)}}else{const u=Math.max(0,o.start),p=Math.min(m.count,o.start+o.count);for(let _=u,S=p;_<S;_++)As.fromBufferAttribute(m,_),Zo(As,_,c,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}}function Zo(i,e,t,n,s,r,o){const l=wa.distanceSqToPoint(i);if(l<t){const c=new X;wa.closestPointToPoint(i,c),c.applyMatrix4(n);const d=s.ray.origin.distanceTo(c);if(d<s.near||d>s.far)return;r.push({distance:d,distanceToRay:Math.sqrt(l),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}class Ec extends Rt{constructor(e=[],t=Bn,n,s,r,o,l,c,d,h){super(e,t,n,s,r,o,l,c,d,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Nf extends Rt{constructor(e,t,n,s,r,o,l,c,d){super(e,t,n,s,r,o,l,c,d),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ti extends Rt{constructor(e,t,n=hn,s,r,o,l=_t,c=_t,d,h=wn,m=1){if(h!==wn&&h!==vn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:e,height:t,depth:m};super(u,s,r,o,l,c,h,n,d),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ga(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class yc extends Ti{constructor(e,t=hn,n=Bn,s,r,o=_t,l=_t,c,d=wn){const h={width:e,height:e,depth:1},m=[h,h,h,h,h,h];super(e,e,t,n,s,r,o,l,c,d),this.image=m,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Tc extends Rt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class An extends Wt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const l=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],d=[],h=[],m=[];let u=0,p=0;_("z","y","x",-1,-1,n,t,e,o,r,0),_("z","y","x",1,-1,n,t,-e,o,r,1),_("x","z","y",1,1,e,n,t,s,o,2),_("x","z","y",1,-1,e,n,-t,s,o,3),_("x","y","z",1,-1,e,t,n,s,r,4),_("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new wt(d,3)),this.setAttribute("normal",new wt(h,3)),this.setAttribute("uv",new wt(m,2));function _(S,g,x,w,L,M,R,y,f,E,O){const T=M/f,P=R/E,B=M/2,N=R/2,D=y/2,k=f+1,$=E+1;let W=0,ee=0;const z=new X;for(let Z=0;Z<$;Z++){const ce=Z*P-N;for(let ge=0;ge<k;ge++){const Be=ge*T-B;z[S]=Be*w,z[g]=ce*L,z[x]=D,d.push(z.x,z.y,z.z),z[S]=0,z[g]=0,z[x]=y>0?1:-1,h.push(z.x,z.y,z.z),m.push(ge/f),m.push(1-Z/E),W+=1}}for(let Z=0;Z<E;Z++)for(let ce=0;ce<f;ce++){const ge=u+ce+k*Z,Be=u+ce+k*(Z+1),J=u+(ce+1)+k*(Z+1),ue=u+(ce+1)+k*Z;c.push(ge,Be,ue),c.push(Be,J,ue),ee+=6}l.addGroup(p,ee,O),p+=ee,u+=W}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new An(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class ja extends Wt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);const r=[],o=[],l=[],c=[],d=new X,h=new $e;o.push(0,0,0),l.push(0,0,1),c.push(.5,.5);for(let m=0,u=3;m<=t;m++,u+=3){const p=n+m/t*s;d.x=e*Math.cos(p),d.y=e*Math.sin(p),o.push(d.x,d.y,d.z),l.push(0,0,1),h.x=(o[u]/e+1)/2,h.y=(o[u+1]/e+1)/2,c.push(h.x,h.y)}for(let m=1;m<=t;m++)r.push(m,m+1,0);this.setIndex(r),this.setAttribute("position",new wt(o,3)),this.setAttribute("normal",new wt(l,3)),this.setAttribute("uv",new wt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ja(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class gi extends Wt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,l=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:l,thetaLength:c};const d=this;s=Math.floor(s),r=Math.floor(r);const h=[],m=[],u=[],p=[];let _=0;const S=[],g=n/2;let x=0;w(),o===!1&&(e>0&&L(!0),t>0&&L(!1)),this.setIndex(h),this.setAttribute("position",new wt(m,3)),this.setAttribute("normal",new wt(u,3)),this.setAttribute("uv",new wt(p,2));function w(){const M=new X,R=new X;let y=0;const f=(t-e)/n;for(let E=0;E<=r;E++){const O=[],T=E/r,P=T*(t-e)+e;for(let B=0;B<=s;B++){const N=B/s,D=N*c+l,k=Math.sin(D),$=Math.cos(D);R.x=P*k,R.y=-T*n+g,R.z=P*$,m.push(R.x,R.y,R.z),M.set(k,f,$).normalize(),u.push(M.x,M.y,M.z),p.push(N,1-T),O.push(_++)}S.push(O)}for(let E=0;E<s;E++)for(let O=0;O<r;O++){const T=S[O][E],P=S[O+1][E],B=S[O+1][E+1],N=S[O][E+1];(e>0||O!==0)&&(h.push(T,P,N),y+=3),(t>0||O!==r-1)&&(h.push(P,B,N),y+=3)}d.addGroup(x,y,0),x+=y}function L(M){const R=_,y=new $e,f=new X;let E=0;const O=M===!0?e:t,T=M===!0?1:-1;for(let B=1;B<=s;B++)m.push(0,g*T,0),u.push(0,T,0),p.push(.5,.5),_++;const P=_;for(let B=0;B<=s;B++){const D=B/s*c+l,k=Math.cos(D),$=Math.sin(D);f.x=O*$,f.y=g*T,f.z=O*k,m.push(f.x,f.y,f.z),u.push(0,T,0),y.x=k*.5+.5,y.y=$*.5*T+.5,p.push(y.x,y.y),_++}for(let B=0;B<s;B++){const N=R+B,D=P+B;M===!0?h.push(D,D+1,N):h.push(D+1,D,N),E+=3}d.addGroup(x,E,M===!0?1:2),x+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new gi(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class bn extends Wt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,o=t/2,l=Math.floor(n),c=Math.floor(s),d=l+1,h=c+1,m=e/l,u=t/c,p=[],_=[],S=[],g=[];for(let x=0;x<h;x++){const w=x*u-o;for(let L=0;L<d;L++){const M=L*m-r;_.push(M,-w,0),S.push(0,0,1),g.push(L/l),g.push(1-x/c)}}for(let x=0;x<c;x++)for(let w=0;w<l;w++){const L=w+d*x,M=w+d*(x+1),R=w+1+d*(x+1),y=w+1+d*x;p.push(L,M,y),p.push(M,R,y)}this.setIndex(p),this.setAttribute("position",new wt(_,3)),this.setAttribute("normal",new wt(S,3)),this.setAttribute("uv",new wt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new bn(e.width,e.height,e.widthSegments,e.heightSegments)}}class $s extends Wt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,l=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:l},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(o+l,Math.PI);let d=0;const h=[],m=new X,u=new X,p=[],_=[],S=[],g=[];for(let x=0;x<=n;x++){const w=[],L=x/n,M=o+L*l,R=e*Math.cos(M),y=Math.sqrt(e*e-R*R);let f=0;x===0&&o===0?f=.5/t:x===n&&c===Math.PI&&(f=-.5/t);for(let E=0;E<=t;E++){const O=E/t,T=s+O*r;m.x=-y*Math.cos(T),m.y=R,m.z=y*Math.sin(T),_.push(m.x,m.y,m.z),u.copy(m).normalize(),S.push(u.x,u.y,u.z),g.push(O+f,1-L),w.push(d++)}h.push(w)}for(let x=0;x<n;x++)for(let w=0;w<t;w++){const L=h[x][w+1],M=h[x][w],R=h[x+1][w],y=h[x+1][w+1];(x!==0||o>0)&&p.push(L,M,y),(x!==n-1||c<Math.PI)&&p.push(M,R,y)}this.setIndex(p),this.setAttribute("position",new wt(_,3)),this.setAttribute("normal",new wt(S,3)),this.setAttribute("uv",new wt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new $s(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function Ai(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];if(Jo(s))s.isRenderTargetTexture?(Oe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Jo(s[0])){const r=[];for(let o=0,l=s.length;o<l;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function It(i){const e={};for(let t=0;t<i.length;t++){const n=Ai(i[t]);for(const s in n)e[s]=n[s]}return e}function Jo(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Cf(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Ac(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:nt.workingColorSpace}const Lf={clone:Ai,merge:It};var Pf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Df=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Qn extends Ni{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Pf,this.fragmentShader=Df,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ai(e.uniforms),this.uniformsGroups=Cf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Ze().setHex(s.value);break;case"v2":this.uniforms[n].value=new $e().fromArray(s.value);break;case"v3":this.uniforms[n].value=new X().fromArray(s.value);break;case"v4":this.uniforms[n].value=new pt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new ze().fromArray(s.value);break;case"m4":this.uniforms[n].value=new xt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class If extends Qn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class $n extends Ni{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ze(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Aa,this.normalScale=new $e(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Uf extends Ni{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Nh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Ff extends Ni{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const Lr={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(Qo(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!Qo(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Qo(i){try{const e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}class Of{constructor(e,t,n){const s=this;let r=!1,o=0,l=0,c;const d=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){l++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,l),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,l),o===l&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,m){return d.push(h,m),this},this.removeHandler=function(h){const m=d.indexOf(h);return m!==-1&&d.splice(m,2),this},this.getHandler=function(h){for(let m=0,u=d.length;m<u;m+=2){const p=d[m],_=d[m+1];if(p.global&&(p.lastIndex=0),p.test(h))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const Bf=new Of;class Va{constructor(e){this.manager=e!==void 0?e:Bf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){const n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}}Va.DEFAULT_MATERIAL_NAME="__DEFAULT";const hi=new WeakMap;class zf extends Va{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,o=Lr.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let m=hi.get(o);m===void 0&&(m=[],hi.set(o,m)),m.push({onLoad:t,onError:s})}return o}const l=Ki("img");function c(){h(),t&&t(this);const m=hi.get(this)||[];for(let u=0;u<m.length;u++){const p=m[u];p.onLoad&&p.onLoad(this)}hi.delete(this),r.manager.itemEnd(e)}function d(m){h(),s&&s(m),Lr.remove(`image:${e}`);const u=hi.get(this)||[];for(let p=0;p<u.length;p++){const _=u[p];_.onError&&_.onError(m)}hi.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){l.removeEventListener("load",c,!1),l.removeEventListener("error",d,!1)}return l.addEventListener("load",c,!1),l.addEventListener("error",d,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(l.crossOrigin=this.crossOrigin),Lr.add(`image:${e}`,l),r.manager.itemStart(e),l.fetchPriority=this.priority,l.src=e,l}}class Gf extends Va{constructor(e){super(e)}load(e,t,n,s){const r=new Rt,o=new zf(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(l){r.image=l,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}}class Wa extends Ot{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ze(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}const Pr=new xt,el=new X,tl=new X;class wc{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new $e(512,512),this.mapType=Ht,this.map=null,this.mapPass=null,this.matrix=new xt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Zi,this._frameExtents=new $e(1,1),this._viewportCount=1,this._viewports=[new pt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;el.setFromMatrixPosition(e.matrixWorld),t.position.copy(el),tl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(tl),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Pr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Pr,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,o=s?s.z/r.x:1,l=s?s.w/r.y:1,c=s?s.x/r.x:0,d=s?s.y/r.y:0;e.coordinateSystem===Yi||e.reversedDepth?t.set(.5*o,0,0,.5*o+c,0,.5*l,0,.5*l+d,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+c,0,.5*l,0,.5*l+d,0,0,.5,.5,0,0,0,1),t.multiply(Pr)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const ws=new X,Rs=new Ri,rn=new X;class Rc extends Ot{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new xt,this.projectionMatrix=new xt,this.projectionMatrixInverse=new xt,this.coordinateSystem=en,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ws,Rs,rn),rn.x===1&&rn.y===1&&rn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ws,Rs,rn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){const s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(ws,Rs,rn),rn.x===1&&rn.y===1&&rn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ws,Rs,rn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const Pn=new X,nl=new $e,il=new $e;class kt extends Rc{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=yi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Vi*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return yi*2*Math.atan(Math.tan(Vi*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Pn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Pn.x,Pn.y).multiplyScalar(-e/Pn.z),Pn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Pn.x,Pn.y).multiplyScalar(-e/Pn.z)}getViewSize(e,t){return this.getViewBounds(e,nl,il),t.subVectors(il,nl)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Vi*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,d=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/d,s*=o.width/c,n*=o.height/d}const l=this.filmOffset;l!==0&&(r+=e*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class kf extends wc{constructor(){super(new kt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){const t=this.camera,n=yi*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){const e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}}class Hf extends Wa{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.target=new Ot,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new kf}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}}class jf extends wc{constructor(){super(new kt(90,1,.5,500)),this.isPointLightShadow=!0}}class Vf extends Wa{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new jf}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}}class Wf extends Rc{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,o=n+e,l=s+t,c=s-t;if(this.view!==null&&this.view.enabled){const d=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=d*this.view.offsetX,o=r+d*this.view.width,l-=h*this.view.offsetY,c=l-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,l,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Xf extends Wa{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}const fi=-90,pi=1;class Xa extends Ot{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new kt(fi,pi,e,t);s.layers=this.layers,this.add(s);const r=new kt(fi,pi,e,t);r.layers=this.layers,this.add(r);const o=new kt(fi,pi,e,t);o.layers=this.layers,this.add(o);const l=new kt(fi,pi,e,t);l.layers=this.layers,this.add(l);const c=new kt(fi,pi,e,t);c.layers=this.layers,this.add(c);const d=new kt(fi,pi,e,t);d.layers=this.layers,this.add(d)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,l,c]=t;for(const d of t)this.remove(d);if(e===en)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Yi)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const d of t)this.add(d),d.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,o,l,c,d,h]=this.children,m=e.getRenderTarget(),u=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const S=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),n.texture.mipmapsAutoUpdate=S,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(m,u,p),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class qf extends kt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}class $f{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Oe("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}}function sl(i,e,t,n){const s=Yf(n);switch(t){case oc:return i*e;case cc:return i*e/s.components*s.byteLength;case Ua:return i*e/s.components*s.byteLength;case Jn:return i*e*2/s.components*s.byteLength;case Fa:return i*e*2/s.components*s.byteLength;case lc:return i*e*3/s.components*s.byteLength;case dn:return i*e*4/s.components*s.byteLength;case Oa:return i*e*4/s.components*s.byteLength;case Os:case Bs:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case zs:case Gs:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Zr:case Qr:return Math.max(i,16)*Math.max(e,8)/4;case Kr:case Jr:return Math.max(i,8)*Math.max(e,8)/2;case ea:case ta:case ia:case sa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case na:case js:case ra:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case aa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case oa:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case la:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ca:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case da:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case ua:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case ha:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case fa:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case pa:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case ma:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case xa:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ga:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case _a:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case va:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ba:case Ma:case Sa:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Ea:case ya:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Vs:case Ta:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Yf(i){switch(i){case Ht:case ic:return{byteLength:1,components:1};case $i:case sc:case fn:return{byteLength:2,components:1};case Da:case Ia:return{byteLength:2,components:4};case hn:case Pa:case Qt:return{byteLength:4,components:1};case rc:case ac:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ca}}));typeof window<"u"&&(window.__THREE__?Oe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ca);function Nc(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Kf(i){const e=new WeakMap;function t(c,d){const h=c.array,m=c.usage,u=h.byteLength,p=i.createBuffer();i.bindBuffer(d,p),i.bufferData(d,h,m),c.onUploadCallback();let _;if(h instanceof Float32Array)_=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)_=i.HALF_FLOAT;else if(h instanceof Uint16Array)_=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=i.SHORT;else if(h instanceof Uint32Array)_=i.UNSIGNED_INT;else if(h instanceof Int32Array)_=i.INT;else if(h instanceof Int8Array)_=i.BYTE;else if(h instanceof Uint8Array)_=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:u}}function n(c,d,h){const m=d.array,u=d.updateRanges;if(i.bindBuffer(h,c),u.length===0)i.bufferSubData(h,0,m);else{u.sort(s);let p=0;for(let _=1;_<u.length;_++){const S=u[p],g=u[_];g.start<=S.start+S.count+1?S.count=Math.max(S.count,g.start+g.count-S.start):(++p,u[p]=g)}u.length=p+1;for(let _=0,S=u.length;_<S;_++){const g=u[_];i.bufferSubData(h,g.start*m.BYTES_PER_ELEMENT,m,g.start,g.count)}d.clearUpdateRanges()}d.onUploadCallback()}function s(c,d){return c.start-d.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);const d=e.get(c);d&&(i.deleteBuffer(d.buffer),e.delete(c))}function l(c,d){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){const m=e.get(c);(!m||m.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}const h=e.get(c);if(h===void 0)e.set(c,t(c,d));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,c,d),h.version=c.version}}return{get:r,remove:o,update:l}}var Zf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Jf=`#ifdef USE_ALPHAHASH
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
#endif`,Qf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ep=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,tp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,np=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ip=`#ifdef USE_AOMAP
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
#endif`,sp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,rp=`#ifdef USE_BATCHING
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
#endif`,ap=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,op=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,lp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,cp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,dp=`#ifdef USE_IRIDESCENCE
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
#endif`,up=`#ifdef USE_BUMPMAP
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
#endif`,hp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,fp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,pp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,mp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,xp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,gp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,_p=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,vp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,bp=`#define PI 3.141592653589793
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
} // validated`,Mp=`vec3 transformedNormal = objectNormal;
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
#endif`,Sp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ep=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,yp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Tp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ap="gl_FragColor = linearToOutputTexel( gl_FragColor );",wp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Rp=`#ifdef USE_ENVMAP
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
#endif`,Np=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Cp=`#ifdef USE_ENVMAP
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
#endif`,Lp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Pp=`#ifdef USE_ENVMAP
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
#endif`,Dp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ip=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Up=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Fp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Op=`#ifdef USE_GRADIENTMAP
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
}`,Bp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,zp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Gp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,kp=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Hp=`#ifdef USE_ANISOTROPY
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
#endif`,jp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Vp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Wp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Xp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,qp=`PhysicalMaterial material;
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
#endif`,$p=`uniform sampler2D dfgLUT;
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
}`,Yp=`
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
#endif`,Kp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Zp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Jp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Qp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,em=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,tm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,nm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,im=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,sm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,rm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,am=`#if defined( USE_POINTS_UV )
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
#endif`,om=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,lm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,cm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,dm=`#if defined( USE_MORPHCOLORS )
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
#endif`,um=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hm=`#ifdef USE_MORPHTARGETS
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
#endif`,fm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,pm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,mm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,xm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,gm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_m=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,vm=`#ifdef USE_NORMALMAP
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
#endif`,bm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Mm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Sm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Em=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ym=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Tm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Am=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,wm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Rm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Nm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Cm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Lm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Pm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Dm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Im=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Um=`float getShadowMask() {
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
}`,Fm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Om=`#ifdef USE_SKINNING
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
#endif`,Bm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,zm=`#ifdef USE_SKINNING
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
#endif`,Gm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,km=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Hm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,jm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Vm=`#ifdef USE_TRANSMISSION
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
#endif`,Wm=`#ifdef USE_TRANSMISSION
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
#endif`,Xm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,qm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$m=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ym=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Km=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Zm=`uniform sampler2D t2D;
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
}`,Jm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Qm=`uniform float backgroundBlurriness;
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
}`,e0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,t0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,n0=`#include <common>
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
}`,i0=`#if DEPTH_PACKING == 3200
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
}`,s0=`#define DISTANCE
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
}`,r0=`#define DISTANCE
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
}`,a0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,o0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,l0=`uniform float scale;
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
}`,c0=`uniform vec3 diffuse;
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
}`,d0=`#include <common>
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
}`,u0=`uniform vec3 diffuse;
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
}`,h0=`#define LAMBERT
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
}`,f0=`#define LAMBERT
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
}`,p0=`#define MATCAP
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
}`,m0=`#define MATCAP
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
}`,x0=`#define NORMAL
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
}`,g0=`#define NORMAL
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
}`,_0=`#define PHONG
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
}`,v0=`#define PHONG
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
}`,b0=`#define STANDARD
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
}`,M0=`#define STANDARD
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
}`,S0=`#define TOON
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
}`,E0=`#define TOON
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
}`,y0=`uniform float size;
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
}`,T0=`uniform vec3 diffuse;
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
}`,A0=`#include <common>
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
}`,w0=`uniform vec3 color;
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
}`,R0=`uniform float rotation;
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
}`,N0=`uniform vec3 diffuse;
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
}`,We={alphahash_fragment:Zf,alphahash_pars_fragment:Jf,alphamap_fragment:Qf,alphamap_pars_fragment:ep,alphatest_fragment:tp,alphatest_pars_fragment:np,aomap_fragment:ip,aomap_pars_fragment:sp,batching_pars_vertex:rp,batching_vertex:ap,begin_vertex:op,beginnormal_vertex:lp,bsdfs:cp,iridescence_fragment:dp,bumpmap_pars_fragment:up,clipping_planes_fragment:hp,clipping_planes_pars_fragment:fp,clipping_planes_pars_vertex:pp,clipping_planes_vertex:mp,color_fragment:xp,color_pars_fragment:gp,color_pars_vertex:_p,color_vertex:vp,common:bp,defaultnormal_vertex:Mp,displacementmap_pars_vertex:Sp,displacementmap_vertex:Ep,emissivemap_fragment:yp,emissivemap_pars_fragment:Tp,colorspace_fragment:Ap,colorspace_pars_fragment:wp,envmap_fragment:Rp,envmap_common_pars_fragment:Np,envmap_pars_fragment:Cp,envmap_pars_vertex:Lp,envmap_physical_pars_fragment:Hp,envmap_vertex:Pp,fog_vertex:Dp,fog_pars_vertex:Ip,fog_fragment:Up,fog_pars_fragment:Fp,gradientmap_pars_fragment:Op,lightmap_pars_fragment:Bp,lights_lambert_fragment:zp,lights_lambert_pars_fragment:Gp,lights_pars_begin:kp,lights_toon_fragment:jp,lights_toon_pars_fragment:Vp,lights_phong_fragment:Wp,lights_phong_pars_fragment:Xp,lights_physical_fragment:qp,lights_physical_pars_fragment:$p,lights_fragment_begin:Yp,lights_fragment_maps:Kp,lights_fragment_end:Zp,lightprobes_pars_fragment:Jp,logdepthbuf_fragment:Qp,logdepthbuf_pars_fragment:em,logdepthbuf_pars_vertex:tm,logdepthbuf_vertex:nm,map_fragment:im,map_pars_fragment:sm,map_particle_fragment:rm,map_particle_pars_fragment:am,metalnessmap_fragment:om,metalnessmap_pars_fragment:lm,morphinstance_vertex:cm,morphcolor_vertex:dm,morphnormal_vertex:um,morphtarget_pars_vertex:hm,morphtarget_vertex:fm,normal_fragment_begin:pm,normal_fragment_maps:mm,normal_pars_fragment:xm,normal_pars_vertex:gm,normal_vertex:_m,normalmap_pars_fragment:vm,clearcoat_normal_fragment_begin:bm,clearcoat_normal_fragment_maps:Mm,clearcoat_pars_fragment:Sm,iridescence_pars_fragment:Em,opaque_fragment:ym,packing:Tm,premultiplied_alpha_fragment:Am,project_vertex:wm,dithering_fragment:Rm,dithering_pars_fragment:Nm,roughnessmap_fragment:Cm,roughnessmap_pars_fragment:Lm,shadowmap_pars_fragment:Pm,shadowmap_pars_vertex:Dm,shadowmap_vertex:Im,shadowmask_pars_fragment:Um,skinbase_vertex:Fm,skinning_pars_vertex:Om,skinning_vertex:Bm,skinnormal_vertex:zm,specularmap_fragment:Gm,specularmap_pars_fragment:km,tonemapping_fragment:Hm,tonemapping_pars_fragment:jm,transmission_fragment:Vm,transmission_pars_fragment:Wm,uv_pars_fragment:Xm,uv_pars_vertex:qm,uv_vertex:$m,worldpos_vertex:Ym,background_vert:Km,background_frag:Zm,backgroundCube_vert:Jm,backgroundCube_frag:Qm,cube_vert:e0,cube_frag:t0,depth_vert:n0,depth_frag:i0,distance_vert:s0,distance_frag:r0,equirect_vert:a0,equirect_frag:o0,linedashed_vert:l0,linedashed_frag:c0,meshbasic_vert:d0,meshbasic_frag:u0,meshlambert_vert:h0,meshlambert_frag:f0,meshmatcap_vert:p0,meshmatcap_frag:m0,meshnormal_vert:x0,meshnormal_frag:g0,meshphong_vert:_0,meshphong_frag:v0,meshphysical_vert:b0,meshphysical_frag:M0,meshtoon_vert:S0,meshtoon_frag:E0,points_vert:y0,points_frag:T0,shadow_vert:A0,shadow_frag:w0,sprite_vert:R0,sprite_frag:N0};class qa extends un{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Ec(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new An(5,5,5),r=new Qn({name:"CubemapFromEquirect",uniforms:Ai(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ft,blending:vi});r.uniforms.tEquirect.value=t;const o=new ut(s,r),l=t.minFilter;return t.minFilter===Si&&(t.minFilter=Ut),new Xa(1,10,this).update(e,o),t.minFilter=l,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}}class Cc{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Xa(1,10,null),this._boxMesh=new ut(new An(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===Bn||e.mapping===Zn?(this._cubemapMaterial===null&&(this._cubemapMaterial=al(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=rl(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){const s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;const o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=al(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=rl(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Ys(i,e,t){return new qa(i,{minFilter:Si,generateMipmaps:e,type:fn,colorSpace:Ws,depthBuffer:t})}function Ci(i,e,t){return new Qn({name:i,uniforms:e,vertexShader:We.cube_vert,fragmentShader:t,side:Ft,blending:vi,depthTest:!1,depthWrite:!1})}function rl(i){return Ci(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function al(i){return Ci(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const C0=256,ol=256,L0=512;class P0{constructor(e){this._cubeMapGenerator=new Cc(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(qs(6/r),16),C0),l=Math.min(2*o,ol),c=2/l,d=2/o,h=Math.max(Math.sqrt(Math.max(r*r-d*d/3-c*c/6,0)),.25*d);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=Ys(o,!1,!1),n.texture.minFilter=Ut);const m=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=D0());const u=this._blurMaterial.uniforms;return u.envMap.value=m.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(m.width/l),u.sourceSize.value=l,u.radius.value=o>16?Math.ceil(4*h/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===Bn||e.mapping===Zn?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(qs(s),ol),L0);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Ys(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function D0(){return Ci("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const _e={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ze}},envmap:{envMap:{value:null},envMapRotation:{value:new ze},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ze},normalScale:{value:new $e(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0},uvTransform:{value:new ze}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new $e(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}}},ln={basic:{uniforms:It([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.fog]),vertexShader:We.meshbasic_vert,fragmentShader:We.meshbasic_frag},lambert:{uniforms:It([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)},envMapIntensity:{value:1}}]),vertexShader:We.meshlambert_vert,fragmentShader:We.meshlambert_frag},phong:{uniforms:It([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:We.meshphong_vert,fragmentShader:We.meshphong_frag},standard:{uniforms:It([_e.common,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.roughnessmap,_e.metalnessmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag},toon:{uniforms:It([_e.common,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.gradientmap,_e.fog,_e.lights,{emissive:{value:new Ze(0)}}]),vertexShader:We.meshtoon_vert,fragmentShader:We.meshtoon_frag},matcap:{uniforms:It([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,{matcap:{value:null}}]),vertexShader:We.meshmatcap_vert,fragmentShader:We.meshmatcap_frag},points:{uniforms:It([_e.points,_e.fog]),vertexShader:We.points_vert,fragmentShader:We.points_frag},dashed:{uniforms:It([_e.common,_e.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:We.linedashed_vert,fragmentShader:We.linedashed_frag},depth:{uniforms:It([_e.common,_e.displacementmap]),vertexShader:We.depth_vert,fragmentShader:We.depth_frag},normal:{uniforms:It([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,{opacity:{value:1}}]),vertexShader:We.meshnormal_vert,fragmentShader:We.meshnormal_frag},sprite:{uniforms:It([_e.sprite,_e.fog]),vertexShader:We.sprite_vert,fragmentShader:We.sprite_frag},background:{uniforms:{uvTransform:{value:new ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:We.background_vert,fragmentShader:We.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ze}},vertexShader:We.backgroundCube_vert,fragmentShader:We.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:We.cube_vert,fragmentShader:We.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:We.equirect_vert,fragmentShader:We.equirect_frag},distance:{uniforms:It([_e.common,_e.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:We.distance_vert,fragmentShader:We.distance_frag},shadow:{uniforms:It([_e.lights,_e.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:We.shadow_vert,fragmentShader:We.shadow_frag}};ln.physical={uniforms:It([ln.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ze},clearcoatNormalScale:{value:new $e(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ze},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ze},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ze},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ze},transmissionSamplerSize:{value:new $e},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ze},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ze},anisotropyVector:{value:new $e},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ze}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag};const Ns={r:0,b:0,g:0},I0=new xt,Lc=new ze;Lc.set(-1,0,0,0,1,0,0,0,1);function U0(i,e,t,n,s,r){const o=new Ze(0);let l=s===!0?0:1,c,d,h=null,m=0,u=null,p=new WeakMap,_=null;function S(R){let y=R.isScene===!0?R.background:null;if(y&&y.isTexture){const f=y.mapping;(f===Bn||f===Zn||f===Us||f===Fs)&&R.backgroundBlurriness>0&&y.isPMREMTexture===!1?y=g(R):y=e.get(y)}return y}function g(R){const y=R.background;let f=p.get(R);f===void 0&&(f={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){f.texture.removeEventListener("dispose",f.onTextureDispose),f.texture=null,f.renderTarget.dispose(),f.renderTarget=null}},p.set(R,f));const E=R.backgroundBlurriness;if(f.texture!==y||f.version!==y.pmremVersion||f.blurriness!==E){const O=y.image;if(!(O&&(y.isCubeTexture===!0?O.length===6&&O.includes(void 0)===!1:O.height>0)))return null;_===null&&(_=new P0(i)),f.renderTarget=_.fromTexture(y,E,f.renderTarget),f.texture!==y&&(f.texture!==null&&f.texture.removeEventListener("dispose",f.onTextureDispose),y.addEventListener("dispose",f.onTextureDispose),f.texture=y),f.version=y.pmremVersion,f.blurriness=E}return f.renderTarget.texture}function x(R){let y=!1;const f=S(R);f===null?L(o,l):f&&f.isColor&&(L(f,1),y=!0);const E=i.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||y)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function w(R,y){const f=S(y);f&&f.isCubeTexture?(d===void 0&&(d=new ut(new An(1,1,1),new Qn({name:"BackgroundCubeMaterial",uniforms:Ai(ln.backgroundCube.uniforms),vertexShader:ln.backgroundCube.vertexShader,fragmentShader:ln.backgroundCube.fragmentShader,side:Ft,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(E,O,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(d)),d.material.uniforms.envMap.value=f,d.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(I0.makeRotationFromEuler(y.backgroundRotation)).transpose(),f.isRenderTargetTexture===!1&&d.material.uniforms.backgroundRotation.value.premultiply(Lc),d.material.toneMapped=nt.getTransfer(f.colorSpace)!==lt,(h!==f||m!==f.version||u!==i.toneMapping)&&(d.material.needsUpdate=!0,h=f,m=f.version,u=i.toneMapping),d.layers.enableAll(),R.unshift(d,d.geometry,d.material,0,0,null)):f&&f.isTexture&&(c===void 0&&(c=new ut(new bn(2,2),new Qn({name:"BackgroundMaterial",uniforms:Ai(ln.background.uniforms),vertexShader:ln.background.vertexShader,fragmentShader:ln.background.fragmentShader,side:Kn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=f,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=nt.getTransfer(f.colorSpace)!==lt,f.matrixAutoUpdate===!0&&f.updateMatrix(),c.material.uniforms.uvTransform.value.copy(f.matrix),(h!==f||m!==f.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=f,m=f.version,u=i.toneMapping),c.layers.enableAll(),R.unshift(c,c.geometry,c.material,0,0,null))}function L(R,y){R.getRGB(Ns,Ac(i)),t.buffers.color.setClear(Ns.r,Ns.g,Ns.b,y,r)}function M(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return o},setClearColor:function(R,y=1){o.set(R),l=y,L(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(R){l=R,L(o,l)},render:x,addToRenderList:w,dispose:M}}function F0(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null);let r=s,o=!1;function l(P,B,N,D,k){let $=!1;const W=m(P,D,N,B);r!==W&&(r=W,d(r.object)),$=p(P,D,N,k),$&&_(P,D,N,k),k!==null&&e.update(k,i.ELEMENT_ARRAY_BUFFER),($||o)&&(o=!1,M(P,B,N,D),k!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function c(){return i.createVertexArray()}function d(P){return i.bindVertexArray(P)}function h(P){return i.deleteVertexArray(P)}function m(P,B,N,D){const k=D.wireframe===!0;let $=n[B.id];$===void 0&&($={},n[B.id]=$);const W=P.isInstancedMesh===!0?P.id:0;let ee=$[W];ee===void 0&&(ee={},$[W]=ee);let z=ee[N.id];z===void 0&&(z={},ee[N.id]=z);let Z=z[k];return Z===void 0&&(Z=u(c()),z[k]=Z),Z}function u(P){const B=[],N=[],D=[];for(let k=0;k<t;k++)B[k]=0,N[k]=0,D[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:N,attributeDivisors:D,object:P,attributes:{},index:null}}function p(P,B,N,D){const k=r.attributes,$=B.attributes;let W=0;const ee=N.getAttributes();for(const z in ee)if(ee[z].location>=0){const ce=k[z];let ge=$[z];if(ge===void 0&&(z==="instanceMatrix"&&P.instanceMatrix&&(ge=P.instanceMatrix),z==="instanceColor"&&P.instanceColor&&(ge=P.instanceColor)),ce===void 0||ce.attribute!==ge||ge&&ce.data!==ge.data)return!0;W++}return r.attributesNum!==W||r.index!==D}function _(P,B,N,D){const k={},$=B.attributes;let W=0;const ee=N.getAttributes();for(const z in ee)if(ee[z].location>=0){let ce=$[z];ce===void 0&&(z==="instanceMatrix"&&P.instanceMatrix&&(ce=P.instanceMatrix),z==="instanceColor"&&P.instanceColor&&(ce=P.instanceColor));const ge={};ge.attribute=ce,ce&&ce.data&&(ge.data=ce.data),k[z]=ge,W++}r.attributes=k,r.attributesNum=W,r.index=D}function S(){const P=r.newAttributes;for(let B=0,N=P.length;B<N;B++)P[B]=0}function g(P){x(P,0)}function x(P,B){const N=r.newAttributes,D=r.enabledAttributes,k=r.attributeDivisors;N[P]=1,D[P]===0&&(i.enableVertexAttribArray(P),D[P]=1),k[P]!==B&&(i.vertexAttribDivisor(P,B),k[P]=B)}function w(){const P=r.newAttributes,B=r.enabledAttributes;for(let N=0,D=B.length;N<D;N++)B[N]!==P[N]&&(i.disableVertexAttribArray(N),B[N]=0)}function L(P,B,N,D,k,$,W){W===!0?i.vertexAttribIPointer(P,B,N,k,$):i.vertexAttribPointer(P,B,N,D,k,$)}function M(P,B,N,D){S();const k=D.attributes,$=N.getAttributes(),W=B.defaultAttributeValues;for(const ee in $){const z=$[ee];if(z.location>=0){let Z=k[ee];if(Z===void 0&&(ee==="instanceMatrix"&&P.instanceMatrix&&(Z=P.instanceMatrix),ee==="instanceColor"&&P.instanceColor&&(Z=P.instanceColor)),Z!==void 0){const ce=Z.normalized,ge=Z.itemSize,Be=e.get(Z);if(Be===void 0)continue;const J=Be.buffer,ue=Be.type,Me=Be.bytesPerElement,Te=ue===i.INT||ue===i.UNSIGNED_INT||Z.gpuType===Pa;if(Z.isInterleavedBufferAttribute){const re=Z.data,Le=re.isInterleavedBuffer===!0?re.stride:re.itemSize,Je=Z.offset;if(re.isInstancedInterleavedBuffer||re.isInstancedBufferAttribute){for(let Ae=0;Ae<z.locationSize;Ae++)x(z.location+Ae,re.meshPerAttribute);P.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let Ae=0;Ae<z.locationSize;Ae++)g(z.location+Ae);i.bindBuffer(i.ARRAY_BUFFER,J);for(let Ae=0;Ae<z.locationSize;Ae++)L(z.location+Ae,ge/z.locationSize,ue,ce,Le*Me,(Je+ge/z.locationSize*Ae)*Me,Te)}else{if(Z.isInstancedBufferAttribute){for(let re=0;re<z.locationSize;re++)x(z.location+re,Z.meshPerAttribute);P.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let re=0;re<z.locationSize;re++)g(z.location+re);i.bindBuffer(i.ARRAY_BUFFER,J);for(let re=0;re<z.locationSize;re++)L(z.location+re,ge/z.locationSize,ue,ce,ge*Me,ge/z.locationSize*re*Me,Te)}}else if(W!==void 0){const ce=W[ee];if(ce!==void 0)switch(ce.length){case 2:i.vertexAttrib2fv(z.location,ce);break;case 3:i.vertexAttrib3fv(z.location,ce);break;case 4:i.vertexAttrib4fv(z.location,ce);break;default:i.vertexAttrib1fv(z.location,ce)}}}}w()}function R(){O();for(const P in n){const B=n[P];for(const N in B){const D=B[N];for(const k in D){const $=D[k];for(const W in $)h($[W].object),delete $[W];delete D[k]}}delete n[P]}}function y(P){if(n[P.id]===void 0)return;const B=n[P.id];for(const N in B){const D=B[N];for(const k in D){const $=D[k];for(const W in $)h($[W].object),delete $[W];delete D[k]}}delete n[P.id]}function f(P){for(const B in n){const N=n[B];for(const D in N){const k=N[D];if(k[P.id]===void 0)continue;const $=k[P.id];for(const W in $)h($[W].object),delete $[W];delete k[P.id]}}}function E(P){for(const B in n){const N=n[B],D=P.isInstancedMesh===!0?P.id:0,k=N[D];if(k!==void 0){for(const $ in k){const W=k[$];for(const ee in W)h(W[ee].object),delete W[ee];delete k[$]}delete N[D],Object.keys(N).length===0&&delete n[B]}}}function O(){T(),o=!0,r!==s&&(r=s,d(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:l,reset:O,resetDefaultState:T,dispose:R,releaseStatesOfGeometry:y,releaseStatesOfObject:E,releaseStatesOfProgram:f,initAttributes:S,enableAttribute:g,disableUnusedAttributes:w}}function O0(i,e,t){let n;function s(c){n=c}function r(c,d){i.drawArrays(n,c,d),t.update(d,n,1)}function o(c,d,h){h!==0&&(i.drawArraysInstanced(n,c,d,h),t.update(d,n,h))}function l(c,d,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,d,0,h);let u=0;for(let p=0;p<h;p++)u+=d[p];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=l}function B0(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const f=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(f.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(f){return!(f!==dn&&n.convert(f)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(f){const E=f===fn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(f!==Ht&&f!==Qt&&!E&&n.convert(f)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(f){if(f==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";f="mediump"}return f==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let d=t.precision!==void 0?t.precision:"highp";const h=c(d);h!==d&&(Oe("WebGLRenderer:",d,"not supported, using",h,"instead."),d=h);const m=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&m===!1;t.reversedDepthBuffer===!0&&m===!1&&Oe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&m===!0&&Oe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),S=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),x=i.getParameter(i.MAX_VERTEX_ATTRIBS),w=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),L=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=i.getParameter(i.MAX_SAMPLES),y=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:l,precision:d,logarithmicDepthBuffer:u,reversedDepthBuffer:m,maxTextures:p,maxVertexTextures:_,maxTextureSize:S,maxCubemapSize:g,maxAttributes:x,maxVertexUniforms:w,maxVaryings:L,maxFragmentUniforms:M,maxSamples:R,samples:y}}function z0(i){const e=this;let t=null,n=0,s=!1,r=!1;const o=new Dn,l=new ze,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(m,u){const p=m.length!==0||u||n!==0||s;return s=u,n=m.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(m,u){t=h(m,u,0)},this.setState=function(m,u,p){const _=m.clippingPlanes,S=m.clipIntersection,g=m.clipShadows,x=i.get(m);if(!s||_===null||_.length===0||r&&!g)r?h(null):d();else{const w=r?0:n,L=w*4;let M=x.clippingState||null;c.value=M,M=h(_,u,L,p);for(let R=0;R!==L;++R)M[R]=t[R];x.clippingState=M,this.numIntersection=S?this.numPlanes:0,this.numPlanes+=w}};function d(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(m,u,p,_){const S=m!==null?m.length:0;let g=null;if(S!==0){if(g=c.value,_!==!0||g===null){const x=p+S*4,w=u.matrixWorldInverse;l.getNormalMatrix(w),(g===null||g.length<x)&&(g=new Float32Array(x));for(let L=0,M=p;L!==S;++L,M+=4)o.copy(m[L]).applyMatrix4(w,l),o.normal.toArray(g,M),g[M+3]=o.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=S,e.numIntersection=0,g}}const ll=256,G0=3,k0=20,Pc=256,Dc=16,H0=3,j0=new X,V0=new Ze;class Ks{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Cc(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){const{size:o=256,position:l=j0}=r,c=this._renderer;this._setSize(o);const d=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);const m=c.autoClear,u=c.autoClearColor,p=c.autoClearDepth,_=c.autoClearStencil,S=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,S===null&&(e.background=c.getClearColor(V0));const g=new Xa(n,s,h);return g.position.copy(l),g.update(c,e),c.autoClear=m,c.autoClearColor=u,c.autoClearDepth=p,c.autoClearStencil=_,e.background=S,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(d,t)),this._applyPMREM(d),d}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(ll,qs(e))}_fromTexture(e,t){e.mapping===Bn||e.mapping===Zn?this._setSize(e.image.length===0?ll:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=Ys(e,!1,!1),n=Math.log2(e)-G0;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Ys(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=W0(),this._integrationMaterial=X0());const t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Dc);for(let o=0;o<=n;o++){const l=Ks.lodToRoughness(o,n);if(o>n-H0)r.roughness.value=l,this._cubeMapGenerator.render(e,o,this._integrationMaterial);else{const c=l>0?Math.log2(t)+.5*Math.log2(6/(Pc*Math.pow(l,4)))+.5:0;s.roughness.value=l,s.lodBias.value=c,this._cubeMapGenerator.render(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=q0());const n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}}function W0(){return Ci("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Pc}u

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
	`)}function X0(){return Ci("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Dc}},`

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
	`)}function q0(){return Ci("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${k0}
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
	`)}function $0(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,p=!1){return u==null?null:p?o(u):r(u)}function r(u){if(u&&u.isTexture){const p=u.mapping;if(p===Us||p===Fs)if(e.has(u)){const _=e.get(u).texture;return l(_,u.mapping)}else{const _=u.image;if(_&&_.height>0){const S=new qa(_.height);return S.fromEquirectangularTexture(i,u),e.set(u,S),u.addEventListener("dispose",d),l(S.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){const p=u.mapping,_=p===Us||p===Fs,S=p===Bn||p===Zn;if(_||S){let g=t.get(u);const x=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==x)return n===null&&(n=new Ks(i)),g=_?n.fromEquirectangular(u,g):n.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,t.set(u,g),g.texture;if(g!==void 0)return g.texture;{const w=u.image;return _&&w&&w.height>0||S&&w&&c(w)?(n===null&&(n=new Ks(i)),g=_?n.fromEquirectangular(u):n.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,t.set(u,g),u.addEventListener("dispose",h),g.texture):null}}}return u}function l(u,p){return p===Us?u.mapping=Bn:p===Fs&&(u.mapping=Zn),u}function c(u){let p=0;const _=6;for(let S=0;S<_;S++)u[S]!==void 0&&p++;return p===_}function d(u){const p=u.target;p.removeEventListener("dispose",d);const _=e.get(p);_!==void 0&&(e.delete(p),_.dispose())}function h(u){const p=u.target;p.removeEventListener("dispose",h);const _=t.get(p);_!==void 0&&(t.delete(p),_.dispose())}function m(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:m}}function Y0(i){const e={};function t(n){if(e[n]!==void 0)return e[n];const s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&En("WebGLRenderer: "+n+" extension not supported."),s}}}function K0(i,e,t,n){const s={},r=new WeakMap,o=new FinalizationRegistry(_=>delete s[_]);function l(_){c(_.target)}function c(_){_.index!==null&&e.remove(_.index);for(const g in _.attributes)e.remove(_.attributes[g]);_.removeEventListener("dispose",l),delete s[_.id],o.unregister(_);const S=r.get(_);S&&(e.remove(S),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function d(_,S){return s[S.id]!==void 0||(S.addEventListener("dispose",l),s[S.id]=new WeakRef(S),o.register(S,S.id,S),t.memory.geometries++),S}function h(_){const S=_.attributes;for(const g in S)e.update(S[g],i.ARRAY_BUFFER)}function m(_){const S=_.index,g=_.attributes.position;let x=0;if(g===void 0)return;const w=S!==null?S.count:g.count-1,L=g.count>=65535?bc:vc,M=new L(Math.ceil(w/3)*6,1),R=M.array;if(S!==null){const f=S.array;x=S.version;for(let E=0,O=0;E<w;E+=3){const T=f[E+0],P=f[E+1],B=f[E+2];R[O++]=T,R[O++]=P,R[O++]=P,R[O++]=B,R[O++]=B,R[O++]=T}}else{x=g.version;for(let f=0,E=0;f<w;f+=3){const O=f+0,T=f+1,P=f+2;R[E++]=O,R[E++]=T,R[E++]=T,R[E++]=P,R[E++]=P,R[E++]=O}}M.version=x;const y=r.get(_);y&&e.remove(y),r.set(_,M)}function u(_){const S=r.get(_);if(S){const g=_.index;g!==null&&S.version<g.version&&m(_)}else m(_);return r.get(_)}function p(){for(const _ in s){const S=s[_].deref();S!==void 0&&c(S)}}return{get:d,update:h,getWireframeAttribute:u,dispose:p}}function Z0(i,e,t){let n;function s(m){n=m}let r,o;function l(m){r=m.type,o=m.bytesPerElement}function c(m,u){i.drawElements(n,u,r,m*o),t.update(u,n,1)}function d(m,u,p){p!==0&&(i.drawElementsInstanced(n,u,r,m*o,p),t.update(u,n,p))}function h(m,u,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,m,0,p);let S=0;for(let g=0;g<p;g++)S+=u[g];t.update(S,n,1)}this.setMode=s,this.setIndex=l,this.render=c,this.renderInstances=d,this.renderMultiDraw=h}function J0(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,l){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=l*(r/3);break;case i.LINES:t.lines+=l*(r/2);break;case i.LINE_STRIP:t.lines+=l*(r-1);break;case i.LINE_LOOP:t.lines+=l*r;break;case i.POINTS:t.points+=l*r;break;default:at("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Q0(i,e,t){const n=new WeakMap,s=new pt;function r(o,l,c){const d=o.morphTargetInfluences,h=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,m=h!==void 0?h.length:0;let u=n.get(l);if(u===void 0||u.count!==m){let O=function(){f.dispose(),n.delete(l),l.removeEventListener("dispose",O)};u!==void 0&&u.texture.dispose();const p=l.morphAttributes.position!==void 0,_=l.morphAttributes.normal!==void 0,S=l.morphAttributes.color!==void 0,g=l.morphAttributes.position||[],x=l.morphAttributes.normal||[],w=l.morphAttributes.color||[];let L=0;p===!0&&(L=1),_===!0&&(L=2),S===!0&&(L=3);let M=l.attributes.position.count*L,R=1;M>e.maxTextureSize&&(R=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);const y=new Float32Array(M*R*4*m),f=new xc(y,M,R,m);f.type=Qt,f.needsUpdate=!0;const E=L*4;for(let T=0;T<m;T++){const P=g[T],B=x[T],N=w[T],D=M*R*4*T;for(let k=0;k<P.count;k++){const $=k*E;p===!0&&(s.fromBufferAttribute(P,k),y[D+$+0]=s.x,y[D+$+1]=s.y,y[D+$+2]=s.z,y[D+$+3]=0),_===!0&&(s.fromBufferAttribute(B,k),y[D+$+4]=s.x,y[D+$+5]=s.y,y[D+$+6]=s.z,y[D+$+7]=0),S===!0&&(s.fromBufferAttribute(N,k),y[D+$+8]=s.x,y[D+$+9]=s.y,y[D+$+10]=s.z,y[D+$+11]=N.itemSize===4?s.w:1)}}u={count:m,texture:f,size:new $e(M,R)},n.set(l,u),l.addEventListener("dispose",O)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let p=0;for(let S=0;S<d.length;S++)p+=d[S];const _=l.morphTargetsRelative?1:1-p;c.getUniforms().setValue(i,"morphTargetBaseInfluence",_),c.getUniforms().setValue(i,"morphTargetInfluences",d)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function ex(i,e,t,n,s){let r=new WeakMap;function o(d){const h=s.render.frame,m=d.geometry,u=e.get(d,m);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),d.isInstancedMesh&&(d.hasEventListener("dispose",c)===!1&&d.addEventListener("dispose",c),r.get(d)!==h&&(t.update(d.instanceMatrix,i.ARRAY_BUFFER),d.instanceColor!==null&&t.update(d.instanceColor,i.ARRAY_BUFFER),r.set(d,h))),d.isSkinnedMesh){const p=d.skeleton;r.get(p)!==h&&(p.update(),r.set(p,h))}return u}function l(){r=new WeakMap}function c(d){const h=d.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:l}}const tx={[Kl]:"LINEAR_TONE_MAPPING",[Zl]:"REINHARD_TONE_MAPPING",[Jl]:"CINEON_TONE_MAPPING",[La]:"ACES_FILMIC_TONE_MAPPING",[ec]:"AGX_TONE_MAPPING",[tc]:"NEUTRAL_TONE_MAPPING",[Ql]:"CUSTOM_TONE_MAPPING"};function nx(i,e,t,n,s,r){const o=new un(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let l=null,c=null,d=null;const h=new Wt;h.setAttribute("position",new wt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new wt([0,2,0,0,2,0],2));const m=new If({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new ut(h,m),p=new Wf(-1,1,1,-1,0,1);let _=null,S=null,g=!1,x,w=null,L=[],M=!1,R=performance.now();this.setSize=function(y,f){o.setSize(y,f),l!==null&&l.setSize(y,f),c!==null&&c.setSize(y,f);for(let E=0;E<L.length;E++){const O=L[E];O.setSize&&O.setSize(y,f)}},this.setEffects=function(y){L=y,M=L.length>0&&L[0].isRenderPass===!0;const f=o.width,E=o.height;L.length>0&&l===null&&(l=new un(f,E,{type:fn,depthBuffer:!1,stencilBuffer:!1}),c=new un(f,E,{type:fn,depthBuffer:!1,stencilBuffer:!1}));const O=s===!0&&L.some(T=>T.needsDepthTexture===!0);O!==(o.depthTexture!==null)&&(O===!0&&d===null&&(d=new Ti(f,E),r===!0&&(d.format=vn,d.type=Ei)),o.dispose(),o.depthTexture=O?d:null,o.resolveDepthBuffer=O,o.storeMultisampledDepthBuffer=O);for(let T=0;T<L.length;T++){const P=L[T];P.setSize&&P.setSize(f,E),O&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(d)}},this.begin=function(y,f){if(g||y.toneMapping===yn&&L.length===0)return!1;if(w=f,f!==null){const E=f.width,O=f.height;(o.width!==E||o.height!==O)&&this.setSize(E,O)}return M===!1&&y.setRenderTarget(o),x=y.toneMapping,y.toneMapping=yn,!0},this.hasRenderPass=function(){return M},this.end=function(y){y.toneMapping=x,g=!0;const f=performance.now(),E=(f-R)/1e3;R=f;let O=o,T=l;for(let P=0;P<L.length;P++){const B=L[P];B.enabled!==!1&&(B.render(y,T,O,E),B.needsSwap!==!1&&(O=T,T=T===l?c:l))}if(_!==y.outputColorSpace||S!==y.toneMapping){_=y.outputColorSpace,S=y.toneMapping,m.defines={},nt.getTransfer(_)===lt&&(m.defines.SRGB_TRANSFER="");const P=tx[S];P&&(m.defines[P]=""),m.needsUpdate=!0}m.uniforms.tDiffuse.value=O.texture,y.setRenderTarget(w),y.render(u,p),w=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),d!==null&&d.dispose(),h.dispose(),m.dispose()}}const Ic=new Rt,Uc=new Ti(1,1),Fc=new yc(1),Oc=new xc,Bc=new cf,zc=new Ec,cl=[],dl=[],ul=new Float32Array(16),hl=new Float32Array(9),fl=new Float32Array(4);function Li(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=cl[s];if(r===void 0&&(r=new Float32Array(s),cl[s]=r),e!==0){n.toArray(r,0);for(let o=1,l=0;o!==e;++o)l+=t,i[o].toArray(r,l)}return r}function yt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Tt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Qs(i,e){let t=dl[e];t===void 0&&(t=new Int32Array(e),dl[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function ix(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function sx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2fv(this.addr,e),Tt(t,e)}}function rx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(yt(t,e))return;i.uniform3fv(this.addr,e),Tt(t,e)}}function ax(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4fv(this.addr,e),Tt(t,e)}}function ox(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Tt(t,e)}else{if(yt(t,n))return;fl.set(n),i.uniformMatrix2fv(this.addr,!1,fl),Tt(t,n)}}function lx(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Tt(t,e)}else{if(yt(t,n))return;hl.set(n),i.uniformMatrix3fv(this.addr,!1,hl),Tt(t,n)}}function cx(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Tt(t,e)}else{if(yt(t,n))return;ul.set(n),i.uniformMatrix4fv(this.addr,!1,ul),Tt(t,n)}}function dx(i,e){const t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function ux(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2iv(this.addr,e),Tt(t,e)}}function hx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;i.uniform3iv(this.addr,e),Tt(t,e)}}function fx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4iv(this.addr,e),Tt(t,e)}}function px(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function mx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2uiv(this.addr,e),Tt(t,e)}}function xx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;i.uniform3uiv(this.addr,e),Tt(t,e)}}function gx(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4uiv(this.addr,e),Tt(t,e)}}function er(i){return i.version===0&&(i.compareFunction=hc,i.needsUpdate=!0),i}function _x(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=er(Uc):r=Ic,t.setTexture2D(e||r,s)}function vx(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Bc,s)}function bx(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=er(Fc):r=zc,t.setTextureCube(e||r,s)}function Mx(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Oc,s)}function Sx(i){switch(i){case 5126:return ix;case 35664:return sx;case 35665:return rx;case 35666:return ax;case 35674:return ox;case 35675:return lx;case 35676:return cx;case 5124:case 35670:return dx;case 35667:case 35671:return ux;case 35668:case 35672:return hx;case 35669:case 35673:return fx;case 5125:return px;case 36294:return mx;case 36295:return xx;case 36296:return gx;case 35678:case 36198:case 36298:case 36306:case 35682:return _x;case 35679:case 36299:case 36307:return vx;case 35680:case 36300:case 36308:case 36293:return bx;case 36289:case 36303:case 36311:case 36292:return Mx}}function Ex(i,e){i.uniform1fv(this.addr,e)}function yx(i,e){const t=Li(e,this.size,2);i.uniform2fv(this.addr,t)}function Tx(i,e){const t=Li(e,this.size,3);i.uniform3fv(this.addr,t)}function Ax(i,e){const t=Li(e,this.size,4);i.uniform4fv(this.addr,t)}function wx(i,e){const t=Li(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Rx(i,e){const t=Li(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Nx(i,e){const t=Li(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Cx(i,e){i.uniform1iv(this.addr,e)}function Lx(i,e){i.uniform2iv(this.addr,e)}function Px(i,e){i.uniform3iv(this.addr,e)}function Dx(i,e){i.uniform4iv(this.addr,e)}function Ix(i,e){i.uniform1uiv(this.addr,e)}function Ux(i,e){i.uniform2uiv(this.addr,e)}function Fx(i,e){i.uniform3uiv(this.addr,e)}function Ox(i,e){i.uniform4uiv(this.addr,e)}function Bx(i,e,t){const n=this.cache,s=e.length,r=Qs(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=er(Uc):o=Ic;for(let l=0;l!==s;++l)t.setTexture2D(e[l]||o,r[l])}function zx(i,e,t){const n=this.cache,s=e.length,r=Qs(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Bc,r[o])}function Gx(i,e,t){const n=this.cache,s=e.length,r=Qs(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=er(Fc):o=zc;for(let l=0;l!==s;++l)t.setTextureCube(e[l]||o,r[l])}function kx(i,e,t){const n=this.cache,s=e.length,r=Qs(t,s);yt(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Oc,r[o])}function Hx(i){switch(i){case 5126:return Ex;case 35664:return yx;case 35665:return Tx;case 35666:return Ax;case 35674:return wx;case 35675:return Rx;case 35676:return Nx;case 5124:case 35670:return Cx;case 35667:case 35671:return Lx;case 35668:case 35672:return Px;case 35669:case 35673:return Dx;case 5125:return Ix;case 36294:return Ux;case 36295:return Fx;case 36296:return Ox;case 35678:case 36198:case 36298:case 36306:case 35682:return Bx;case 35679:case 36299:case 36307:return zx;case 35680:case 36300:case 36308:case 36293:return Gx;case 36289:case 36303:case 36311:case 36292:return kx}}class jx{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Sx(t.type)}}class Vx{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Hx(t.type)}}class Wx{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const l=s[r];l.setValue(e,t[l.id],n)}}}const Dr=/(\w+)(\])?(\[|\.)?/g;function pl(i,e){i.seq.push(e),i.map[e.id]=e}function Xx(i,e,t){const n=i.name,s=n.length;for(Dr.lastIndex=0;;){const r=Dr.exec(n),o=Dr.lastIndex;let l=r[1];const c=r[2]==="]",d=r[3];if(c&&(l=l|0),d===void 0||d==="["&&o+2===s){pl(t,d===void 0?new jx(l,i,e):new Vx(l,i,e));break}else{let m=t.map[l];m===void 0&&(m=new Wx(l),pl(t,m)),t=m}}}class ks{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){const l=e.getActiveUniform(t,o),c=e.getUniformLocation(t,l.name);Xx(l,c,this)}const s=[],r=[];for(const o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){const l=t[r],c=n[l.id];c.needsUpdate!==!1&&l.setValue(e,c.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const o=e[s];o.id in t&&n.push(o)}return n}}function ml(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const qx=37297;let $x=0;function Yx(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){const l=o+1;n.push(`${l===e?">":" "} ${l}: ${t[o]}`)}return n.join(`
`)}const xl=new ze;function Kx(i){nt._getMatrix(xl,nt.workingColorSpace,i);const e=`mat3( ${xl.elements.map(t=>t.toFixed(4))} )`;switch(nt.getTransfer(i)){case Xs:return[e,"LinearTransferOETF"];case lt:return[e,"sRGBTransferOETF"];default:return Oe("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function gl(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const l=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+Yx(i.getShaderSource(e),l)}else return r}function Zx(i,e){const t=Kx(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Jx={[Kl]:"Linear",[Zl]:"Reinhard",[Jl]:"Cineon",[La]:"ACESFilmic",[ec]:"AgX",[tc]:"Neutral",[Ql]:"Custom"};function Qx(i,e){const t=Jx[e];return t===void 0?(Oe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Cs=new X;function eg(){nt.getLuminanceCoefficients(Cs);const i=Cs.x.toFixed(4),e=Cs.y.toFixed(4),t=Cs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function tg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ki).join(`
`)}function ng(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function ig(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),o=r.name;let l=1;r.type===i.FLOAT_MAT2&&(l=2),r.type===i.FLOAT_MAT3&&(l=3),r.type===i.FLOAT_MAT4&&(l=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:l}}return t}function ki(i){return i!==""}function _l(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function vl(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const sg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ra(i){return i.replace(sg,rg)}function rg(i,e){const t=We[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Ra(t)}const ag=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function bl(i){return i.replace(ag,og)}function og(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ml(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}const lg={[Is]:"SHADOWMAP_TYPE_PCF",[Gi]:"SHADOWMAP_TYPE_VSM"};function cg(i){return lg[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const dg={[Zn]:"ENVMAP_MODE_REFRACTION"};function ug(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":dg[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const hg={[Yl]:"ENVMAP_BLENDING_MULTIPLY",[Ah]:"ENVMAP_BLENDING_MIX",[wh]:"ENVMAP_BLENDING_ADD"};function fg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":hg[i.combine]||"ENVMAP_BLENDING_NONE"}function pg(i,e,t,n){const s=i.getContext(),r=t.defines;let o=t.vertexShader,l=t.fragmentShader;const c=cg(t),d=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=ug(t),m=fg(t),u=tg(t),p=ng(r),_=s.createProgram();let S,g,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(S=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ki).join(`
`),S.length>0&&(S+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(ki).join(`
`),g.length>0&&(g+=`
`)):(S=[Ml(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ki).join(`
`),g=[Ml(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",t.envMap?"#define "+m:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==yn?"#define TONE_MAPPING":"",t.toneMapping!==yn?We.tonemapping_pars_fragment:"",t.toneMapping!==yn?Qx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",We.colorspace_pars_fragment,Zx("linearToOutputTexel",t.outputColorSpace),eg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ki).join(`
`)),o=Ra(o),o=_l(o,t),o=vl(o,t),l=Ra(l),l=_l(l,t),l=vl(l,t),o=bl(o),l=bl(l),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,S=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,g=["#define varying in",t.glslVersion===Ro?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ro?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);const w=x+S+o,L=x+g+l,M=ml(s,s.VERTEX_SHADER,w),R=ml(s,s.FRAGMENT_SHADER,L);s.attachShader(_,M),s.attachShader(_,R),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function y(T){if(i.debug.checkShaderErrors){const P=s.getProgramInfoLog(_)||"",B=s.getShaderInfoLog(M)||"",N=s.getShaderInfoLog(R)||"",D=P.trim(),k=B.trim(),$=N.trim();let W=!0,ee=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(W=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,M,R);else{const z=gl(s,M,"vertex"),Z=gl(s,R,"fragment");at("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+D+`
`+z+`
`+Z)}else D!==""?Oe("WebGLProgram: Program Info Log:",D):(k===""||$==="")&&(ee=!1);ee&&(T.diagnostics={runnable:W,programLog:D,vertexShader:{log:k,prefix:S},fragmentShader:{log:$,prefix:g}})}s.deleteShader(M),s.deleteShader(R),f=new ks(s,_),E=ig(s,_)}let f;this.getUniforms=function(){return f===void 0&&y(this),f};let E;this.getAttributes=function(){return E===void 0&&y(this),E};let O=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return O===!1&&(O=s.getProgramParameter(_,qx)),O},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=$x++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=M,this.fragmentShader=R,this}let mg=0;class xg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new gg(e),t.set(e,n)),n}}class gg{constructor(e){this.id=mg++,this.code=e,this.usedTimes=0}}function _g(i){return i===Jn||i===js||i===Vs}function vg(i,e,t,n,s,r){const o=new gc,l=new xg,c=new Set,d=[],h=new Map,m=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(f){return c.add(f),f===0?"uv":`uv${f}`}function _(f,E,O,T,P,B){const N=T.fog,D=P.geometry,k=f.isMeshStandardMaterial||f.isMeshLambertMaterial||f.isMeshPhongMaterial?T.environment:null,$=f.isMeshStandardMaterial||f.isMeshLambertMaterial&&!f.envMap||f.isMeshPhongMaterial&&!f.envMap,W=e.get(f.envMap||k,$),ee=u[f.type];let z=n.precision;f.precision!==null&&(z=n.getMaxPrecision(f.precision),z!==f.precision&&Oe("WebGLProgram.getParameters:",f.precision,"not supported, using",z,"instead."));const Z=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,ce=Z!==void 0?Z.length:0;let ge=0;D.morphAttributes.position!==void 0&&(ge=1),D.morphAttributes.normal!==void 0&&(ge=2),D.morphAttributes.color!==void 0&&(ge=3);let Be,J,ue,Me;if(ee){const xe=ln[ee];Be=xe.vertexShader,J=xe.fragmentShader}else{Be=f.vertexShader,J=f.fragmentShader;const xe=l.getVertexShaderStage(f),Ve=l.getFragmentShaderStage(f);l.update(f,xe,Ve),ue=xe.id,Me=Ve.id}const Te=i.getRenderTarget(),re=i.state.buffers.depth.getReversed(),Le=P.isInstancedMesh===!0,Je=P.isBatchedMesh===!0,Ae=!!f.map,Xe=!!f.matcap,qe=!!W,He=qe&&W.isPMREMTexture===!0,mt=!!f.aoMap,ct=!!f.lightMap,vt=!!f.bumpMap&&f.wireframe===!1,st=!!f.normalMap,St=!!f.displacementMap,I=!!f.emissiveMap,be=!!f.metalnessMap,tt=!!f.roughnessMap,Ge=f.anisotropy>0,U=f.clearcoat>0,ot=f.diffuseRoughness>0,Qe=f.dispersion>0,ke=f.retroreflectivity>0,de=f.iridescence>0,De=f.sheen>0,Ne=f.transmission>0,we=Ge&&!!f.anisotropyMap,A=U&&!!f.clearcoatMap,v=U&&!!f.clearcoatNormalMap,G=U&&!!f.clearcoatRoughnessMap,ne=ot&&!!f.diffuseRoughnessMap,Q=de&&!!f.iridescenceMap,le=de&&!!f.iridescenceThicknessMap,te=De&&!!f.sheenColorMap,j=De&&!!f.sheenRoughnessMap,Y=!!f.specularMap,ae=!!f.specularColorMap,Se=!!f.specularIntensityMap,C=Ne&&!!f.transmissionMap,K=Ne&&!!f.thicknessMap,ie=!!f.gradientMap,oe=!!f.alphaMap,pe=f.alphaTest>0,me=!!f.alphaHash,Ue=!!f.extensions;let se=yn;f.toneMapped&&(Te===null||Te.isXRRenderTarget===!0)&&(se=i.toneMapping);const je=He?W.isCompressedCubeTexture?W.image[0].mipmaps:W.mipmaps:null,Ce={shaderID:ee,shaderType:f.type,shaderName:f.name,vertexShader:Be,fragmentShader:J,defines:f.defines,customVertexShaderID:ue,customFragmentShaderID:Me,isRawShaderMaterial:f.isRawShaderMaterial===!0,glslVersion:f.glslVersion,precision:z,batching:Je,batchingColor:Je&&P._colorsTexture!==null,instancing:Le,instancingColor:Le&&P.instanceColor!==null,instancingMorph:Le&&P.morphTexture!==null,outputColorSpace:Te===null?i.outputColorSpace:Te.isXRRenderTarget===!0?Te.texture.colorSpace:nt.workingColorSpace,alphaToCoverage:!!f.alphaToCoverage,map:Ae,matcap:Xe,envMap:qe,envMapMode:qe&&W.mapping,envMapPMREM:He,envMapMaxLod:He?je.length-1:null,envMapSize:He?je[0].width:null,aoMap:mt,lightMap:ct,bumpMap:vt,normalMap:st,displacementMap:St,emissiveMap:I,normalMapObjectSpace:st&&f.normalMapType===Ch,normalMapTangentSpace:st&&f.normalMapType===Aa,packedNormalMap:st&&f.normalMapType===Aa&&_g(f.normalMap.format),metalnessMap:be,roughnessMap:tt,anisotropy:Ge,anisotropyMap:we,clearcoat:U,clearcoatMap:A,clearcoatNormalMap:v,clearcoatRoughnessMap:G,diffuseRoughness:ot,diffuseRoughnessMap:ne,dispersion:Qe,retroreflection:ke,iridescence:de,iridescenceMap:Q,iridescenceThicknessMap:le,sheen:De,sheenColorMap:te,sheenRoughnessMap:j,specularMap:Y,specularColorMap:ae,specularIntensityMap:Se,transmission:Ne,transmissionMap:C,thicknessMap:K,gradientMap:ie,opaque:f.transparent===!1&&f.blending===ji&&f.alphaToCoverage===!1,alphaMap:oe,alphaTest:pe,alphaHash:me,combine:f.combine,mapUv:Ae&&p(f.map.channel),aoMapUv:mt&&p(f.aoMap.channel),lightMapUv:ct&&p(f.lightMap.channel),bumpMapUv:vt&&p(f.bumpMap.channel),normalMapUv:st&&p(f.normalMap.channel),displacementMapUv:St&&p(f.displacementMap.channel),emissiveMapUv:I&&p(f.emissiveMap.channel),metalnessMapUv:be&&p(f.metalnessMap.channel),roughnessMapUv:tt&&p(f.roughnessMap.channel),anisotropyMapUv:we&&p(f.anisotropyMap.channel),clearcoatMapUv:A&&p(f.clearcoatMap.channel),clearcoatNormalMapUv:v&&p(f.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&p(f.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ne&&p(f.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&p(f.iridescenceMap.channel),iridescenceThicknessMapUv:le&&p(f.iridescenceThicknessMap.channel),sheenColorMapUv:te&&p(f.sheenColorMap.channel),sheenRoughnessMapUv:j&&p(f.sheenRoughnessMap.channel),specularMapUv:Y&&p(f.specularMap.channel),specularColorMapUv:ae&&p(f.specularColorMap.channel),specularIntensityMapUv:Se&&p(f.specularIntensityMap.channel),transmissionMapUv:C&&p(f.transmissionMap.channel),thicknessMapUv:K&&p(f.thicknessMap.channel),alphaMapUv:oe&&p(f.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(st||Ge),vertexNormals:!!D.attributes.normal,vertexColors:f.vertexColors,vertexAlphas:f.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!D.attributes.uv&&(Ae||oe),fog:!!N,useFog:f.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:f.wireframe===!1&&(f.flatShading===!0||D.attributes.normal===void 0&&st===!1&&(f.isMeshLambertMaterial||f.isMeshPhongMaterial||f.isMeshStandardMaterial||f.isMeshPhysicalMaterial)),sizeAttenuation:f.sizeAttenuation===!0,logarithmicDepthBuffer:m,reversedDepthBuffer:re,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:ce,morphTextureStride:ge,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(xe=>xe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:f.dithering,shadowMapEnabled:i.shadowMap.enabled&&O.length>0,shadowMapType:i.shadowMap.type,toneMapping:se,decodeVideoTexture:Ae&&f.map.isVideoTexture===!0&&nt.getTransfer(f.map.colorSpace)===lt,decodeVideoTextureEmissive:I&&f.emissiveMap.isVideoTexture===!0&&nt.getTransfer(f.emissiveMap.colorSpace)===lt,premultipliedAlpha:f.premultipliedAlpha,doubleSided:f.side===cn,flipSided:f.side===Ft,useDepthPacking:f.depthPacking>=0,depthPacking:f.depthPacking||0,index0AttributeName:f.index0AttributeName,extensionClipCullDistance:Ue&&f.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ue&&f.extensions.multiDraw===!0||Je)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:f.customProgramCacheKey()};return Ce.vertexUv1s=c.has(1),Ce.vertexUv2s=c.has(2),Ce.vertexUv3s=c.has(3),c.clear(),Ce}function S(f){const E=[];if(f.shaderID?E.push(f.shaderID):(E.push(f.customVertexShaderID),E.push(f.customFragmentShaderID)),f.defines!==void 0)for(const O in f.defines)E.push(O),E.push(f.defines[O]);return f.isRawShaderMaterial===!1&&(g(E,f),x(E,f)),E.push(f.customProgramCacheKey),E.join()}function g(f,E){f.push(E.precision),f.push(E.outputColorSpace),f.push(E.envMapMode),f.push(E.envMapPMREM),f.push(E.envMapMaxLod),f.push(E.envMapSize),f.push(E.mapUv),f.push(E.alphaMapUv),f.push(E.lightMapUv),f.push(E.aoMapUv),f.push(E.bumpMapUv),f.push(E.normalMapUv),f.push(E.displacementMapUv),f.push(E.emissiveMapUv),f.push(E.metalnessMapUv),f.push(E.roughnessMapUv),f.push(E.anisotropyMapUv),f.push(E.clearcoatMapUv),f.push(E.clearcoatNormalMapUv),f.push(E.clearcoatRoughnessMapUv),f.push(E.diffuseRoughnessMapUv),f.push(E.iridescenceMapUv),f.push(E.iridescenceThicknessMapUv),f.push(E.sheenColorMapUv),f.push(E.sheenRoughnessMapUv),f.push(E.specularMapUv),f.push(E.specularColorMapUv),f.push(E.specularIntensityMapUv),f.push(E.transmissionMapUv),f.push(E.thicknessMapUv),f.push(E.combine),f.push(E.fogExp2),f.push(E.sizeAttenuation),f.push(E.morphTargetsCount),f.push(E.numSunLights),f.push(E.numDirLights),f.push(E.numPointLights),f.push(E.numSpotLights),f.push(E.numSpotLightMaps),f.push(E.numHemiLights),f.push(E.numRectAreaLights),f.push(E.numSunLightShadows),f.push(E.numDirLightShadows),f.push(E.numPointLightShadows),f.push(E.numSpotLightShadows),f.push(E.numSpotLightShadowsWithMaps),f.push(E.numLightProbeGrids),f.push(E.shadowMapType),f.push(E.toneMapping),f.push(E.numClippingPlanes),f.push(E.numClipIntersection),f.push(E.depthPacking)}function x(f,E){o.disableAll(),E.instancing&&o.enable(0),E.instancingColor&&o.enable(1),E.instancingMorph&&o.enable(2),E.matcap&&o.enable(3),E.envMap&&o.enable(4),E.normalMapObjectSpace&&o.enable(5),E.normalMapTangentSpace&&o.enable(6),E.clearcoat&&o.enable(7),E.iridescence&&o.enable(8),E.alphaTest&&o.enable(9),E.vertexColors&&o.enable(10),E.vertexAlphas&&o.enable(11),E.vertexUv1s&&o.enable(12),E.vertexUv2s&&o.enable(13),E.vertexUv3s&&o.enable(14),E.vertexTangents&&o.enable(15),E.anisotropy&&o.enable(16),E.alphaHash&&o.enable(17),E.batching&&o.enable(18),E.dispersion&&o.enable(19),E.retroreflection&&o.enable(24),E.diffuseRoughness&&o.enable(25),E.batchingColor&&o.enable(20),E.gradientMap&&o.enable(21),E.packedNormalMap&&o.enable(22),E.vertexNormals&&o.enable(23),f.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),E.numLightProbeGrids>0&&o.enable(22),E.hasPositionAttribute&&o.enable(23),f.push(o.mask)}function w(f){const E=u[f.type];let O;if(E){const T=ln[E];O=Lf.clone(T.uniforms)}else O=f.uniforms;return O}function L(f,E){let O=h.get(E);return O!==void 0?++O.usedTimes:(O=new pg(i,E,f,s),d.push(O),h.set(E,O)),O}function M(f){if(--f.usedTimes===0){const E=d.indexOf(f);d[E]=d[d.length-1],d.pop(),h.delete(f.cacheKey),f.destroy()}}function R(f){l.remove(f)}function y(){l.dispose()}return{getParameters:_,getProgramCacheKey:S,getUniforms:w,acquireProgram:L,releaseProgram:M,releaseShaderCache:R,programs:d,dispose:y}}function bg(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let l=i.get(o);return l===void 0&&(l={},i.set(o,l)),l}function n(o){i.delete(o)}function s(o,l,c){i.get(o)[l]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Mg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Sl(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function El(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(u){let p=0;return u.isInstancedMesh&&(p+=2),u.isSkinnedMesh&&(p+=1),p}function l(u,p,_,S,g,x){let w=i[e];return w===void 0?(w={id:u.id,object:u,geometry:p,material:_,materialVariant:o(u),groupOrder:S,renderOrder:u.renderOrder,z:g,group:x},i[e]=w):(w.id=u.id,w.object=u,w.geometry=p,w.material=_,w.materialVariant=o(u),w.groupOrder=S,w.renderOrder=u.renderOrder,w.z=g,w.group=x),e++,w}function c(u,p,_,S,g,x,w){w.reversedDepth===!0&&(g=-g);const L=l(u,p,_,S,g,x);_.transmission>0?n.push(L):_.transparent===!0?s.push(L):t.push(L)}function d(u,p,_,S,g,x){const w=l(u,p,_,S,g,x);_.transmission>0?n.unshift(w):_.transparent===!0?s.unshift(w):t.unshift(w)}function h(u,p){t.length>1&&t.sort(u||Mg),n.length>1&&n.sort(p||Sl),s.length>1&&s.sort(p||Sl)}function m(){for(let u=e,p=i.length;u<p;u++){const _=i[u];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:d,finish:m,sort:h}}function Sg(){let i=new WeakMap;function e(n,s){const r=i.get(n);let o;return r===void 0?(o=new El,i.set(n,[o])):s>=r.length?(o=new El,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Eg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new X,color:new Ze};break;case"SpotLight":t={position:new X,direction:new X,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new X,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new X,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":t={color:new Ze,position:new X,halfWidth:new X,halfHeight:new X};break}return i[e.id]=t,t}}}function yg(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new $e};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new $e};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new $e,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Tg=0;function Ag(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function wg(i){const e=new Eg,t=yg(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new X,r=new xt,o=new xt;function l(d){let h=0,m=0,u=0,p=0,_=0,S=0,g=0,x=0,w=0,L=0,M=0,R=0,y=0,f=0,E=0,O=0;d.sort(Ag);for(let P=0,B=d.length;P<B;P++){const N=d[P],D=N.color,k=N.intensity,$=N.distance;let W=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===Jn?W=N.shadow.map.texture:W=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)h+=D.r*k,m+=D.g*k,u+=D.b*k;else if(N.isSunLight){const ee=e.get(N);if(ee.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){const z=N.shadow,Z=t.get(N);Z.shadowIntensity=z.intensity,Z.shadowBias=z.bias,Z.shadowNormalBias=z.normalBias,Z.shadowRadius=z.radius,Z.shadowMapSize.copy(z.mapSize).multiply(z.getFrameExtents()),n.sunShadow[_]=Z,n.sunShadowMap[_]=W;const ce=z.getViewportCount();for(let ge=0;ge<ce;ge++)n.sunShadowMatrix[S+ge]=z.getMatrix(ge),n.sunShadowCascade[S+ge]=z._cascadeData[ge];S+=ce,_++}n.sun[p]=ee,p++}else if(N.isDirectionalLight){const ee=e.get(N);if(ee.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){const z=N.shadow,Z=t.get(N);Z.shadowIntensity=z.intensity,Z.shadowBias=z.bias,Z.shadowNormalBias=z.normalBias,Z.shadowRadius=z.radius,Z.shadowMapSize=z.mapSize,n.directionalShadow[g]=Z,n.directionalShadowMap[g]=W,n.directionalShadowMatrix[g]=N.shadow.matrix,R++}n.directional[g]=ee,g++}else if(N.isSpotLight){const ee=e.get(N);ee.position.setFromMatrixPosition(N.matrixWorld),ee.color.copy(D).multiplyScalar(k),ee.distance=$,ee.coneCos=Math.cos(N.angle),ee.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),ee.decay=N.decay,n.spot[w]=ee;const z=N.shadow;if(N.map&&(n.spotLightMap[E]=N.map,E++,z.updateMatrices(N),N.castShadow&&O++),n.spotLightMatrix[w]=z.matrix,N.castShadow){const Z=t.get(N);Z.shadowIntensity=z.intensity,Z.shadowBias=z.bias,Z.shadowNormalBias=z.normalBias,Z.shadowRadius=z.radius,Z.shadowMapSize=z.mapSize,n.spotShadow[w]=Z,n.spotShadowMap[w]=W,f++}w++}else if(N.isRectAreaLight){const ee=e.get(N);ee.color.copy(D).multiplyScalar(k),ee.halfWidth.set(N.width*.5,0,0),ee.halfHeight.set(0,N.height*.5,0),n.rectArea[L]=ee,L++}else if(N.isPointLight){const ee=e.get(N);if(ee.color.copy(N.color).multiplyScalar(N.intensity),ee.distance=N.distance,ee.decay=N.decay,N.castShadow){const z=N.shadow,Z=t.get(N);Z.shadowIntensity=z.intensity,Z.shadowBias=z.bias,Z.shadowNormalBias=z.normalBias,Z.shadowRadius=z.radius,Z.shadowMapSize=z.mapSize,Z.shadowCameraNear=z.camera.near,Z.shadowCameraFar=z.camera.far,n.pointShadow[x]=Z,n.pointShadowMap[x]=W,n.pointShadowMatrix[x]=N.shadow.matrix,y++}n.point[x]=ee,x++}else if(N.isHemisphereLight){const ee=e.get(N);ee.skyColor.copy(N.color).multiplyScalar(k),ee.groundColor.copy(N.groundColor).multiplyScalar(k),n.hemi[M]=ee,M++}}L>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=_e.LTC_FLOAT_1,n.rectAreaLTC2=_e.LTC_FLOAT_2):(n.rectAreaLTC1=_e.LTC_HALF_1,n.rectAreaLTC2=_e.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=m,n.ambient[2]=u;const T=n.hash;(T.sunLength!==p||T.directionalLength!==g||T.pointLength!==x||T.spotLength!==w||T.rectAreaLength!==L||T.hemiLength!==M||T.numSunShadows!==_||T.numDirectionalShadows!==R||T.numPointShadows!==y||T.numSpotShadows!==f||T.numSpotMaps!==E)&&(n.sun.length=p,n.directional.length=g,n.spot.length=w,n.rectArea.length=L,n.point.length=x,n.hemi.length=M,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=S,n.sunShadowCascade.length=S,n.directionalShadow.length=R,n.directionalShadowMap.length=R,n.directionalShadowMatrix.length=R,n.pointShadow.length=y,n.pointShadowMap.length=y,n.pointShadowMatrix.length=y,n.spotShadow.length=f,n.spotShadowMap.length=f,n.spotLightMatrix.length=f+E-O,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=O,T.sunLength=p,T.directionalLength=g,T.pointLength=x,T.spotLength=w,T.rectAreaLength=L,T.hemiLength=M,T.numSunShadows=_,T.numDirectionalShadows=R,T.numPointShadows=y,T.numSpotShadows=f,T.numSpotMaps=E,n.version=Tg++)}function c(d,h){let m=0,u=0,p=0,_=0,S=0,g=0;const x=h.matrixWorldInverse;for(let w=0,L=d.length;w<L;w++){const M=d[w];if(M.isSunLight){const R=n.sun[m];R.direction.setFromMatrixPosition(M.matrixWorld),R.direction.transformDirection(x),m++}else if(M.isDirectionalLight){const R=n.directional[u];R.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(x),u++}else if(M.isSpotLight){const R=n.spot[_];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(x),R.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(x),_++}else if(M.isRectAreaLight){const R=n.rectArea[S];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(x),o.identity(),r.copy(M.matrixWorld),r.premultiply(x),o.extractRotation(r),R.halfWidth.set(M.width*.5,0,0),R.halfHeight.set(0,M.height*.5,0),R.halfWidth.applyMatrix4(o),R.halfHeight.applyMatrix4(o),S++}else if(M.isPointLight){const R=n.point[p];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(x),p++}else if(M.isHemisphereLight){const R=n.hemi[g];R.direction.setFromMatrixPosition(M.matrixWorld),R.direction.transformDirection(x),g++}}}return{setup:l,setupView:c,state:n}}function yl(i){const e=new wg(i),t=[],n=[],s=[];function r(m){h.camera=m,t.length=0,n.length=0,s.length=0}function o(m){m.isLightProbeGrid?s.push(m):t.push(m)}function l(m){n.push(m)}function c(){e.setup(t),s.sort((m,u)=>m.priority-u.priority||m.id-u.id)}function d(m){e.setupView(t,m)}const h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:d,pushLight:o,pushShadow:l}}function Rg(i){let e=new WeakMap;function t(s,r=0){const o=e.get(s);let l;return o===void 0?(l=new yl(i),e.set(s,[l])):r>=o.length?(l=new yl(i),o.push(l)):l=o[r],l}function n(){e=new WeakMap}return{get:t,dispose:n}}const Ng=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Cg=`uniform sampler2D shadow_pass;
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
}`,Lg=[new X(1,0,0),new X(-1,0,0),new X(0,1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1)],Pg=[new X(0,-1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1),new X(0,-1,0),new X(0,-1,0)],Tl=new xt,zi=new X,Ir=new X;function Dg(i,e,t){let n=new Zi;const s=new $e,r=new $e,o=new pt,l=new Uf,c=new Ff,d={},h=t.maxTextureSize,m={[Kn]:Ft,[Ft]:Kn,[cn]:cn},u=new Qn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new $e},radius:{value:4}},vertexShader:Ng,fragmentShader:Cg}),p=u.clone();p.defines.HORIZONTAL_PASS=1;const _=new Wt;_.setAttribute("position",new On(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const S=new ut(_,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Is;let x=this.type;this.render=function(y,f,E){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||y.length===0)return;this.type===oh&&(Oe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Is);const O=i.getRenderTarget(),T=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),B=i.state;B.setBlending(vi),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const N=x!==this.type;N&&f.traverse(function(D){D.material&&(Array.isArray(D.material)?D.material.forEach(k=>k.needsUpdate=!0):D.material.needsUpdate=!0)});for(let D=0,k=y.length;D<k;D++){const $=y[D],W=$.shadow;if(W===void 0){Oe("WebGLShadowMap:",$,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;s.copy(W.mapSize);const ee=W.getFrameExtents();s.multiply(ee),r.copy(W.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ee.x),s.x=r.x*ee.x,W.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ee.y),s.y=r.y*ee.y,W.mapSize.y=r.y));const z=i.state.buffers.depth.getReversed();if(W.camera._reversedDepth=z,W.map===null||N===!0){if(W.map!==null&&(W.map.depthTexture!==null&&(W.map.depthTexture.dispose(),W.map.depthTexture=null),W.map.dispose()),this.type===Gi){if($.isPointLight){Oe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}W.map=new un(s.x,s.y,{format:Jn,type:fn,minFilter:Ut,magFilter:Ut,generateMipmaps:!1}),W.map.texture.name=$.name+".shadowMap",W.map.depthTexture=new Ti(s.x,s.y,Qt),W.map.depthTexture.name=$.name+".shadowMapDepth",W.map.depthTexture.format=wn,W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=_t,W.map.depthTexture.magFilter=_t}else $.isPointLight?(W.map=new qa(s.x),W.map.depthTexture=new yc(s.x,hn)):(W.map=new un(s.x,s.y),W.map.depthTexture=new Ti(s.x,s.y,hn)),W.map.depthTexture.name=$.name+".shadowMap",W.map.depthTexture.format=wn,this.type===Is?(W.map.depthTexture.compareFunction=z?uc:dc,W.map.depthTexture.minFilter=Ut,W.map.depthTexture.magFilter=Ut):(W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=_t,W.map.depthTexture.magFilter=_t);W.camera.updateProjectionMatrix()}W.map.isWebGLCubeRenderTarget!==!0&&(W.map.width!==s.x||W.map.height!==s.y)&&W.map.setSize(s.x,s.y);const Z=W.map.isWebGLCubeRenderTarget?6:W.getViewportCount();$.isPointLight!==!0&&W.updateMatrices($,E);const ce=(W.camera.layers.mask&4294967294)!==0?W.camera.layers:E.layers;for(let ge=0;ge<Z;ge++){const Be=W.getCamera(ge);if($.isPointLight){const J=W.camera,ue=W.matrix,Me=$.distance||J.far;Me!==J.far&&(J.far=Me,J.updateProjectionMatrix()),zi.setFromMatrixPosition($.matrixWorld),J.position.copy(zi),Ir.copy(J.position),Ir.add(Lg[ge]),J.up.copy(Pg[ge]),J.lookAt(Ir),J.updateMatrixWorld(),ue.makeTranslation(-zi.x,-zi.y,-zi.z),Tl.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),W._frustum.setFromProjectionMatrix(Tl,J.coordinateSystem,J.reversedDepth)}if(W.map.isWebGLCubeRenderTarget)i.setRenderTarget(W.map,ge),i.clear();else{ge===0&&(i.setRenderTarget(W.map),i.clear());const J=W.getViewport(ge);o.set(r.x*J.x,r.y*J.y,r.x*J.z,r.y*J.w),B.viewport(o)}n=W.getFrustum(ge),M(f,E,Be,$,ce,this.type)}W.isPointLightShadow!==!0&&this.type===Gi&&w(W,E),W.needsUpdate=!1}x=this.type,g.needsUpdate=!1,i.setRenderTarget(O,T,P)};function w(y,f){const E=e.update(S);u.defines.VSM_SAMPLES!==y.blurSamples&&(u.defines.VSM_SAMPLES=y.blurSamples,p.defines.VSM_SAMPLES=y.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),y.mapPass===null?y.mapPass=new un(s.x,s.y,{format:Jn,type:fn}):(y.mapPass.width!==y.map.width||y.mapPass.height!==y.map.height)&&y.mapPass.setSize(y.map.width,y.map.height),u.uniforms.shadow_pass.value=y.map.depthTexture,u.uniforms.resolution.value.set(y.map.width,y.map.height),u.uniforms.radius.value=y.radius,i.setRenderTarget(y.mapPass),i.clear(),i.renderBufferDirect(f,null,E,u,S,null),p.uniforms.shadow_pass.value=y.mapPass.texture,p.uniforms.resolution.value.set(y.map.width,y.map.height),p.uniforms.radius.value=y.radius,i.setRenderTarget(y.map),i.clear(),i.renderBufferDirect(f,null,E,p,S,null)}function L(y,f,E,O){let T=null;const P=E.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(P!==void 0)T=P;else if(T=E.isPointLight===!0?c:l,i.localClippingEnabled&&f.clipShadows===!0&&Array.isArray(f.clippingPlanes)&&f.clippingPlanes.length!==0||f.displacementMap&&f.displacementScale!==0||f.alphaMap&&f.alphaTest>0||f.map&&f.alphaTest>0||f.alphaToCoverage===!0){const B=T.uuid,N=f.uuid;let D=d[B];D===void 0&&(D={},d[B]=D);let k=D[N];k===void 0&&(k=T.clone(),D[N]=k,f.addEventListener("dispose",R)),T=k}if(T.visible=f.visible,T.wireframe=f.wireframe,O===Gi?T.side=f.shadowSide!==null?f.shadowSide:f.side:T.side=f.shadowSide!==null?f.shadowSide:m[f.side],T.alphaMap=f.alphaMap,T.alphaTest=f.alphaToCoverage===!0?.5:f.alphaTest,T.map=f.map,T.clipShadows=f.clipShadows,T.clippingPlanes=f.clippingPlanes,T.clipIntersection=f.clipIntersection,T.displacementMap=f.displacementMap,T.displacementScale=f.displacementScale,T.displacementBias=f.displacementBias,T.wireframeLinewidth=f.wireframeLinewidth,T.linewidth=f.linewidth,E.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const B=i.properties.get(T);B.light=E}return T}function M(y,f,E,O,T,P){if(y.visible===!1)return;if(y.layers.test(T)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&P===Gi)&&(!y.frustumCulled||y.intersectsFrustum(n))){y.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,y.matrixWorld);const D=e.update(y),k=y.material;if(Array.isArray(k)){const $=D.groups;for(let W=0,ee=$.length;W<ee;W++){const z=$[W],Z=k[z.materialIndex];if(Z&&Z.visible){const ce=L(y,Z,O,P);y.onBeforeShadow(i,y,f,E,D,ce,z),i.renderBufferDirect(E,null,D,ce,y,z),y.onAfterShadow(i,y,f,E,D,ce,z)}}}else if(k.visible){const $=L(y,k,O,P);y.onBeforeShadow(i,y,f,E,D,$,null),i.renderBufferDirect(E,null,D,$,y,null),y.onAfterShadow(i,y,f,E,D,$,null)}}const N=y.children;for(let D=0,k=N.length;D<k;D++)M(N[D],f,E,O,T,P)}function R(y){y.target.removeEventListener("dispose",R);for(const E in d){const O=d[E],T=y.target.uuid;T in O&&(O[T].dispose(),delete O[T])}}}function Ig(i,e){function t(){let C=!1;const K=new pt;let ie=null;const oe=new pt(0,0,0,0);return{setMask:function(pe){ie!==pe&&!C&&(i.colorMask(pe,pe,pe,pe),ie=pe)},setLocked:function(pe){C=pe},setClear:function(pe,me,Ue,se,je){je===!0&&(pe*=se,me*=se,Ue*=se),K.set(pe,me,Ue,se),oe.equals(K)===!1&&(i.clearColor(pe,me,Ue,se),oe.copy(K))},reset:function(){C=!1,ie=null,oe.set(-1,0,0,0)}}}function n(){let C=!1,K=!1,ie=null,oe=null,pe=null;return{setReversed:function(me){if(K!==me){const Ue=e.get("EXT_clip_control");me?Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.ZERO_TO_ONE_EXT):Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.NEGATIVE_ONE_TO_ONE_EXT),K=me;const se=pe;pe=null,this.setClear(se)}},getReversed:function(){return K},setTest:function(me){me?re(i.DEPTH_TEST):Le(i.DEPTH_TEST)},setMask:function(me){ie!==me&&!C&&(i.depthMask(me),ie=me)},setFunc:function(me){if(K&&(me=kh[me]),oe!==me){switch(me){case kr:i.depthFunc(i.NEVER);break;case Hr:i.depthFunc(i.ALWAYS);break;case jr:i.depthFunc(i.LESS);break;case qi:i.depthFunc(i.LEQUAL);break;case Vr:i.depthFunc(i.EQUAL);break;case Wr:i.depthFunc(i.GEQUAL);break;case Xr:i.depthFunc(i.GREATER);break;case qr:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}oe=me}},setLocked:function(me){C=me},setClear:function(me){pe!==me&&(pe=me,K&&(me=1-me),i.clearDepth(me))},reset:function(){C=!1,ie=null,oe=null,pe=null,K=!1}}}function s(){let C=!1,K=null,ie=null,oe=null,pe=null,me=null,Ue=null,se=null,je=null;return{setTest:function(Ce){C||(Ce?re(i.STENCIL_TEST):Le(i.STENCIL_TEST))},setMask:function(Ce){K!==Ce&&!C&&(i.stencilMask(Ce),K=Ce)},setFunc:function(Ce,xe,Ve){(ie!==Ce||oe!==xe||pe!==Ve)&&(i.stencilFunc(Ce,xe,Ve),ie=Ce,oe=xe,pe=Ve)},setOp:function(Ce,xe,Ve){(me!==Ce||Ue!==xe||se!==Ve)&&(i.stencilOp(Ce,xe,Ve),me=Ce,Ue=xe,se=Ve)},setLocked:function(Ce){C=Ce},setClear:function(Ce){je!==Ce&&(i.clearStencil(Ce),je=Ce)},reset:function(){C=!1,K=null,ie=null,oe=null,pe=null,me=null,Ue=null,se=null,je=null}}}const r=new t,o=new n,l=new s;let c={};const d=new WeakMap;let h={},m={},u={},p=new WeakMap,_=[],S=null,g=!1,x=null,w=null,L=null,M=null,R=null,y=null,f=null,E=new Ze(0,0,0),O=0,T=!1,P=null,B=null,N=null,D=null,k=null;const $=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let W=!1,ee=0;const z=i.getParameter(i.VERSION);z.indexOf("WebGL")!==-1?(ee=parseFloat(/^WebGL (\d)/.exec(z)[1]),W=ee>=1):z.indexOf("OpenGL ES")!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),W=ee>=2);let Z=null,ce={};const ge=i.getParameter(i.SCISSOR_BOX),Be=i.getParameter(i.VIEWPORT),J=new pt().fromArray(ge),ue=new pt().fromArray(Be);function Me(C,K,ie,oe){const pe=new Uint8Array(4),me=i.createTexture();i.bindTexture(C,me),i.texParameteri(C,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(C,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ue=0;Ue<ie;Ue++)C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY?i.texImage3D(K,0,i.RGBA,1,1,oe,0,i.RGBA,i.UNSIGNED_BYTE,pe):i.texImage2D(K+Ue,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,pe);return me}const Te={};Te[i.TEXTURE_2D]=Me(i.TEXTURE_2D,i.TEXTURE_2D,1),Te[i.TEXTURE_CUBE_MAP]=Me(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Te[i.TEXTURE_2D_ARRAY]=Me(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Te[i.TEXTURE_3D]=Me(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),l.setClear(0),re(i.DEPTH_TEST),o.setFunc(qi),st(!1),St(Eo),re(i.CULL_FACE),ct(vi);function re(C){h[C]!==!0&&(i.enable(C),h[C]=!0)}function Le(C){h[C]!==!1&&(i.disable(C),h[C]=!1)}function Je(C,K){return C===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===K&&u[i.READ_FRAMEBUFFER]===K?!1:(i.bindFramebuffer(i.FRAMEBUFFER,K),u[i.DRAW_FRAMEBUFFER]=K,u[i.READ_FRAMEBUFFER]=K,!0):u[C]===K?!1:(i.bindFramebuffer(C,K),u[C]=K,!0)}function Ae(C){return C===i.FRAMEBUFFER&&(C=i.DRAW_FRAMEBUFFER),u[C]||null}function Xe(C,K){let ie=_,oe=!1;if(C){ie=p.get(K),ie===void 0&&(ie=[],p.set(K,ie));const pe=C.textures;if(ie.length!==pe.length||ie[0]!==i.COLOR_ATTACHMENT0){for(let me=0,Ue=pe.length;me<Ue;me++)ie[me]=i.COLOR_ATTACHMENT0+me;ie.length=pe.length,oe=!0}}else ie[0]!==i.BACK&&(ie[0]=i.BACK,oe=!0);oe&&i.drawBuffers(ie)}function qe(C){return S!==C?(i.useProgram(C),S=C,!0):!1}const He={[mi]:i.FUNC_ADD,[ch]:i.FUNC_SUBTRACT,[dh]:i.FUNC_REVERSE_SUBTRACT};He[uh]=i.MIN,He[hh]=i.MAX;const mt={[fh]:i.ZERO,[ph]:i.ONE,[mh]:i.SRC_COLOR,[ql]:i.SRC_ALPHA,[Mh]:i.SRC_ALPHA_SATURATE,[vh]:i.DST_COLOR,[gh]:i.DST_ALPHA,[xh]:i.ONE_MINUS_SRC_COLOR,[$l]:i.ONE_MINUS_SRC_ALPHA,[bh]:i.ONE_MINUS_DST_COLOR,[_h]:i.ONE_MINUS_DST_ALPHA,[Sh]:i.CONSTANT_COLOR,[Eh]:i.ONE_MINUS_CONSTANT_COLOR,[yh]:i.CONSTANT_ALPHA,[Th]:i.ONE_MINUS_CONSTANT_ALPHA};function ct(C,K,ie,oe,pe,me,Ue,se,je,Ce){if(C===vi){g===!0&&(Le(i.BLEND),g=!1);return}if(g===!1&&(re(i.BLEND),g=!0),C!==lh){if(C!==x||Ce!==T){if((w!==mi||R!==mi)&&(i.blendEquation(i.FUNC_ADD),w=mi,R=mi),Ce)switch(C){case ji:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case yo:i.blendFunc(i.ONE,i.ONE);break;case To:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ao:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:at("WebGLState: Invalid blending: ",C);break}else switch(C){case ji:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case yo:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case To:at("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ao:at("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:at("WebGLState: Invalid blending: ",C);break}L=null,M=null,y=null,f=null,E.set(0,0,0),O=0,x=C,T=Ce}return}pe=pe||K,me=me||ie,Ue=Ue||oe,(K!==w||pe!==R)&&(i.blendEquationSeparate(He[K],He[pe]),w=K,R=pe),(ie!==L||oe!==M||me!==y||Ue!==f)&&(i.blendFuncSeparate(mt[ie],mt[oe],mt[me],mt[Ue]),L=ie,M=oe,y=me,f=Ue),(se.equals(E)===!1||je!==O)&&(i.blendColor(se.r,se.g,se.b,je),E.copy(se),O=je),x=C,T=!1}function vt(C,K){C.side===cn?Le(i.CULL_FACE):re(i.CULL_FACE);let ie=C.side===Ft;K&&(ie=!ie),st(ie),C.blending===ji&&C.transparent===!1?ct(vi):ct(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),o.setFunc(C.depthFunc),o.setTest(C.depthTest),o.setMask(C.depthWrite),r.setMask(C.colorWrite);const oe=C.stencilWrite;l.setTest(oe),oe&&(l.setMask(C.stencilWriteMask),l.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),l.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),be(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?re(i.SAMPLE_ALPHA_TO_COVERAGE):Le(i.SAMPLE_ALPHA_TO_COVERAGE)}function st(C){P!==C&&(C?i.frontFace(i.CW):i.frontFace(i.CCW),P=C)}function St(C){C!==rh?(re(i.CULL_FACE),C!==B&&(C===Eo?i.cullFace(i.BACK):C===ah?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Le(i.CULL_FACE),B=C}function I(C){C!==N&&(W&&i.lineWidth(C),N=C)}function be(C,K,ie){C?(re(i.POLYGON_OFFSET_FILL),(D!==K||k!==ie)&&(D=K,k=ie,o.getReversed()&&(K=-K,ie=-ie),i.polygonOffset(K,ie))):Le(i.POLYGON_OFFSET_FILL)}function tt(C){C?re(i.SCISSOR_TEST):Le(i.SCISSOR_TEST)}function Ge(C){C===void 0&&(C=i.TEXTURE0+$-1),Z!==C&&(i.activeTexture(C),Z=C)}function U(C,K,ie){ie===void 0&&(Z===null?ie=i.TEXTURE0+$-1:ie=Z);let oe=ce[ie];oe===void 0&&(oe={type:void 0,texture:void 0},ce[ie]=oe),(oe.type!==C||oe.texture!==K)&&(Z!==ie&&(i.activeTexture(ie),Z=ie),i.bindTexture(C,K||Te[C]),oe.type=C,oe.texture=K)}function ot(){const C=ce[Z];C!==void 0&&C.type!==void 0&&(i.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function Qe(){try{i.compressedTexImage2D(...arguments)}catch(C){at("WebGLState:",C)}}function ke(){try{i.compressedTexImage3D(...arguments)}catch(C){at("WebGLState:",C)}}function de(){try{i.texSubImage2D(...arguments)}catch(C){at("WebGLState:",C)}}function De(){try{i.texSubImage3D(...arguments)}catch(C){at("WebGLState:",C)}}function Ne(){try{i.compressedTexSubImage2D(...arguments)}catch(C){at("WebGLState:",C)}}function we(){try{i.compressedTexSubImage3D(...arguments)}catch(C){at("WebGLState:",C)}}function A(){try{i.texStorage2D(...arguments)}catch(C){at("WebGLState:",C)}}function v(){try{i.texStorage3D(...arguments)}catch(C){at("WebGLState:",C)}}function G(){try{i.texImage2D(...arguments)}catch(C){at("WebGLState:",C)}}function ne(){try{i.texImage3D(...arguments)}catch(C){at("WebGLState:",C)}}function Q(C){return m[C]!==void 0?m[C]:i.getParameter(C)}function le(C,K){m[C]!==K&&(i.pixelStorei(C,K),m[C]=K)}function te(C){J.equals(C)===!1&&(i.scissor(C.x,C.y,C.z,C.w),J.copy(C))}function j(C){ue.equals(C)===!1&&(i.viewport(C.x,C.y,C.z,C.w),ue.copy(C))}function Y(C,K){let ie=d.get(K);ie===void 0&&(ie=new WeakMap,d.set(K,ie));let oe=ie.get(C);oe===void 0&&(oe=i.getUniformBlockIndex(K,C.name),i.uniformBlockBinding(K,oe,oe),ie.set(C,oe))}function ae(C,K,ie){const pe=d.get(K).get(C);c[pe]!==ie&&(i.bindBufferBase(i.UNIFORM_BUFFER,pe,ie),c[pe]=ie)}function Se(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},m={},Z=null,ce={},u={},c={},p=new WeakMap,_=[],S=null,g=!1,x=null,w=null,L=null,M=null,R=null,y=null,f=null,E=new Ze(0,0,0),O=0,T=!1,P=null,B=null,N=null,D=null,k=null,J.set(0,0,i.canvas.width,i.canvas.height),ue.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),l.reset()}return{buffers:{color:r,depth:o,stencil:l},enable:re,disable:Le,bindFramebuffer:Je,getBoundFramebuffer:Ae,drawBuffers:Xe,useProgram:qe,setBlending:ct,setMaterial:vt,setFlipSided:st,setCullFace:St,setLineWidth:I,setPolygonOffset:be,setScissorTest:tt,activeTexture:Ge,bindTexture:U,unbindTexture:ot,compressedTexImage2D:Qe,compressedTexImage3D:ke,texImage2D:G,texImage3D:ne,pixelStorei:le,getParameter:Q,updateUBOMapping:Y,uniformBlockBinding:ae,texStorage2D:A,texStorage3D:v,texSubImage2D:de,texSubImage3D:De,compressedTexSubImage2D:Ne,compressedTexSubImage3D:we,scissor:te,viewport:j,reset:Se}}function Ug(i,e,t,n,s,r,o){const l=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),d=new $e,h=new WeakMap,m=new Set;let u;const p=new WeakMap,_=new Set,S=new FinalizationRegistry(A=>_.delete(A));let g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(A,v){return g?new OffscreenCanvas(A,v):Ki("canvas")}function w(A,v,G){let ne=1;const Q=we(A);if((Q.width>G||Q.height>G)&&(ne=G/Math.max(Q.width,Q.height)),ne<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const le=Math.floor(ne*Q.width),te=Math.floor(ne*Q.height);u===void 0&&(u=x(le,te));const j=v?x(le,te):u;return j.width=le,j.height=te,j.getContext("2d").drawImage(A,0,0,le,te),Oe("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+le+"x"+te+")."),j}else return"data"in A&&Oe("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),A;return A}function L(A){return A.type===Qt&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:A.generateMipmaps}function M(A){i.generateMipmap(A)}function R(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(A,v,G,ne,Q,le=!1){if(A!==null){if(i[A]!==void 0)return i[A];Oe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let te;ne&&(te=e.get("EXT_texture_norm16"),te||Oe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=v;if(v===i.RED&&(G===i.FLOAT&&(j=i.R32F),G===i.HALF_FLOAT&&(j=i.R16F),G===i.UNSIGNED_BYTE&&(j=i.R8),G===i.UNSIGNED_SHORT&&te&&(j=te.R16_EXT),G===i.SHORT&&te&&(j=te.R16_SNORM_EXT)),v===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(j=i.R8UI),G===i.UNSIGNED_SHORT&&(j=i.R16UI),G===i.UNSIGNED_INT&&(j=i.R32UI),G===i.BYTE&&(j=i.R8I),G===i.SHORT&&(j=i.R16I),G===i.INT&&(j=i.R32I)),v===i.RG&&(G===i.FLOAT&&(j=i.RG32F),G===i.HALF_FLOAT&&(j=i.RG16F),G===i.UNSIGNED_BYTE&&(j=i.RG8),G===i.UNSIGNED_SHORT&&te&&(j=te.RG16_EXT),G===i.SHORT&&te&&(j=te.RG16_SNORM_EXT)),v===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(j=i.RG8UI),G===i.UNSIGNED_SHORT&&(j=i.RG16UI),G===i.UNSIGNED_INT&&(j=i.RG32UI),G===i.BYTE&&(j=i.RG8I),G===i.SHORT&&(j=i.RG16I),G===i.INT&&(j=i.RG32I)),v===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(j=i.RGB8UI),G===i.UNSIGNED_SHORT&&(j=i.RGB16UI),G===i.UNSIGNED_INT&&(j=i.RGB32UI),G===i.BYTE&&(j=i.RGB8I),G===i.SHORT&&(j=i.RGB16I),G===i.INT&&(j=i.RGB32I)),v===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(j=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(j=i.RGBA16UI),G===i.UNSIGNED_INT&&(j=i.RGBA32UI),G===i.BYTE&&(j=i.RGBA8I),G===i.SHORT&&(j=i.RGBA16I),G===i.INT&&(j=i.RGBA32I)),v===i.RGB&&(G===i.UNSIGNED_SHORT&&te&&(j=te.RGB16_EXT),G===i.SHORT&&te&&(j=te.RGB16_SNORM_EXT),G===i.UNSIGNED_INT_5_9_9_9_REV&&(j=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(j=i.R11F_G11F_B10F)),v===i.RGBA){const Y=le?Xs:nt.getTransfer(Q);G===i.FLOAT&&(j=i.RGBA32F),G===i.HALF_FLOAT&&(j=i.RGBA16F),G===i.UNSIGNED_BYTE&&(j=Y===lt?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT&&te&&(j=te.RGBA16_EXT),G===i.SHORT&&te&&(j=te.RGBA16_SNORM_EXT),G===i.UNSIGNED_SHORT_4_4_4_4&&(j=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(j=i.RGB5_A1)}return(j===i.R16F||j===i.R32F||j===i.RG16F||j===i.RG32F||j===i.RGBA16F||j===i.RGBA32F)&&e.get("EXT_color_buffer_float"),j}function f(A,v){let G;return A?v===null||v===hn||v===Ei?G=i.DEPTH24_STENCIL8:v===Qt?G=i.DEPTH32F_STENCIL8:v===$i&&(G=i.DEPTH24_STENCIL8,Oe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===hn||v===Ei?G=i.DEPTH_COMPONENT24:v===Qt?G=i.DEPTH_COMPONENT32F:v===$i&&(G=i.DEPTH_COMPONENT16),G}function E(A,v){return L(A)===!0||A.isFramebufferTexture&&A.minFilter!==_t&&A.minFilter!==Ut?Math.log2(Math.max(v.width,v.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?v.mipmaps.length:1}function O(A){const v=new WeakRef(A);n.get(A).__ref=v,_.add(v),S.register(A,v,v)}function T(A){const v=n.get(A).__ref;v!==void 0&&(_.delete(v),S.unregister(v))}function P(A){N(A.target)}function B(A){D(A.target)}function N(A){A.removeEventListener("dispose",P),T(A),$(A),A.isVideoTexture&&h.delete(A),A.isHTMLTexture&&m.delete(A)}function D(A){A.removeEventListener("dispose",B),T(A),ee(A)}function k(){for(const A of _){const v=A.deref();v!==void 0&&(v.isRenderTarget===!0?D(v):N(v))}_.clear(),m.clear()}function $(A){const v=n.get(A);if(v.__webglInit===void 0)return;const G=A.source,ne=p.get(G);if(ne){const Q=ne[v.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&W(A),Object.keys(ne).length===0&&p.delete(G)}n.remove(A)}function W(A){const v=n.get(A);i.deleteTexture(v.__webglTexture);const G=A.source,ne=p.get(G);delete ne[v.__cacheKey],o.memory.textures--}function ee(A){const v=n.get(A);v.__depthDisposeCallback&&v.__depthDisposeCallback();const G=A.depthTexture;if(G&&G.renderTarget===A&&N(G),A.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(v.__webglFramebuffer[Q]))for(let le=0;le<v.__webglFramebuffer[Q].length;le++)i.deleteFramebuffer(v.__webglFramebuffer[Q][le]);else i.deleteFramebuffer(v.__webglFramebuffer[Q]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[Q])}else{if(Array.isArray(v.__webglFramebuffer))for(let Q=0;Q<v.__webglFramebuffer.length;Q++)i.deleteFramebuffer(v.__webglFramebuffer[Q]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let Q=0;Q<v.__webglColorRenderbuffer.length;Q++)v.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[Q]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const ne=A.textures;for(let Q=0,le=ne.length;Q<le;Q++){const te=n.get(ne[Q]);te.__webglTexture&&(i.deleteTexture(te.__webglTexture),o.memory.textures--),n.remove(ne[Q])}n.remove(A)}let z=0;function Z(){z=0}function ce(){return z}function ge(A){z=A}function Be(){const A=z;return A>=s.maxTextures&&Oe("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),z+=1,A}function J(A){const v=[];return v.push(A.wrapS),v.push(A.wrapT),v.push(A.wrapR||0),v.push(A.magFilter),v.push(A.minFilter),v.push(A.anisotropy),v.push(A.internalFormat),v.push(A.format),v.push(A.type),v.push(A.generateMipmaps),v.push(A.mipmapsAutoUpdate),v.push(A.premultiplyAlpha),v.push(A.flipY),v.push(A.unpackAlignment),v.push(A.colorSpace),v.join()}function ue(A,v){const G=n.get(A);if(A.isVideoTexture&&De(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&G.__version!==A.version){const ne=A.image;if(ne===null)Oe("WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)Oe("WebGLRenderer: Texture marked for update but image is incomplete");else{ct(G,A,v);return}}else A.isExternalTexture&&(G.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+v)}function Me(A,v){const G=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&G.__version!==A.version){ct(G,A,v);return}else A.isExternalTexture&&(G.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+v)}function Te(A,v){const G=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&G.__version!==A.version){ct(G,A,v);return}t.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+v)}function re(A,v){const G=n.get(A);if(A.version>0&&G.__version!==A.version){vt(G,A,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+v)}const Le={[$r]:i.REPEAT,[Sn]:i.CLAMP_TO_EDGE,[Yr]:i.MIRRORED_REPEAT},Je={[_t]:i.NEAREST,[or]:i.NEAREST_MIPMAP_NEAREST,[wo]:i.NEAREST_MIPMAP_LINEAR,[Ut]:i.LINEAR,[Rh]:i.LINEAR_MIPMAP_NEAREST,[Si]:i.LINEAR_MIPMAP_LINEAR},Ae={[Ph]:i.NEVER,[hc]:i.ALWAYS,[Dh]:i.LESS,[dc]:i.LEQUAL,[Ih]:i.EQUAL,[uc]:i.GEQUAL,[Uh]:i.GREATER,[Fh]:i.NOTEQUAL};function Xe(A,v){let G=v.magFilter,ne=v.minFilter;if(v.type===Qt&&v.format!==wn&&v.format!==vn&&e.has("OES_texture_float_linear")===!1&&((G!==_t||ne!==_t&&ne!==or)&&En("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=_t,ne=ne!==_t&&ne!==Ut&&v.mipmaps.length>0?or:_t),i.texParameteri(A,i.TEXTURE_WRAP_S,Le[v.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Le[v.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Le[v.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,Je[G]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,Je[ne]),v.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Ae[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===_t||v.minFilter!==wo&&v.minFilter!==Si||v.type===Qt&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){const Q=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function qe(A,v){let G=!1;A.__webglInit===void 0&&(A.__webglInit=!0,v.addEventListener("dispose",P),O(v));const ne=v.source;let Q=p.get(ne);Q===void 0&&(Q={},p.set(ne,Q));const le=J(v);if(le!==A.__cacheKey){Q[le]===void 0&&(Q[le]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,G=!0),Q[le].usedTimes++;const te=Q[A.__cacheKey];te!==void 0&&(Q[A.__cacheKey].usedTimes--,te.usedTimes===0&&W(v)),A.__cacheKey=le,A.__webglTexture=Q[le].texture}return G}function He(A,v,G){return Math.floor(Math.floor(A/G)/v)}function mt(A,v,G,ne){const le=A.updateRanges;if(le.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,G,ne,v.data);else{le.sort((Se,C)=>Se.start-C.start);let te=0;for(let Se=1;Se<le.length;Se++){const C=le[te],K=le[Se],ie=C.start+C.count,oe=He(K.start,v.width,4),pe=He(C.start,v.width,4);K.start<=ie+1&&oe===pe&&He(K.start+K.count-1,v.width,4)===oe?C.count=Math.max(C.count,K.start+K.count-C.start):(++te,le[te]=K)}le.length=te+1;const j=t.getParameter(i.UNPACK_ROW_LENGTH),Y=t.getParameter(i.UNPACK_SKIP_PIXELS),ae=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let Se=0,C=le.length;Se<C;Se++){const K=le[Se],ie=Math.floor(K.start/4),oe=Math.ceil(K.count/4),pe=ie%v.width,me=Math.floor(ie/v.width),Ue=oe,se=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,pe),t.pixelStorei(i.UNPACK_SKIP_ROWS,me),t.texSubImage2D(i.TEXTURE_2D,0,pe,me,Ue,se,G,ne,v.data)}A.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,j),t.pixelStorei(i.UNPACK_SKIP_PIXELS,Y),t.pixelStorei(i.UNPACK_SKIP_ROWS,ae)}}function ct(A,v,G){let ne=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(ne=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(ne=i.TEXTURE_3D);const Q=qe(A,v),le=v.source;t.bindTexture(ne,A.__webglTexture,i.TEXTURE0+G);const te=n.get(le);if(le.version!==te.__version||Q===!0){if(t.activeTexture(i.TEXTURE0+G),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){const se=nt.getPrimaries(nt.workingColorSpace),je=v.colorSpace===In?null:nt.getPrimaries(v.colorSpace),Ce=v.colorSpace===In||se===je?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ce)}t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment);let Y=w(v.image,!1,s.maxTextureSize);Y=Ne(v,Y);const ae=r.convert(v.format,v.colorSpace),Se=r.convert(v.type);let C=y(v.internalFormat,ae,Se,v.normalized,v.colorSpace,v.isVideoTexture);Xe(ne,v);let K;const ie=v.mipmaps,oe=v.isVideoTexture!==!0,pe=te.__version===void 0||Q===!0,me=le.dataReady,Ue=E(v,Y);if(v.isDepthTexture)C=f(v.format===vn,v.type),pe&&(oe?t.texStorage2D(i.TEXTURE_2D,1,C,Y.width,Y.height):t.texImage2D(i.TEXTURE_2D,0,C,Y.width,Y.height,0,ae,Se,null));else if(v.isDataTexture)if(ie.length>0){oe&&pe&&t.texStorage2D(i.TEXTURE_2D,Ue,C,ie[0].width,ie[0].height);for(let se=0,je=ie.length;se<je;se++)K=ie[se],oe?me&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,K.width,K.height,ae,Se,K.data):t.texImage2D(i.TEXTURE_2D,se,C,K.width,K.height,0,ae,Se,K.data);v.generateMipmaps=!1}else oe?(pe&&t.texStorage2D(i.TEXTURE_2D,Ue,C,Y.width,Y.height),me&&mt(v,Y,ae,Se)):t.texImage2D(i.TEXTURE_2D,0,C,Y.width,Y.height,0,ae,Se,Y.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){oe&&pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ue,C,ie[0].width,ie[0].height,Y.depth);for(let se=0,je=ie.length;se<je;se++)if(K=ie[se],v.format!==dn)if(ae!==null)if(oe){if(me)if(v.layerUpdates.size>0){const Ce=sl(K.width,K.height,v.format,v.type);for(const xe of v.layerUpdates){const Ve=K.data.subarray(xe*Ce/K.data.BYTES_PER_ELEMENT,(xe+1)*Ce/K.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,xe,K.width,K.height,1,ae,Ve)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,0,K.width,K.height,Y.depth,ae,K.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,se,C,K.width,K.height,Y.depth,0,K.data,0,0);else Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else oe?me&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,se,0,0,0,K.width,K.height,Y.depth,ae,Se,K.data):t.texImage3D(i.TEXTURE_2D_ARRAY,se,C,K.width,K.height,Y.depth,0,ae,Se,K.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{oe&&pe&&t.texStorage2D(i.TEXTURE_2D,Ue,C,ie[0].width,ie[0].height);for(let se=0,je=ie.length;se<je;se++)K=ie[se],v.format!==dn?ae!==null?oe?me&&t.compressedTexSubImage2D(i.TEXTURE_2D,se,0,0,K.width,K.height,ae,K.data):t.compressedTexImage2D(i.TEXTURE_2D,se,C,K.width,K.height,0,K.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):oe?me&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,K.width,K.height,ae,Se,K.data):t.texImage2D(i.TEXTURE_2D,se,C,K.width,K.height,0,ae,Se,K.data)}else if(v.isDataArrayTexture)if(oe){if(pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ue,C,Y.width,Y.height,Y.depth),me)if(v.layerUpdates.size>0){const se=sl(Y.width,Y.height,v.format,v.type);for(const je of v.layerUpdates){const Ce=Y.data.subarray(je*se/Y.data.BYTES_PER_ELEMENT,(je+1)*se/Y.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,je,Y.width,Y.height,1,ae,Se,Ce)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Y.width,Y.height,Y.depth,ae,Se,Y.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,C,Y.width,Y.height,Y.depth,0,ae,Se,Y.data);else if(v.isData3DTexture)oe?(pe&&t.texStorage3D(i.TEXTURE_3D,Ue,C,Y.width,Y.height,Y.depth),me&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Y.width,Y.height,Y.depth,ae,Se,Y.data)):t.texImage3D(i.TEXTURE_3D,0,C,Y.width,Y.height,Y.depth,0,ae,Se,Y.data);else if(v.isFramebufferTexture){if(pe)if(oe)t.texStorage2D(i.TEXTURE_2D,Ue,C,Y.width,Y.height);else{let se=Y.width,je=Y.height;for(let Ce=0;Ce<Ue;Ce++)t.texImage2D(i.TEXTURE_2D,Ce,C,se,je,0,ae,Se,null),se>>=1,je>>=1}}else if(v.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){const se=i.canvas;if(se.getAttribute("content")!=="drawable"&&se.setAttribute("content","drawable"),Y.hasAttribute("drawable")||Y.setAttribute("drawable",""),Y.parentNode!==se){se.appendChild(Y),m.add(v),se.onpaint=Ve=>{const bt=Ve.changedElements;for(const Xt of m)bt.includes(Xt.image)&&(Xt.needsUpdate=!0)},se.requestPaint();return}let je;try{je=se.getElementImageDefaultSize(Y)}catch(Ve){if(Ve.name!=="InvalidStateError")throw Ve;se.requestPaint();return}const Ce=Math.ceil(je.width),xe=Math.ceil(je.height);if(Ce===0||xe===0)return;(pe||A.__width!==Ce||A.__height!==xe)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ce,xe,0,i.RGBA,i.UNSIGNED_BYTE,null),A.__width=Ce,A.__height=xe),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,Y,{width:Ce,height:xe}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ie.length>0){if(oe&&pe){const se=we(ie[0]);t.texStorage2D(i.TEXTURE_2D,Ue,C,se.width,se.height)}for(let se=0,je=ie.length;se<je;se++)K=ie[se],oe?me&&t.texSubImage2D(i.TEXTURE_2D,se,0,0,ae,Se,K):t.texImage2D(i.TEXTURE_2D,se,C,ae,Se,K);v.generateMipmaps=!1}else if(oe){if(pe){const se=we(Y);t.texStorage2D(i.TEXTURE_2D,Ue,C,se.width,se.height)}me&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ae,Se,Y)}else t.texImage2D(i.TEXTURE_2D,0,C,ae,Se,Y);L(v)&&v.mipmapsAutoUpdate===!0&&M(ne),te.__version=le.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function vt(A,v,G){if(v.image.length!==6)return;const ne=qe(A,v),Q=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+G);const le=n.get(Q);if(Q.version!==le.__version||ne===!0){t.activeTexture(i.TEXTURE0+G);const te=nt.getPrimaries(nt.workingColorSpace),j=v.colorSpace===In?null:nt.getPrimaries(v.colorSpace),Y=v.colorSpace===In||te===j?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Y);const ae=v.isCompressedTexture||v.image[0].isCompressedTexture,Se=v.image[0]&&v.image[0].isDataTexture,C=[];for(let xe=0;xe<6;xe++)!ae&&!Se?C[xe]=w(v.image[xe],!0,s.maxCubemapSize):C[xe]=Se?v.image[xe].image:v.image[xe],C[xe]=Ne(v,C[xe]);const K=C[0],ie=r.convert(v.format,v.colorSpace),oe=r.convert(v.type);let pe=y(v.internalFormat,ie,oe,v.normalized,v.colorSpace);const me=v.isVideoTexture!==!0,Ue=le.__version===void 0||ne===!0,se=Q.dataReady;let je=E(v,K);Xe(i.TEXTURE_CUBE_MAP,v);let Ce;if(v.isDepthTexture){if(pe=f(v.format===vn,v.type),Ue)if(me)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,pe,K.width,K.height);else for(let xe=0;xe<6;xe++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,pe,K.width,K.height,0,ie,oe,null)}else if(ae){me&&Ue&&t.texStorage2D(i.TEXTURE_CUBE_MAP,je,pe,K.width,K.height);for(let xe=0;xe<6;xe++){Ce=C[xe].mipmaps;for(let Ve=0;Ve<Ce.length;Ve++){const bt=Ce[Ve];v.format!==dn?ie!==null?me?se&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ve,0,0,bt.width,bt.height,ie,bt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ve,pe,bt.width,bt.height,0,bt.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):me?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ve,0,0,bt.width,bt.height,ie,oe,bt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ve,pe,bt.width,bt.height,0,ie,oe,bt.data)}}}else{if(Ce=v.mipmaps,me&&Ue){Ce.length>0&&je++;const xe=we(C[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,je,pe,xe.width,xe.height)}for(let xe=0;xe<6;xe++)if(Se){me?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,0,0,C[xe].width,C[xe].height,ie,oe,C[xe].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,pe,C[xe].width,C[xe].height,0,ie,oe,C[xe].data);for(let Ve=0;Ve<Ce.length;Ve++){const Xt=Ce[Ve].image[xe].image;me?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ve+1,0,0,Xt.width,Xt.height,ie,oe,Xt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ve+1,pe,Xt.width,Xt.height,0,ie,oe,Xt.data)}}else{me?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,0,0,ie,oe,C[xe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,0,pe,ie,oe,C[xe]);for(let Ve=0;Ve<Ce.length;Ve++){const bt=Ce[Ve];me?se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ve+1,0,0,ie,oe,bt.image[xe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+xe,Ve+1,pe,ie,oe,bt.image[xe])}}}L(v)&&v.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),le.__version=Q.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function st(A,v,G,ne,Q,le){const te=r.convert(G.format,G.colorSpace),j=r.convert(G.type),Y=y(G.internalFormat,te,j,G.normalized,G.colorSpace),ae=n.get(v),Se=n.get(G);if(Se.__renderTarget=v,!ae.__hasExternalTextures){const C=Math.max(1,v.width>>le),K=Math.max(1,v.height>>le);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?t.texImage3D(Q,le,Y,C,K,v.depth,0,te,j,null):t.texImage2D(Q,le,Y,C,K,0,te,j,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),de(v)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ne,Q,Se.__webglTexture,0,ke(v)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ne,Q,Se.__webglTexture,le),t.bindFramebuffer(i.FRAMEBUFFER,null)}function St(A,v,G){if(i.bindRenderbuffer(i.RENDERBUFFER,A),v.depthBuffer){const ne=v.depthTexture,Q=ne&&ne.isDepthTexture?ne.type:null,le=f(v.stencilBuffer,Q),te=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;de(v)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ke(v),le,v.width,v.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,ke(v),le,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,le,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,A)}else{const ne=v.textures;for(let Q=0;Q<ne.length;Q++){const le=ne[Q],te=r.convert(le.format,le.colorSpace),j=r.convert(le.type),Y=y(le.internalFormat,te,j,le.normalized,le.colorSpace);de(v)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ke(v),Y,v.width,v.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,ke(v),Y,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,Y,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function I(A,v,G){const ne=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const Q=n.get(v.depthTexture);Q.__renderTarget=v;const le=ne?v.depthTexture.image[0]:v.depthTexture.image;(!Q.__webglTexture||le.width!==v.width||le.height!==v.height)&&(le.width=v.width,le.height=v.height,v.depthTexture.needsUpdate=!0),ne?re(v.depthTexture,0):ue(v.depthTexture,0);const te=Q.__webglTexture,j=ke(v),Y=ne?i.TEXTURE_CUBE_MAP_POSITIVE_X+G:i.TEXTURE_2D,ae=v.depthTexture.format===vn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(v.depthTexture.format===wn)de(v)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,Y,te,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,ae,Y,te,0);else if(v.depthTexture.format===vn)de(v)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,Y,te,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,ae,Y,te,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function be(A){const v=n.get(A),G=A.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==A.depthTexture){const ne=A.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),ne){const Q=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,ne.removeEventListener("dispose",Q)};ne.addEventListener("dispose",Q),v.__depthDisposeCallback=Q}v.__boundDepthTexture=ne}if(A.depthTexture&&!v.__autoAllocateDepthBuffer)if(G)for(let ne=0;ne<6;ne++)I(v.__webglFramebuffer[ne],A,ne);else A.texture.mipmaps.length>0?I(v.__webglFramebuffer[0],A,0):I(v.__webglFramebuffer,A,0);else if(G){v.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[ne]),v.__webglDepthbuffer[ne]===void 0)v.__webglDepthbuffer[ne]=i.createRenderbuffer(),St(v.__webglDepthbuffer[ne],A,!1);else{const Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=v.__webglDepthbuffer[ne];i.bindRenderbuffer(i.RENDERBUFFER,le),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,le)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),St(v.__webglDepthbuffer,A,!1);else{const Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,le),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,le)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function tt(A,v,G){const ne=n.get(A);v!==void 0&&st(ne.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&be(A)}function Ge(A){const v=A.texture,G=n.get(A),ne=n.get(v);A.addEventListener("dispose",B),O(A);const Q=A.textures,le=A.isWebGLCubeRenderTarget===!0,te=Q.length>1;if(te||(ne.__webglTexture===void 0&&(ne.__webglTexture=i.createTexture()),ne.__version=v.version,o.memory.textures++),le){G.__webglFramebuffer=[];for(let j=0;j<6;j++)if(v.mipmaps.length>0){G.__webglFramebuffer[j]=[];for(let Y=0;Y<v.mipmaps.length;Y++)G.__webglFramebuffer[j][Y]=i.createFramebuffer()}else G.__webglFramebuffer[j]=i.createFramebuffer()}else{if(v.mipmaps.length>0){G.__webglFramebuffer=[];for(let j=0;j<v.mipmaps.length;j++)G.__webglFramebuffer[j]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(te)for(let j=0,Y=Q.length;j<Y;j++){const ae=n.get(Q[j]);ae.__webglTexture===void 0&&(ae.__webglTexture=i.createTexture(),o.memory.textures++)}if(A.samples>0&&de(A)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let j=0;j<Q.length;j++){const Y=Q[j];G.__webglColorRenderbuffer[j]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[j]);const ae=r.convert(Y.format,Y.colorSpace),Se=r.convert(Y.type),C=y(Y.internalFormat,ae,Se,Y.normalized,Y.colorSpace,A.isXRRenderTarget===!0),K=ke(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,K,C,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+j,i.RENDERBUFFER,G.__webglColorRenderbuffer[j])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),St(G.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(le){t.bindTexture(i.TEXTURE_CUBE_MAP,ne.__webglTexture),Xe(i.TEXTURE_CUBE_MAP,v);for(let j=0;j<6;j++)if(v.mipmaps.length>0)for(let Y=0;Y<v.mipmaps.length;Y++)st(G.__webglFramebuffer[j][Y],A,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,Y);else st(G.__webglFramebuffer[j],A,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);L(v)?M(i.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}else if(te){for(let j=0,Y=Q.length;j<Y;j++){const ae=Q[j],Se=n.get(ae);let C=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(C=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(C,Se.__webglTexture),Xe(C,ae),st(G.__webglFramebuffer,A,ae,i.COLOR_ATTACHMENT0+j,C,0),L(ae)&&M(C)}t.unbindTexture()}else{let j=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(j=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(j,ne.__webglTexture),Xe(j,v),v.mipmaps.length>0)for(let Y=0;Y<v.mipmaps.length;Y++)st(G.__webglFramebuffer[Y],A,v,i.COLOR_ATTACHMENT0,j,Y);else st(G.__webglFramebuffer,A,v,i.COLOR_ATTACHMENT0,j,0);L(v)?M(j):v.mipmaps.length>0&&i.texParameteri(j,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&be(A)}function U(A){const v=A.textures;for(let G=0,ne=v.length;G<ne;G++){const Q=v[G];if(L(Q)&&Q.mipmapsAutoUpdate===!0){const le=R(A),te=n.get(Q).__webglTexture;t.bindTexture(le,te),M(le),t.unbindTexture()}}}const ot=[];function Qe(A){if(A.samples>0){if(de(A)===!1){const v=A.textures,G=A.width,ne=A.height;let Q=i.COLOR_BUFFER_BIT;const le=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,te=n.get(A),j=v.length>1;if(j)for(let ae=0;ae<v.length;ae++)t.bindFramebuffer(i.FRAMEBUFFER,te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,te.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,te.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,te.__webglFramebuffer);for(let ae=0;ae<v.length;ae++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),j){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,te.__webglColorRenderbuffer[ae]);const Se=n.get(v[ae]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Se,0)}i.blitFramebuffer(0,0,G,ne,0,0,G,ne,Q,i.NEAREST),c===!0&&(ot.length=0,ot.push(i.COLOR_ATTACHMENT0+ae),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&ot.push(le),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ot))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),j)for(let ae=0;ae<v.length;ae++){t.bindFramebuffer(i.FRAMEBUFFER,te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,te.__webglColorRenderbuffer[ae]);const Se=n.get(v[ae]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.TEXTURE_2D,Se,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,te.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&c){const v=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function ke(A){return Math.min(s.maxSamples,A.samples)}function de(A){const v=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function De(A){const v=o.render.frame;h.get(A)!==v&&(h.set(A,v),A.update())}function Ne(A,v){const G=A.colorSpace,ne=A.format,Q=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||G!==Ws&&G!==In&&(nt.getTransfer(G)===lt?(ne!==dn||Q!==Ht)&&Oe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):at("WebGLTextures: Unsupported texture color space:",G)),v}function we(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(d.width=A.naturalWidth||A.width,d.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(d.width=A.displayWidth,d.height=A.displayHeight):(d.width=A.width,d.height=A.height),d}this.allocateTextureUnit=Be,this.resetTextureUnits=Z,this.getTextureUnits=ce,this.setTextureUnits=ge,this.setTexture2D=ue,this.setTexture2DArray=Me,this.setTexture3D=Te,this.setTextureCube=re,this.rebindTextures=tt,this.setupRenderTarget=Ge,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=Qe,this.setupDepthRenderbuffer=be,this.setupFrameBufferTexture=st,this.useMultisampledRTT=de,this.dispose=k}function Fg(i,e){function t(n,s=In){let r;const o=nt.getTransfer(s);if(n===Ht)return i.UNSIGNED_BYTE;if(n===Da)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ia)return i.UNSIGNED_SHORT_5_5_5_1;if(n===rc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ac)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===ic)return i.BYTE;if(n===sc)return i.SHORT;if(n===$i)return i.UNSIGNED_SHORT;if(n===Pa)return i.INT;if(n===hn)return i.UNSIGNED_INT;if(n===Qt)return i.FLOAT;if(n===fn)return i.HALF_FLOAT;if(n===oc)return i.ALPHA;if(n===lc)return i.RGB;if(n===dn)return i.RGBA;if(n===wn)return i.DEPTH_COMPONENT;if(n===vn)return i.DEPTH_STENCIL;if(n===cc)return i.RED;if(n===Ua)return i.RED_INTEGER;if(n===Jn)return i.RG;if(n===Fa)return i.RG_INTEGER;if(n===Oa)return i.RGBA_INTEGER;if(n===Os||n===Bs||n===zs||n===Gs)if(o===lt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Os)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Bs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===zs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Gs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Os)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Bs)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===zs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Gs)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Kr||n===Zr||n===Jr||n===Qr)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Kr)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Zr)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Jr)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Qr)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ea||n===ta||n===na||n===ia||n===sa||n===js||n===ra)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ea||n===ta)return o===lt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===na)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===ia)return r.COMPRESSED_R11_EAC;if(n===sa)return r.COMPRESSED_SIGNED_R11_EAC;if(n===js)return r.COMPRESSED_RG11_EAC;if(n===ra)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===aa||n===oa||n===la||n===ca||n===da||n===ua||n===ha||n===fa||n===pa||n===ma||n===xa||n===ga||n===_a||n===va)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===aa)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===oa)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===la)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ca)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===da)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ua)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ha)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===fa)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===pa)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ma)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===xa)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ga)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===_a)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===va)return o===lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ba||n===Ma||n===Sa)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===ba)return o===lt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ma)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Sa)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ea||n===ya||n===Vs||n===Ta)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ea)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ya)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Vs)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ta)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ei?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const Og=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Bg=`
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

}`;class zg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new Tc(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Qn({vertexShader:Og,fragmentShader:Bg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ut(new bn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Gg extends ei{constructor(e,t){super();const n=this;let s=null,r=1,o=null,l="local-floor",c=1,d=null,h=null,m=null,u=null,p=null,_=null;const S=typeof XRWebGLBinding<"u",g=new zg,x={},w=t.getContextAttributes();let L=null,M=null;const R=[],y=[],f=new $e;let E=null,O=null;const T=new kt;T.viewport=new pt;const P=new kt;P.viewport=new pt;const B=[T,P],N=new qf;let D=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let ue=R[J];return ue===void 0&&(ue=new xr,R[J]=ue),ue.getTargetRaySpace()},this.getControllerGrip=function(J){let ue=R[J];return ue===void 0&&(ue=new xr,R[J]=ue),ue.getGripSpace()},this.getHand=function(J){let ue=R[J];return ue===void 0&&(ue=new xr,R[J]=ue),ue.getHandSpace()};function $(J){const ue=y.indexOf(J.inputSource);if(ue===-1)return;const Me=R[ue];Me!==void 0&&(Me.update(J.inputSource,J.frame,d||o),Me.dispatchEvent({type:J.type,data:J.inputSource}))}function W(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",ee);for(let J=0;J<R.length;J++){const ue=y[J];ue!==null&&(y[J]=null,R[J].disconnect(ue))}D=null,k=null,g.reset();for(const J in x)delete x[J];if(e.setRenderTarget(L),p=null,u=null,m=null,s=null,M=null,Be.stop(),n.isPresenting=!1,e.setPixelRatio(E),e.setSize(f.width,f.height,!1),O!==null){const J=O.camera;J.fov=O.fov,J.zoom=O.zoom,J.updateProjectionMatrix(),O=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,n.isPresenting===!0&&Oe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){l=J,n.isPresenting===!0&&Oe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return d||o},this.setReferenceSpace=function(J){d=J},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return m===null&&S&&(m=new XRWebGLBinding(s,t)),m},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(L=e.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",W),s.addEventListener("inputsourceschange",ee),w.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(f),S&&"createProjectionLayer"in XRWebGLBinding.prototype){let Me=null,Te=null,re=null;w.depth&&(re=w.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Me=w.stencil?vn:wn,Te=w.stencil?Ei:hn);const Le={colorFormat:t.RGBA8,depthFormat:re,scaleFactor:r};m=this.getBinding(),u=m.createProjectionLayer(Le),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),M=new un(u.textureWidth,u.textureHeight,{format:dn,type:Ht,depthTexture:new Ti(u.textureWidth,u.textureHeight,Te,void 0,void 0,void 0,void 0,void 0,void 0,Me),stencilBuffer:w.stencil,colorSpace:e.outputColorSpace,samples:w.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{const Me={antialias:w.antialias,alpha:!0,depth:w.depth,stencil:w.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,Me),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new un(p.framebufferWidth,p.framebufferHeight,{format:dn,type:Ht,colorSpace:e.outputColorSpace,stencilBuffer:w.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),d=null,o=await s.requestReferenceSpace(l),Be.setContext(s),Be.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function ee(J){for(let ue=0;ue<J.removed.length;ue++){const Me=J.removed[ue],Te=y.indexOf(Me);Te>=0&&(y[Te]=null,R[Te].disconnect(Me))}for(let ue=0;ue<J.added.length;ue++){const Me=J.added[ue];let Te=y.indexOf(Me);if(Te===-1){for(let Le=0;Le<R.length;Le++)if(Le>=y.length){y.push(Me),Te=Le;break}else if(y[Le]===null){y[Le]=Me,Te=Le;break}if(Te===-1)break}const re=R[Te];re&&re.connect(Me)}}function z(J,ue){ue===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(ue.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let ue=J.near,Me=J.far;g.texture!==null&&(g.depthNear>0&&(ue=g.depthNear),g.depthFar>0&&(Me=g.depthFar)),N.near=P.near=T.near=ue,N.far=P.far=T.far=Me,(D!==N.near||k!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),D=N.near,k=N.far),N.layers.mask=J.layers.mask|6,T.layers.mask=N.layers.mask&-5,P.layers.mask=N.layers.mask&-3;const Te=J.parent,re=N.cameras;z(N,Te);for(let Le=0;Le<re.length;Le++)z(re[Le],Te);N.projectionMatrix.copy(T.projectionMatrix),N.projectionMatrixInverse.copy(T.projectionMatrixInverse),O===null&&J.isPerspectiveCamera&&(O={camera:J,fov:J.fov,zoom:J.zoom}),Z(J,N,Te)};function Z(J,ue,Me){Me===null?J.matrix.copy(ue.matrixWorld):(J.matrix.copy(Me.matrixWorld),J.matrix.invert(),J.matrix.multiply(ue.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(ue.projectionMatrix),J.projectionMatrixInverse.copy(ue.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=yi*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(u===null&&p===null))return c},this.setFoveation=function(J){c=J,u!==null&&(u.fixedFoveation=J),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=J)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(N)},this.getCameraTexture=function(J){return x[J]};let ce=null;function ge(J,ue){if(h=ue.getViewerPose(d||o),_=ue,h!==null){const Me=h.views;p!==null&&(e.setRenderTargetFramebuffer(M,p.framebuffer),e.setRenderTarget(M));let Te=!1;Me.length!==N.cameras.length&&(N.cameras.length=0,Te=!0);for(let Ae=0;Ae<Me.length;Ae++){const Xe=Me[Ae];let qe=null;if(p!==null)qe=p.getViewport(Xe);else{const mt=m.getViewSubImage(u,Xe);qe=mt.viewport,Ae===0&&(e.setRenderTargetTextures(M,mt.colorTexture,mt.depthStencilTexture),e.setRenderTarget(M))}let He=B[Ae];He===void 0&&(He=new kt,He.layers.enable(Ae),He.viewport=new pt,B[Ae]=He),He.matrix.fromArray(Xe.transform.matrix),He.matrix.decompose(He.position,He.quaternion,He.scale),He.projectionMatrix.fromArray(Xe.projectionMatrix),He.projectionMatrixInverse.copy(He.projectionMatrix).invert(),He.viewport.set(qe.x,qe.y,qe.width,qe.height),Ae===0&&(N.matrix.copy(He.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Te===!0&&N.cameras.push(He)}const re=s.enabledFeatures;if(re&&re.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&S){m=n.getBinding();const Ae=m.getDepthInformation(Me[0]);Ae&&Ae.isValid&&Ae.texture&&g.init(Ae,s.renderState)}if(re&&re.includes("camera-access")&&S){e.state.unbindTexture(),m=n.getBinding();for(let Ae=0;Ae<Me.length;Ae++){const Xe=Me[Ae].camera;if(Xe){let qe=x[Xe];qe||(qe=new Tc,x[Xe]=qe);const He=m.getCameraImage(Xe);qe.sourceTexture=He}}}}for(let Me=0;Me<R.length;Me++){const Te=y[Me],re=R[Me];Te!==null&&re!==void 0&&re.update(Te,ue,d||o)}ce&&ce(J,ue),ue.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ue}),_=null}const Be=new Nc;Be.setAnimationLoop(ge),this.setAnimationLoop=function(J){ce=J},this.dispose=function(){}}}const kg=new xt,Gc=new ze;Gc.set(-1,0,0,0,1,0,0,0,1);function Hg(i,e){function t(g,x){g.matrixAutoUpdate===!0&&g.updateMatrix(),x.value.copy(g.matrix)}function n(g,x){x.color.getRGB(g.fogColor.value,Ac(i)),x.isFog?(g.fogNear.value=x.near,g.fogFar.value=x.far):x.isFogExp2&&(g.fogDensity.value=x.density)}function s(g,x,w,L,M){x.isNodeMaterial?x.uniformsNeedUpdate=!1:x.isMeshBasicMaterial?r(g,x):x.isMeshLambertMaterial?(r(g,x),x.envMap&&(g.envMapIntensity.value=x.envMapIntensity)):x.isMeshToonMaterial?(r(g,x),m(g,x)):x.isMeshPhongMaterial?(r(g,x),h(g,x),x.envMap&&(g.envMapIntensity.value=x.envMapIntensity)):x.isMeshStandardMaterial?(r(g,x),u(g,x),x.isMeshPhysicalMaterial&&p(g,x,M)):x.isMeshMatcapMaterial?(r(g,x),_(g,x)):x.isMeshDepthMaterial?r(g,x):x.isMeshDistanceMaterial?(r(g,x),S(g,x)):x.isMeshNormalMaterial?r(g,x):x.isLineBasicMaterial?(o(g,x),x.isLineDashedMaterial&&l(g,x)):x.isPointsMaterial?c(g,x,w,L):x.isSpriteMaterial?d(g,x):x.isShadowMaterial?(g.color.value.copy(x.color),g.opacity.value=x.opacity):x.isShaderMaterial&&(x.uniformsNeedUpdate=!1)}function r(g,x){g.opacity.value=x.opacity,x.color&&g.diffuse.value.copy(x.color),x.emissive&&g.emissive.value.copy(x.emissive).multiplyScalar(x.emissiveIntensity),x.map&&(g.map.value=x.map,t(x.map,g.mapTransform)),x.alphaMap&&(g.alphaMap.value=x.alphaMap,t(x.alphaMap,g.alphaMapTransform)),x.bumpMap&&(g.bumpMap.value=x.bumpMap,t(x.bumpMap,g.bumpMapTransform),g.bumpScale.value=x.bumpScale,x.side===Ft&&(g.bumpScale.value*=-1)),x.normalMap&&(g.normalMap.value=x.normalMap,t(x.normalMap,g.normalMapTransform),g.normalScale.value.copy(x.normalScale),x.side===Ft&&g.normalScale.value.negate()),x.displacementMap&&(g.displacementMap.value=x.displacementMap,t(x.displacementMap,g.displacementMapTransform),g.displacementScale.value=x.displacementScale,g.displacementBias.value=x.displacementBias),x.emissiveMap&&(g.emissiveMap.value=x.emissiveMap,t(x.emissiveMap,g.emissiveMapTransform)),x.specularMap&&(g.specularMap.value=x.specularMap,t(x.specularMap,g.specularMapTransform)),x.alphaTest>0&&(g.alphaTest.value=x.alphaTest);const w=e.get(x),L=w.envMap,M=w.envMapRotation;L&&(g.envMap.value=L,g.envMapRotation.value.setFromMatrix4(kg.makeRotationFromEuler(M)).transpose(),L.isCubeTexture&&L.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Gc),g.reflectivity.value=x.reflectivity,g.ior.value=x.ior,g.refractionRatio.value=x.refractionRatio),x.lightMap&&(g.lightMap.value=x.lightMap,g.lightMapIntensity.value=x.lightMapIntensity,t(x.lightMap,g.lightMapTransform)),x.aoMap&&(g.aoMap.value=x.aoMap,g.aoMapIntensity.value=x.aoMapIntensity,t(x.aoMap,g.aoMapTransform))}function o(g,x){g.diffuse.value.copy(x.color),g.opacity.value=x.opacity,x.map&&(g.map.value=x.map,t(x.map,g.mapTransform))}function l(g,x){g.dashSize.value=x.dashSize,g.totalSize.value=x.dashSize+x.gapSize,g.scale.value=x.scale}function c(g,x,w,L){g.diffuse.value.copy(x.color),g.opacity.value=x.opacity,g.size.value=x.size*w,g.scale.value=L*.5,x.map&&(g.map.value=x.map,t(x.map,g.uvTransform)),x.alphaMap&&(g.alphaMap.value=x.alphaMap,t(x.alphaMap,g.alphaMapTransform)),x.alphaTest>0&&(g.alphaTest.value=x.alphaTest)}function d(g,x){g.diffuse.value.copy(x.color),g.opacity.value=x.opacity,g.rotation.value=x.rotation,x.map&&(g.map.value=x.map,t(x.map,g.mapTransform)),x.alphaMap&&(g.alphaMap.value=x.alphaMap,t(x.alphaMap,g.alphaMapTransform)),x.alphaTest>0&&(g.alphaTest.value=x.alphaTest)}function h(g,x){g.specular.value.copy(x.specular),g.shininess.value=Math.max(x.shininess,1e-4)}function m(g,x){x.gradientMap&&(g.gradientMap.value=x.gradientMap)}function u(g,x){g.metalness.value=x.metalness,x.metalnessMap&&(g.metalnessMap.value=x.metalnessMap,t(x.metalnessMap,g.metalnessMapTransform)),g.roughness.value=x.roughness,x.roughnessMap&&(g.roughnessMap.value=x.roughnessMap,t(x.roughnessMap,g.roughnessMapTransform)),x.envMap&&(g.envMapIntensity.value=x.envMapIntensity)}function p(g,x,w){g.ior.value=x.ior,x.diffuseRoughness>0&&(g.diffuseRoughness.value=x.diffuseRoughness,x.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=x.diffuseRoughnessMap,t(x.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),x.sheen>0&&(g.sheenColor.value.copy(x.sheenColor).multiplyScalar(x.sheen),g.sheenRoughness.value=x.sheenRoughness,x.sheenColorMap&&(g.sheenColorMap.value=x.sheenColorMap,t(x.sheenColorMap,g.sheenColorMapTransform)),x.sheenRoughnessMap&&(g.sheenRoughnessMap.value=x.sheenRoughnessMap,t(x.sheenRoughnessMap,g.sheenRoughnessMapTransform))),x.clearcoat>0&&(g.clearcoat.value=x.clearcoat,g.clearcoatRoughness.value=x.clearcoatRoughness,x.clearcoatMap&&(g.clearcoatMap.value=x.clearcoatMap,t(x.clearcoatMap,g.clearcoatMapTransform)),x.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=x.clearcoatRoughnessMap,t(x.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),x.clearcoatNormalMap&&(g.clearcoatNormalMap.value=x.clearcoatNormalMap,t(x.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(x.clearcoatNormalScale),x.side===Ft&&g.clearcoatNormalScale.value.negate())),x.dispersion>0&&(g.dispersion.value=x.dispersion),x.retroreflectivity>0&&(g.retroreflectivity.value=x.retroreflectivity),x.iridescence>0&&(g.iridescence.value=x.iridescence,g.iridescenceIOR.value=x.iridescenceIOR,g.iridescenceThicknessMinimum.value=x.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=x.iridescenceThicknessMaximum,x.iridescenceMap&&(g.iridescenceMap.value=x.iridescenceMap,t(x.iridescenceMap,g.iridescenceMapTransform)),x.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=x.iridescenceThicknessMap,t(x.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),x.transmission>0&&(g.transmission.value=x.transmission,g.transmissionSamplerMap.value=w.texture,g.transmissionSamplerSize.value.set(w.width,w.height),x.transmissionMap&&(g.transmissionMap.value=x.transmissionMap,t(x.transmissionMap,g.transmissionMapTransform)),g.thickness.value=x.thickness,x.thicknessMap&&(g.thicknessMap.value=x.thicknessMap,t(x.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=x.attenuationDistance,g.attenuationColor.value.copy(x.attenuationColor)),x.anisotropy>0&&(g.anisotropyVector.value.set(x.anisotropy*Math.cos(x.anisotropyRotation),x.anisotropy*Math.sin(x.anisotropyRotation)),x.anisotropyMap&&(g.anisotropyMap.value=x.anisotropyMap,t(x.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=x.specularIntensity,g.specularColor.value.copy(x.specularColor),x.specularColorMap&&(g.specularColorMap.value=x.specularColorMap,t(x.specularColorMap,g.specularColorMapTransform)),x.specularIntensityMap&&(g.specularIntensityMap.value=x.specularIntensityMap,t(x.specularIntensityMap,g.specularIntensityMapTransform))}function _(g,x){x.matcap&&(g.matcap.value=x.matcap)}function S(g,x){const w=e.get(x).light;g.referencePosition.value.setFromMatrixPosition(w.matrixWorld),g.nearDistance.value=w.shadow.camera.near,g.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function jg(i,e,t,n){let s={},r={};function o(w,L){const M=L.program;n.uniformBlockBinding(w,M,s[w.id])}function l(w,L){let M=s[w.id];M===void 0&&(_(w),M=c(w),s[w.id]=M,w.addEventListener("dispose",g));const R=L.program;n.updateUBOMapping(w,R);const y=e.render.frame;r[w.id]!==y&&(d(w),r[w.id]=y)}function c(w){const L=i.createBuffer(),M=w.__size,R=w.usage;return i.bindBuffer(i.UNIFORM_BUFFER,L),i.bufferData(i.UNIFORM_BUFFER,M,R),i.bindBuffer(i.UNIFORM_BUFFER,null),L}function d(w){const L=s[w.id],M=w.uniforms,R=w.__cache;i.bindBuffer(i.UNIFORM_BUFFER,L);for(let y=0,f=M.length;y<f;y++){const E=M[y];if(Array.isArray(E))for(let O=0,T=E.length;O<T;O++)h(E[O],y,O,R);else h(E,y,0,R)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(w,L,M,R){if(u(w,L,M,R)===!0){const y=w.__offset,f=w.value;if(Array.isArray(f)){let E=0;for(let O=0;O<f.length;O++){const T=f[O],P=S(T,!0);m(T,w.__data,E),E+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else m(f,w.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,y,w.__data)}}function m(w,L,M){typeof w=="number"||typeof w=="boolean"?L[M]=w:w.isMatrix3?(L[M]=w.elements[0],L[M+1]=w.elements[1],L[M+2]=w.elements[2],L[M+3]=0,L[M+4]=w.elements[3],L[M+5]=w.elements[4],L[M+6]=w.elements[5],L[M+7]=0,L[M+8]=w.elements[6],L[M+9]=w.elements[7],L[M+10]=w.elements[8],L[M+11]=0):ArrayBuffer.isView(w)?L.set(w.subarray(0,L.length-M),M):w.toArray(L,M)}function u(w,L,M,R){const y=w.value,f=L+"_"+M;if(Array.isArray(y)){R[f]===void 0&&(R[f]=[]);const E=R[f];let O=!1;for(let T=0;T<y.length;T++)p(y[T],E,T)===!0&&(O=!0);return O}return p(y,R,f)}function p(w,L,M){if(L[M]===void 0)return typeof w=="number"||typeof w=="boolean"?L[M]=w:ArrayBuffer.isView(w)?L[M]=w.slice():L[M]=w.clone(),!0;{const R=L[M];if(typeof w=="number"||typeof w=="boolean"){if(R!==w)return L[M]=w,!0}else{if(ArrayBuffer.isView(w))return!0;if(R.equals(w)===!1)return R.copy(w),!0}}return!1}function _(w){const L=w.uniforms;let M=0;const R=16;for(let f=0,E=L.length;f<E;f++){const O=Array.isArray(L[f])?L[f]:[L[f]];for(let T=0,P=O.length;T<P;T++){const B=O[T],N=Array.isArray(B.value)?B.value:[B.value],D=Array.isArray(L[f])||Array.isArray(B.value);let k=M;for(let W=0,ee=N.length;W<ee;W++){const z=N[W],Z=S(z,D),ce=M%R,ge=ce%Z.boundary,Be=ce+ge;M+=ge,Be!==0&&R-Be<Z.storage&&(M+=R-Be),W===0&&(k=M),M+=Z.storage}const $=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new $((M-k)/Float32Array.BYTES_PER_ELEMENT),B.__offset=k}}const y=M%R;return y>0&&(M+=R-y),w.__size=M,w.__cache={},this}function S(w,L){const M={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(M.boundary=4,M.storage=4):w.isVector2?(M.boundary=8,M.storage=8):w.isVector3||w.isColor?(M.boundary=16,M.storage=12):w.isVector4?(M.boundary=16,M.storage=16):w.isMatrix3?(M.boundary=16,M.storage=48):w.isMatrix4?(M.boundary=16,M.storage=64):w.isTexture?Oe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(w)?(M.boundary=16,M.storage=w.byteLength):Oe("WebGLRenderer: Unsupported uniform value type.",w),L===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function g(w){const L=w.target;L.removeEventListener("dispose",g),i.deleteBuffer(s[L.id]),delete s[L.id],delete r[L.id]}function x(){for(const w in s)i.deleteBuffer(s[w]);s={},r={}}return{bind:o,update:l,dispose:x}}const Vg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let an=null;function Wg(){return an===null&&(an=new Af(Vg,16,16,Jn,fn),an.name="DFG_LUT",an.minFilter=Ut,an.magFilter=Ut,an.wrapS=Sn,an.wrapT=Sn,an.generateMipmaps=!1,an.needsUpdate=!0),an}class Xg{constructor(e={}){const{canvas:t=zh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:l=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:d=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:u=!1,outputBufferType:p=Ht}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=o;const S=p,g=new Set([Oa,Fa,Ua]),x=new Set([Ht,hn,$i,Ei,Da,Ia]),w=new Uint32Array(4),L=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]};let R=null,y=null;const f=[],E=[];let O=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=yn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const T=this;let P=!1,B=null,N=null,D=null,k=null;this._outputColorSpace=Gt;let $=0,W=0,ee=null,z=-1,Z=null;const ce=new pt,ge=new pt;let Be=null;const J=new Ze(0);let ue=0,Me=t.width,Te=t.height,re=1,Le=null,Je=null;const Ae=new pt(0,0,Me,Te),Xe=new pt(0,0,Me,Te);let qe=!1;const He=new Zi,mt=new Ha;let ct=!1,vt=!1;const st=new xt,St=new X,I=new pt,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let tt=!1;function Ge(){return ee===null?re:1}let U=n;function ot(b,F){return t.getContext(b,F)}let Qe,ke,de,De,Ne,we,A,v,G,ne,Q,le,te,j,Y,ae,Se,C,K,ie,oe,pe,me;try{const b={alpha:!0,depth:s,stencil:r,antialias:l,premultipliedAlpha:c,preserveDrawingBuffer:d,powerPreference:h,failIfMajorPerformanceCaveat:m};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ca}`),t.addEventListener("webglcontextlost",je,!1),t.addEventListener("webglcontextrestored",Ce,!1),t.addEventListener("webglcontextcreationerror",xe,!1),U===null){const F="webgl2";if(U=ot(F,b),U===null)throw ot(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ue()}catch(b){throw t.removeEventListener("webglcontextlost",je,!1),t.removeEventListener("webglcontextrestored",Ce,!1),t.removeEventListener("webglcontextcreationerror",xe,!1),at("WebGLRenderer: "+b.message),b}function Ue(){Qe=new Y0(U),Qe.init(),oe=new Fg(U,Qe),ke=new B0(U,Qe,e,oe),de=new Ig(U,Qe),ke.reversedDepthBuffer&&u&&de.buffers.depth.setReversed(!0),N=U.createFramebuffer(),D=U.createFramebuffer(),k=U.createFramebuffer(),De=new J0(U),Ne=new bg,we=new Ug(U,Qe,de,Ne,ke,oe,De),A=new $0(T),v=new Kf(U),pe=new F0(U,v),G=new K0(U,v,De,pe),ne=new ex(U,G,v,pe,De),C=new Q0(U,ke,we),Y=new z0(Ne),Q=new vg(T,A,Qe,ke,pe,Y),le=new Hg(T,Ne),te=new Sg,j=new Rg(Qe),Se=new U0(T,A,de,ne,_,c),ae=new Dg(T,ne,ke),me=new jg(U,De,ke,de),K=new O0(U,Qe,De),ie=new Z0(U,Qe,De),De.programs=Q.programs,T.capabilities=ke,T.extensions=Qe,T.properties=Ne,T.renderLists=te,T.shadowMap=ae,T.state=de,T.info=De}S!==Ht&&(O=new nx(S,t.width,t.height,l,s,r));const se=new Gg(T,U);this.xr=se,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const b=Qe.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=Qe.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return re},this.setPixelRatio=function(b){b===void 0||b===re||(re=b,this.setSize(Me,Te,!1))},this.getSize=function(b){return b.set(Me,Te)},this.setSize=function(b,F,q=!0){if(se.isPresenting){Oe("WebGLRenderer: Can't change size while VR device is presenting.");return}Me=b,Te=F,t.width=Math.floor(b*re),t.height=Math.floor(F*re),q===!0&&(t.style.width=b+"px",t.style.height=F+"px"),O!==null&&O.setSize(t.width,t.height),this.setViewport(0,0,b,F)},this.getDrawingBufferSize=function(b){return b.set(Me*re,Te*re).floor()},this.setDrawingBufferSize=function(b,F,q){Me=b,Te=F,re=q,t.width=Math.floor(b*q),t.height=Math.floor(F*q),O!==null&&O.setSize(t.width,t.height),this.setViewport(0,0,b,F)},this.setEffects=function(b){if(S===Ht){at("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(b){for(let F=0;F<b.length;F++)if(b[F].isOutputPass===!0){Oe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}O.setEffects(b||[])},this.getCurrentViewport=function(b){return b.copy(ce)},this.getViewport=function(b){return b.copy(Ae)},this.setViewport=function(b,F,q,H){b.isVector4?Ae.set(b.x,b.y,b.z,b.w):Ae.set(b,F,q,H),de.viewport(ce.copy(Ae).multiplyScalar(Ge()).round())},this.getScissor=function(b){return b.copy(Xe)},this.setScissor=function(b,F,q,H){b.isVector4?Xe.set(b.x,b.y,b.z,b.w):Xe.set(b,F,q,H),de.scissor(ge.copy(Xe).multiplyScalar(Ge()).round())},this.getScissorTest=function(){return qe},this.setScissorTest=function(b){de.setScissorTest(qe=b)},this.setOpaqueSort=function(b){Le=b},this.setTransparentSort=function(b){Je=b},this.getClearColor=function(b){return b.copy(Se.getClearColor())},this.setClearColor=function(){Se.setClearColor(...arguments)},this.getClearAlpha=function(){return Se.getClearAlpha()},this.setClearAlpha=function(){Se.setClearAlpha(...arguments)},this.clear=function(b=!0,F=!0,q=!0){let H=0;if(b){let V=!1;if(ee!==null){const he=ee.texture.format;V=g.has(he)}if(V){const he=ee.texture.type,Ee=x.has(he),fe=Se.getClearColor(),ve=Se.getClearAlpha(),Pe=fe.r,Fe=fe.g,et=fe.b;Ee?(w[0]=Pe,w[1]=Fe,w[2]=et,w[3]=ve,U.clearBufferuiv(U.COLOR,0,w)):(L[0]=Pe,L[1]=Fe,L[2]=et,L[3]=ve,U.clearBufferiv(U.COLOR,0,L))}else H|=U.COLOR_BUFFER_BIT}F&&(H|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(H|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&U.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(b){b.setRenderer(this),B=b},this.dispose=function(){t.removeEventListener("webglcontextlost",je,!1),t.removeEventListener("webglcontextrestored",Ce,!1),t.removeEventListener("webglcontextcreationerror",xe,!1),O!==null&&O.dispose(),Se.dispose(),te.dispose(),j.dispose(),we.dispose(),Ne.dispose(),A.dispose(),ne.dispose(),G.dispose(),pe.dispose(),me.dispose(),Q.dispose(),se.dispose(),se.removeEventListener("sessionstart",Qa),se.removeEventListener("sessionend",eo),Gn.stop()};function je(b){b.preventDefault(),Co("WebGLRenderer: Context Lost."),P=!0}function Ce(){Co("WebGLRenderer: Context Restored."),P=!1;const b=De.autoReset,F=ae.enabled,q=ae.autoUpdate,H=ae.needsUpdate,V=ae.type;Ue(),De.autoReset=b,ae.enabled=F,ae.autoUpdate=q,ae.needsUpdate=H,ae.type=V}function xe(b){at("WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Ve(b){const F=b.target;F.removeEventListener("dispose",Ve),bt(F)}function bt(b){Xt(b),Ne.remove(b)}function Xt(b){const F=Ne.get(b).programs;F!==void 0&&(F.forEach(function(q){Q.releaseProgram(q)}),(b.isShaderMaterial||b.isNodeMaterial)&&Q.releaseShaderCache(b))}this.renderBufferDirect=function(b,F,q,H,V,he){F===null&&(F=be);const Ee=V.isMesh&&V.matrixWorld.determinantAffine()<0,fe=Vc(b,F,q,H,V);de.setMaterial(H,Ee);let ve=q.index,Pe=1;if(H.wireframe===!0){if(ve=G.getWireframeAttribute(q),ve===void 0)return;Pe=2}const Fe=q.drawRange,et=q.attributes.position;let Re=Fe.start*Pe,Ye=(Fe.start+Fe.count)*Pe;he!==null&&(Re=Math.max(Re,he.start*Pe),Ye=Math.min(Ye,(he.start+he.count)*Pe)),ve!==null?(Re=Math.max(Re,0),Ye=Math.min(Ye,ve.count)):et!=null&&(Re=Math.max(Re,0),Ye=Math.min(Ye,et.count));const gt=Ye-Re;if(gt<0||gt===1/0)return;pe.setup(V,H,fe,q,ve);let ht,dt=K;if(ve!==null&&(ht=v.get(ve),dt=ie,dt.setIndex(ht)),V.isMesh)H.wireframe===!0?(de.setLineWidth(H.wireframeLinewidth*Ge()),dt.setMode(U.LINES)):dt.setMode(U.TRIANGLES);else if(V.isLine){let Nt=H.linewidth;Nt===void 0&&(Nt=1),de.setLineWidth(Nt*Ge()),V.isLineSegments?dt.setMode(U.LINES):V.isLineLoop?dt.setMode(U.LINE_LOOP):dt.setMode(U.LINE_STRIP)}else V.isPoints?dt.setMode(U.POINTS):V.isSprite&&dt.setMode(U.TRIANGLES);if(V.isBatchedMesh)if(Qe.get("WEBGL_multi_draw"))dt.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const Nt=V._multiDrawStarts,ye=V._multiDrawCounts,Dt=V._multiDrawCount,rt=ve?v.get(ve).bytesPerElement:1,kn=Ne.get(H).currentProgram.getUniforms();for(let Ct=0;Ct<Dt;Ct++)kn.setValue(U,"_gl_DrawID",Ct),dt.render(Nt[Ct]/rt,ye[Ct])}else if(V.isInstancedMesh)dt.renderInstances(Re,gt,V.count);else if(q.isInstancedBufferGeometry){const Nt=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,ye=Math.min(q.instanceCount,Nt);dt.renderInstances(Re,gt,ye)}else dt.render(Re,gt)};function Ja(b,F,q,H){B!==null&&b.isNodeMaterial&&B.setObject(H,b),ct===!0&&Y.setState(b,q,!1),b.transparent===!0&&b.side===cn&&b.forceSinglePass===!1?(b.side=Ft,b.needsUpdate=!0,Pi(b,F,H),b.side=Kn,b.needsUpdate=!0,Pi(b,F,H),b.side=cn):Pi(b,F,H)}this.compile=function(b,F,q=null){q===null&&(q=b),B!==null&&B.renderStart(b,F,q),y=j.get(q),y.init(F),E.push(y),q.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(y.pushLight(V),V.castShadow&&y.pushShadow(V))}),b!==q&&b.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(y.pushLight(V),V.castShadow&&y.pushShadow(V))}),y.setupLights(),B!==null&&B.updateLights(y.state.lightsArray),vt=this.localClippingEnabled,ct=Y.init(this.clippingPlanes,vt),ct===!0&&Y.setGlobalState(this.clippingPlanes,F),B!==null&&ae.render(y.state.shadowsArray,q,F);const H=new Set;return b.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const he=V.material;if(he)if(Array.isArray(he))for(let Ee=0;Ee<he.length;Ee++){const fe=he[Ee];Ja(fe,q,F,V),H.add(fe)}else Ja(he,q,F,V),H.add(he)}),y=E.pop(),B!==null&&B.renderEnd(),H},this.compileAsync=function(b,F,q=null){const H=this.compile(b,F,q);return new Promise(V=>{function he(){if(H.forEach(function(Ee){const ve=Ne.get(Ee).currentProgram;(ve===void 0||ve.isReady())&&H.delete(Ee)}),H.size===0){V(b);return}setTimeout(he,10)}Qe.get("KHR_parallel_shader_compile")!==null?he():setTimeout(he,10)})};let tr=null;function Hc(b){tr&&tr(b)}function Qa(){Gn.stop()}function eo(){Gn.start()}const Gn=new Nc;Gn.setAnimationLoop(Hc),typeof self<"u"&&Gn.setContext(self),this.setAnimationLoop=function(b){tr=b,se.setAnimationLoop(b),b===null?Gn.stop():Gn.start()},se.addEventListener("sessionstart",Qa),se.addEventListener("sessionend",eo),this.render=function(b,F){if(F!==void 0&&F.isCamera!==!0){at("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;B!==null&&B.renderStart(b,F);const q=se.enabled===!0&&se.isPresenting===!0,H=O!==null&&(ee===null||q)&&O.begin(T,ee);if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),se.enabled===!0&&se.isPresenting===!0&&(O===null||O.isCompositing()===!1)&&(se.cameraAutoUpdate===!0&&se.updateCamera(F),F=se.getCamera()),b.isScene===!0&&b.onBeforeRender(T,b,F,ee),y=j.get(b,E.length),y.init(F),y.state.textureUnits=we.getTextureUnits(),E.push(y),st.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?mt.setFromArrayCamera(F):He.setFromProjectionMatrix(st,en,F.reversedDepth),vt=this.localClippingEnabled,ct=Y.init(this.clippingPlanes,vt),R=te.get(b,f.length),R.init(),f.push(R),this.info.render.frame++,se.enabled===!0&&se.isPresenting===!0){const Ee=T.xr.getDepthSensingMesh();Ee!==null&&nr(Ee,F,-1/0,T.sortObjects)}nr(b,F,0,T.sortObjects),R.finish(),B!==null&&B.updateLights(y.state.lightsArray),T.sortObjects===!0&&R.sort(Le,Je),tt=se.enabled===!1||se.isPresenting===!1||se.hasDepthSensing()===!1,tt&&Se.addToRenderList(R,b),this.info.autoReset===!0&&this.info.reset(),ct===!0&&Y.beginShadows();const V=y.state.shadowsArray;if(ae.render(V,b,F),ct===!0&&Y.endShadows(),(H&&O.hasRenderPass())===!1){const Ee=R.opaque,fe=R.transmissive;if(y.setupLights(),F.isArrayCamera){const ve=F.cameras;if(fe.length>0)for(let Pe=0,Fe=ve.length;Pe<Fe;Pe++){const et=ve[Pe];no(Ee,fe,b,et)}tt&&Se.render(b);for(let Pe=0,Fe=ve.length;Pe<Fe;Pe++){const et=ve[Pe];to(R,b,et,et.viewport)}}else fe.length>0&&no(Ee,fe,b,F),tt&&Se.render(b),to(R,b,F)}ee!==null&&W===0&&(we.updateMultisampleRenderTarget(ee),we.updateRenderTargetMipmap(ee)),H&&O.end(T),b.isScene===!0&&b.onAfterRender(T,b,F),pe.resetDefaultState(),z=-1,Z=null,E.pop(),E.length>0?(y=E[E.length-1],we.setTextureUnits(y.state.textureUnits),ct===!0&&Y.setGlobalState(T.clippingPlanes,y.state.camera)):y=null,f.pop(),f.length>0?R=f[f.length-1]:R=null,B!==null&&B.renderEnd()};function nr(b,F,q,H){if(b.visible===!1)return;if(b.layers.test(F.layers)){if(b.isGroup)q=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(F);else if(b.isLight)y.pushLight(b),b.castShadow&&y.pushShadow(b);else if(b.isSprite){const Ee=F.isArrayCamera?mt:He;if(!b.frustumCulled||b.intersectsFrustum(Ee)){H&&I.setFromMatrixPosition(b.matrixWorld).applyMatrix4(st);const fe=ne.update(b),ve=b.material;ve.visible&&R.push(b,fe,ve,q,I.z,null,F)}}else if(b.isMesh||b.isLine||b.isPoints){const Ee=F.isArrayCamera?mt:He;if(!b.frustumCulled||b.intersectsFrustum(Ee)){const fe=ne.update(b),ve=b.material;if(H&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),I.copy(b.boundingSphere.center)):(fe.boundingSphere===null&&fe.computeBoundingSphere(),I.copy(fe.boundingSphere.center)),I.applyMatrix4(b.matrixWorld).applyMatrix4(st)),Array.isArray(ve)){const Pe=fe.groups;for(let Fe=0,et=Pe.length;Fe<et;Fe++){const Re=Pe[Fe],Ye=ve[Re.materialIndex];Ye&&Ye.visible&&R.push(b,fe,Ye,q,I.z,Re,F)}}else ve.visible&&R.push(b,fe,ve,q,I.z,null,F)}}}const he=b.children;for(let Ee=0,fe=he.length;Ee<fe;Ee++)nr(he[Ee],F,q,H)}function to(b,F,q,H){const{opaque:V,transmissive:he,transparent:Ee}=b;y.setupLightsView(q),ct===!0&&Y.setGlobalState(T.clippingPlanes,q),H&&de.viewport(ce.copy(H)),V.length>0&&Qi(V,F,q),he.length>0&&Qi(he,F,q),Ee.length>0&&Qi(Ee,F,q),de.buffers.depth.setTest(!0),de.buffers.depth.setMask(!0),de.buffers.color.setMask(!0),de.setPolygonOffset(!1)}function no(b,F,q,H){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(y.state.transmissionRenderTarget[H.id]===void 0){const Re=Qe.has("EXT_color_buffer_half_float")||Qe.has("EXT_color_buffer_float");y.state.transmissionRenderTarget[H.id]=new un(1,1,{generateMipmaps:!0,type:Re?fn:Ht,minFilter:Si,samples:Math.max(4,ke.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:nt.workingColorSpace})}const he=y.state.transmissionRenderTarget[H.id],Ee=H.viewport||ce;he.setSize(Ee.z*T.transmissionResolutionScale,Ee.w*T.transmissionResolutionScale);const fe=T.getRenderTarget(),ve=T.getActiveCubeFace(),Pe=T.getActiveMipmapLevel();T.setRenderTarget(he),T.getClearColor(J),ue=T.getClearAlpha(),ue<1&&T.setClearColor(16777215,.5),T.clear(),tt&&Se.render(q);const Fe=T.toneMapping;T.toneMapping=yn;const et=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),y.setupLightsView(H),ct===!0&&Y.setGlobalState(T.clippingPlanes,H),Qi(b,q,H),we.updateMultisampleRenderTarget(he),we.updateRenderTargetMipmap(he),Qe.has("WEBGL_multisampled_render_to_texture")===!1){let Re=!1;for(let Ye=0,gt=F.length;Ye<gt;Ye++){const ht=F[Ye],{object:dt,geometry:Nt,material:ye,group:Dt}=ht;if(ye.side===cn&&dt.layers.test(H.layers)){const rt=ye.side;ye.side=Ft,ye.needsUpdate=!0,io(dt,q,H,Nt,ye,Dt),ye.side=rt,ye.needsUpdate=!0,Re=!0}}Re===!0&&(we.updateMultisampleRenderTarget(he),we.updateRenderTargetMipmap(he))}T.setRenderTarget(fe,ve,Pe),T.setClearColor(J,ue),et!==void 0&&(H.viewport=et),T.toneMapping=Fe}function Qi(b,F,q){const H=F.isScene===!0?F.overrideMaterial:null;for(let V=0,he=b.length;V<he;V++){const Ee=b[V],{object:fe,geometry:ve,group:Pe}=Ee;let Fe=Ee.material;Fe.allowOverride===!0&&H!==null&&(Fe=H),fe.layers.test(q.layers)&&io(fe,F,q,ve,Fe,Pe)}}function io(b,F,q,H,V,he){B!==null&&V.isNodeMaterial&&B.setObject(b,V),b.onBeforeRender(T,F,q,H,V,he),b.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),V.onBeforeRender(T,F,q,H,b,he),V.transparent===!0&&V.side===cn&&V.forceSinglePass===!1?(V.side=Ft,V.needsUpdate=!0,T.renderBufferDirect(q,F,H,V,b,he),V.side=Kn,V.needsUpdate=!0,T.renderBufferDirect(q,F,H,V,b,he),V.side=cn):T.renderBufferDirect(q,F,H,V,b,he),b.onAfterRender(T,F,q,H,V,he)}function so(b){let F=0;for(const q of b)q.texture!==null&&F++;return F}function Pi(b,F,q){F.isScene!==!0&&(F=be);const H=Ne.get(b),V=y.state.lights,he=y.state.shadowsArray,Ee=V.state.version,fe=Q.getParameters(b,V.state,he,F,q,y.state.lightProbeGridArray),ve=Q.getProgramCacheKey(fe);let Pe=H.programs;H.environment=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?F.environment:null,H.fog=F.fog;const Fe=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap;H.envMap=A.get(b.envMap||H.environment,Fe),H.envMapRotation=H.environment!==null&&b.envMap===null?F.environmentRotation:b.envMapRotation,Pe===void 0&&(b.addEventListener("dispose",Ve),Pe=new Map,H.programs=Pe,H.programVariants=new Map);let et=Pe.get(ve);if(et!==void 0){if(H.currentProgram===et&&H.lightsStateVersion===Ee)return ao(b,fe),et}else fe.uniforms=Q.getUniforms(b),B!==null&&b.isNodeMaterial&&B.build(b,q,fe),b.onBeforeCompile(fe,T),et=Q.acquireProgram(fe,ve),Pe.set(ve,et),H.uniforms=fe.uniforms;const Re=H.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Re.clippingPlanes=Y.uniform),ao(b,fe),H.needsLights=Xc(b),H.lightsStateVersion=Ee,H.needsLights&&(Re.ambientLightColor.value=V.state.ambient,Re.sunLights.value=V.state.sun,Re.sunLightShadows.value=V.state.sunShadow,Re.directionalLights.value=V.state.directional,Re.directionalLightShadows.value=V.state.directionalShadow,Re.spotLights.value=V.state.spot,Re.spotLightShadows.value=V.state.spotShadow,Re.rectAreaLights.value=V.state.rectArea,Re.ltc_1.value=V.state.rectAreaLTC1,Re.ltc_2.value=V.state.rectAreaLTC2,Re.pointLights.value=V.state.point,Re.pointLightShadows.value=V.state.pointShadow,Re.hemisphereLights.value=V.state.hemi,Re.sunShadowMatrix.value=V.state.sunShadowMatrix,Re.sunShadowCascade.value=V.state.sunShadowCascade,Re.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Re.spotLightMatrix.value=V.state.spotLightMatrix,Re.spotLightMap.value=V.state.spotLightMap,Re.pointShadowMatrix.value=V.state.pointShadowMatrix),H.numLightProbeGrids=so(y.state.lightProbeGridArray),H.currentProgram=et,H.uniformsList=null,et}function jc(b,F,q,H,V){const he=Ne.get(b),Ee=he.currentProgram.id+","+H+","+V;let fe=he.programVariants.get(Ee);return fe===void 0?(fe=Pi(b,F,q),he.programVariants.set(Ee,fe)):(he.currentProgram=fe,he.uniformsList=null,he.outputColorSpace=H,he.toneMapping=V),fe}function ro(b){if(b.uniformsList===null){const F=b.currentProgram.getUniforms();b.uniformsList=ks.seqWithValue(F.seq,b.uniforms)}return b.uniformsList}function ao(b,F){const q=Ne.get(b);q.outputColorSpace=F.outputColorSpace,q.batching=F.batching,q.batchingColor=F.batchingColor,q.instancing=F.instancing,q.instancingColor=F.instancingColor,q.instancingMorph=F.instancingMorph,q.skinning=F.skinning,q.morphTargets=F.morphTargets,q.morphNormals=F.morphNormals,q.morphColors=F.morphColors,q.morphTargetsCount=F.morphTargetsCount,q.numClippingPlanes=F.numClippingPlanes,q.numIntersection=F.numClipIntersection,q.vertexAlphas=F.vertexAlphas,q.vertexTangents=F.vertexTangents,q.toneMapping=F.toneMapping}function Vc(b,F,q,H,V){F.isScene!==!0&&(F=be),we.resetTextureUnits();const he=F.fog,Ee=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?F.environment:null,fe=ee===null?T.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:nt.workingColorSpace,ve=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Pe=A.get(H.envMap||Ee,ve),Fe=H.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,et=!!q.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Re=!!q.morphAttributes.position,Ye=!!q.morphAttributes.normal,gt=!!q.morphAttributes.color;let ht=yn;H.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(ht=T.toneMapping);const dt=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,Nt=dt!==void 0?dt.length:0,ye=Ne.get(H),Dt=y.state.lights;if(ct===!0&&(vt===!0||b!==Z)){const ft=b===Z&&H.id===z;Y.setState(H,b,ft)}let rt=!1,kn=!1;H.version===ye.__version?ye.needsLights&&ye.lightsStateVersion!==Dt.state.version||V.isBatchedMesh&&ye.batching===!1||!V.isBatchedMesh&&ye.batching===!0||V.isBatchedMesh&&ye.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&ye.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&ye.instancing===!1||!V.isInstancedMesh&&ye.instancing===!0||V.isSkinnedMesh&&ye.skinning===!1||!V.isSkinnedMesh&&ye.skinning===!0||V.isInstancedMesh&&ye.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&ye.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&ye.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&ye.instancingMorph===!1&&V.morphTexture!==null||ye.envMap!==Pe||H.fog===!0&&ye.fog!==he||ye.numClippingPlanes!==void 0&&(ye.numClippingPlanes!==Y.numPlanes||ye.numIntersection!==Y.numIntersection)||ye.vertexAlphas!==Fe||ye.vertexTangents!==et||ye.morphTargets!==Re||ye.morphNormals!==Ye||ye.morphColors!==gt||ye.morphTargetsCount!==Nt||ye.numLightProbeGrids!==so(y.state.lightProbeGridArray)?rt=!0:(ye.outputColorSpace!==fe||ye.toneMapping!==ht)&&(kn=!0):(rt=!0,ye.__version=H.version);let Ct=ye.currentProgram;(rt===!0||kn===!0)&&(Ct=kn===!0?jc(H,F,V,fe,ht):Pi(H,F,V),B&&H.isNodeMaterial&&B.onUpdateProgram(H,Ct,ye));let es=!1,Rn=!1,Hn=!1;const it=Ct.getUniforms(),At=ye.uniforms;if(de.useProgram(Ct.program)&&(es=!0,Rn=!0,Hn=!0),H.id!==z&&(z=H.id,Rn=!0),es||Z!==b){de.buffers.depth.getReversed()&&b.reversedDepth!==!0&&(b._reversedDepth=!0,b.updateProjectionMatrix()),it.setValue(U,"projectionMatrix",b.projectionMatrix),it.setValue(U,"viewMatrix",b.matrixWorldInverse);const Et=it.map.cameraPosition;Et!==void 0&&Et.setValue(U,St.setFromMatrixPosition(b.matrixWorld)),ke.logarithmicDepthBuffer&&it.setValue(U,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&it.setValue(U,"isOrthographic",b.isOrthographicCamera===!0),Z!==b&&(Z=b,Rn=!0,Hn=!0)}if(ye.needsLights&&(Dt.state.sunShadowMap.length>0&&it.setValue(U,"sunShadowMap",Dt.state.sunShadowMap,we),Dt.state.directionalShadowMap.length>0&&it.setValue(U,"directionalShadowMap",Dt.state.directionalShadowMap,we),Dt.state.spotShadowMap.length>0&&it.setValue(U,"spotShadowMap",Dt.state.spotShadowMap,we),Dt.state.pointShadowMap.length>0&&it.setValue(U,"pointShadowMap",Dt.state.pointShadowMap,we)),V.isSkinnedMesh){it.setOptional(U,V,"bindMatrix"),it.setOptional(U,V,"bindMatrixInverse");const ft=V.skeleton;ft&&(ft.boneTexture===null&&ft.computeBoneTexture(),it.setValue(U,"boneTexture",ft.boneTexture,we))}V.isBatchedMesh&&(it.setOptional(U,V,"batchingTexture"),it.setValue(U,"batchingTexture",V._matricesTexture,we),it.setOptional(U,V,"batchingIdTexture"),it.setValue(U,"batchingIdTexture",V._indirectTexture,we),it.setOptional(U,V,"batchingColorTexture"),V._colorsTexture!==null&&it.setValue(U,"batchingColorTexture",V._colorsTexture,we));const qt=q.morphAttributes;if((qt.position!==void 0||qt.normal!==void 0||qt.color!==void 0)&&C.update(V,q,Ct),(Rn||ye.receiveShadow!==V.receiveShadow)&&(ye.receiveShadow=V.receiveShadow,it.setValue(U,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&F.environment!==null&&(At.envMapIntensity.value=F.environmentIntensity),At.dfgLUT!==void 0&&(At.dfgLUT.value=Wg()),Rn){if(it.setValue(U,"toneMappingExposure",T.toneMappingExposure),ye.needsLights&&Wc(At,Hn),he&&H.fog===!0&&le.refreshFogUniforms(At,he),le.refreshMaterialUniforms(At,H,re,Te,y.state.transmissionRenderTarget[b.id]),ye.needsLights&&ye.numLightProbeGrids>0){const ft=M;let Et=0;for(const nn of y.state.lightProbeGridArray)nn.texture!==null&&(ft.textures[Et]=nn.texture,ft.min[Et]=nn.boundingBox.min,ft.max[Et]=nn.boundingBox.max,ft.resolution[Et]=nn.resolution,ft.intensity[Et]=nn.intensity,Et++);for(const nn in ft)ft[nn].length=Et;At.probesSH.value=ft.textures,At.probesMin.value=ft.min,At.probesMax.value=ft.max,At.probesResolution.value=ft.resolution,At.probesIntensity.value=ft.intensity}ks.upload(U,ro(ye),At,we)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(ks.upload(U,ro(ye),At,we),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&it.setValue(U,"center",V.center),it.setValue(U,"modelViewMatrix",V.modelViewMatrix),it.setValue(U,"normalMatrix",V.normalMatrix),it.setValue(U,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){const ft=H.uniformsGroups;for(let Et=0,nn=ft.length;Et<nn;Et++){const lo=ft[Et];me.update(lo,Ct),me.bind(lo,Ct)}}return Ct}function Wc(b,F){b.ambientLightColor.needsUpdate=F,b.sunLights.needsUpdate=F,b.sunLightShadows.needsUpdate=F,b.directionalLights.needsUpdate=F,b.directionalLightShadows.needsUpdate=F,b.pointLights.needsUpdate=F,b.pointLightShadows.needsUpdate=F,b.spotLights.needsUpdate=F,b.spotLightShadows.needsUpdate=F,b.rectAreaLights.needsUpdate=F,b.hemisphereLights.needsUpdate=F}function Xc(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return W},this.getRenderTarget=function(){return ee},this.setRenderTargetTextures=function(b,F,q){const H=Ne.get(b);H.__autoAllocateDepthBuffer=b.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Ne.get(b.texture).__webglTexture=F,Ne.get(b.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:q,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(b,F){const q=Ne.get(b);q.__webglFramebuffer=F,q.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(b,F=0,q=0){ee=b,$=F,W=q;let H=null,V=!1,he=!1;if(b){const fe=Ne.get(b);if(fe.__useDefaultFramebuffer!==void 0){de.bindFramebuffer(U.FRAMEBUFFER,fe.__webglFramebuffer),ce.copy(b.viewport),ge.copy(b.scissor),Be=b.scissorTest,de.viewport(ce),de.scissor(ge),de.setScissorTest(Be),z=-1;return}else if(fe.__webglFramebuffer===void 0)we.setupRenderTarget(b);else if(fe.__hasExternalTextures)we.rebindTextures(b,Ne.get(b.texture).__webglTexture,Ne.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const Fe=b.depthTexture;if(fe.__boundDepthTexture!==Fe){if(Fe!==null&&Ne.has(Fe)&&(b.width!==Fe.image.width||b.height!==Fe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");we.setupDepthRenderbuffer(b)}}const ve=b.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(he=!0);const Pe=Ne.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Pe[F])?H=Pe[F][q]:H=Pe[F],V=!0):b.samples>0&&we.useMultisampledRTT(b)===!1?H=Ne.get(b).__webglMultisampledFramebuffer:Array.isArray(Pe)?H=Pe[q]:H=Pe,ce.copy(b.viewport),ge.copy(b.scissor),Be=b.scissorTest}else ce.copy(Ae).multiplyScalar(re).round(),ge.copy(Xe).multiplyScalar(re).round(),Be=qe;if(q!==0&&(H=N),de.bindFramebuffer(U.FRAMEBUFFER,H)&&de.drawBuffers(b,H),de.viewport(ce),de.scissor(ge),de.setScissorTest(Be),V){const fe=Ne.get(b.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+F,fe.__webglTexture,q)}else if(he){const fe=F;for(let ve=0;ve<b.textures.length;ve++){const Pe=Ne.get(b.textures[ve]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+ve,Pe.__webglTexture,q,fe)}}else if(b!==null&&q!==0){const fe=Ne.get(b.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,fe.__webglTexture,q)}z=-1};function oo(b){const F=Ne.get(b);return(F.__readFormat!==b.format||F.__readType!==b.type)&&(F.__readFormat=b.format,F.__readType=b.type,F.__formatReadable=ke.textureFormatReadable(b.format),F.__typeReadable=ke.textureTypeReadable(b.type)),F}this.readRenderTargetPixels=function(b,F,q,H,V,he,Ee,fe=0){if(!(b&&b.isWebGLRenderTarget)){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Ne.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Ee!==void 0&&(ve=ve[Ee]),Array.isArray(ve)&&(ve=ve[0]),ve){const Pe=de.getBoundFramebuffer(U.READ_FRAMEBUFFER);de.bindFramebuffer(U.READ_FRAMEBUFFER,ve);try{const Fe=b.textures[fe],et=Fe.format,Re=Fe.type;b.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+fe);const Ye=oo(Fe);if(Ye.__formatReadable===!1){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ye.__typeReadable===!1){at("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=b.width-H&&q>=0&&q<=b.height-V&&U.readPixels(F,q,H,V,oe.convert(et),oe.convert(Re),he)}finally{de.bindFramebuffer(U.READ_FRAMEBUFFER,Pe)}}},this.readRenderTargetPixelsAsync=async function(b,F,q,H,V,he,Ee,fe=0){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Ne.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Ee!==void 0&&(ve=ve[Ee]),Array.isArray(ve)&&(ve=ve[0]),ve)if(F>=0&&F<=b.width-H&&q>=0&&q<=b.height-V){const Pe=de.getBoundFramebuffer(U.READ_FRAMEBUFFER);de.bindFramebuffer(U.READ_FRAMEBUFFER,ve);const Fe=b.textures[fe],et=Fe.format,Re=Fe.type;b.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+fe);const Ye=oo(Fe);if(Ye.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ye.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const gt=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,gt),U.bufferData(U.PIXEL_PACK_BUFFER,he.byteLength,U.STREAM_READ),U.readPixels(F,q,H,V,oe.convert(et),oe.convert(Re),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),de.bindFramebuffer(U.READ_FRAMEBUFFER,Pe);const ht=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Gh(U,ht,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,gt),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,he),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(gt),U.deleteSync(ht),he}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(b,F=null,q=0){const H=Math.pow(2,-q),V=Math.floor(b.image.width*H),he=Math.floor(b.image.height*H),Ee=F!==null?F.x:0,fe=F!==null?F.y:0;we.setTexture2D(b,0),de.activeTexture(U.TEXTURE0),U.copyTexSubImage2D(U.TEXTURE_2D,q,0,0,Ee,fe,V,he),de.unbindTexture()},this.copyTextureToTexture=function(b,F,q=null,H=null,V=0,he=0){let Ee,fe,ve,Pe,Fe,et,Re,Ye,gt;const ht=b.isCompressedTexture?b.mipmaps[he]:b.image;if(q!==null)Ee=q.max.x-q.min.x,fe=q.max.y-q.min.y,ve=q.isBox3?q.max.z-q.min.z:1,Pe=q.min.x,Fe=q.min.y,et=q.isBox3?q.min.z:0;else{const it=Math.pow(2,-V);Ee=Math.floor(b.width*it),fe=Math.floor(b.height*it),b.isDataArrayTexture?ve=ht.depth:b.isData3DTexture?ve=Math.floor(ht.depth*it):ve=1,Pe=0,Fe=0,et=0}H!==null?(Re=H.x,Ye=H.y,gt=H.z):(Re=0,Ye=0,gt=0);const dt=oe.convert(F.format),Nt=oe.convert(F.type);let ye;F.isData3DTexture?(we.setTexture3D(F,0),ye=U.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(we.setTexture2DArray(F,0),ye=U.TEXTURE_2D_ARRAY):(we.setTexture2D(F,0),ye=U.TEXTURE_2D),de.activeTexture(U.TEXTURE0),de.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,F.flipY),de.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),de.pixelStorei(U.UNPACK_ALIGNMENT,F.unpackAlignment);const Dt=de.getParameter(U.UNPACK_ROW_LENGTH),rt=de.getParameter(U.UNPACK_IMAGE_HEIGHT),kn=de.getParameter(U.UNPACK_SKIP_PIXELS),Ct=de.getParameter(U.UNPACK_SKIP_ROWS),es=de.getParameter(U.UNPACK_SKIP_IMAGES);de.pixelStorei(U.UNPACK_ROW_LENGTH,ht.width),de.pixelStorei(U.UNPACK_IMAGE_HEIGHT,ht.height),de.pixelStorei(U.UNPACK_SKIP_PIXELS,Pe),de.pixelStorei(U.UNPACK_SKIP_ROWS,Fe),de.pixelStorei(U.UNPACK_SKIP_IMAGES,et);const Rn=b.isDataArrayTexture||b.isData3DTexture,Hn=F.isDataArrayTexture||F.isData3DTexture;if(b.isDepthTexture){const it=Ne.get(b),At=Ne.get(F),qt=Ne.get(it.__renderTarget),ft=Ne.get(At.__renderTarget);de.bindFramebuffer(U.READ_FRAMEBUFFER,qt.__webglFramebuffer),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,ft.__webglFramebuffer);for(let Et=0;Et<ve;Et++)Rn&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ne.get(b).__webglTexture,V,et+Et),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ne.get(F).__webglTexture,he,gt+Et)),U.blitFramebuffer(Pe,Fe,Pe+Ee,Fe+fe,Re,Ye,Re+Ee,Ye+fe,U.DEPTH_BUFFER_BIT,U.NEAREST);de.bindFramebuffer(U.READ_FRAMEBUFFER,null),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(V!==0||b.isRenderTargetTexture||Ne.has(b)){const it=Ne.get(b),At=Ne.get(F);de.bindFramebuffer(U.READ_FRAMEBUFFER,D),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,k);for(let qt=0;qt<ve;qt++)Rn?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,it.__webglTexture,V,et+qt):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,it.__webglTexture,V),Hn?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,At.__webglTexture,he,gt+qt):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,At.__webglTexture,he),V!==0?U.blitFramebuffer(Pe,Fe,Pe+Ee,Fe+fe,Re,Ye,Re+Ee,Ye+fe,U.COLOR_BUFFER_BIT,U.NEAREST):Hn?U.copyTexSubImage3D(ye,he,Re,Ye,gt+qt,Pe,Fe,Ee,fe):U.copyTexSubImage2D(ye,he,Re,Ye,Pe,Fe,Ee,fe);de.bindFramebuffer(U.READ_FRAMEBUFFER,null),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else Hn?b.isDataTexture||b.isData3DTexture?U.texSubImage3D(ye,he,Re,Ye,gt,Ee,fe,ve,dt,Nt,ht.data):F.isCompressedArrayTexture?U.compressedTexSubImage3D(ye,he,Re,Ye,gt,ht.width,ht.height,ve,dt,ht.data):U.texSubImage3D(ye,he,Re,Ye,gt,Ee,fe,ve,dt,Nt,ht):b.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,he,Re,Ye,Ee,fe,dt,Nt,ht.data):b.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,he,Re,Ye,ht.width,ht.height,dt,ht.data):U.texSubImage2D(U.TEXTURE_2D,he,Re,Ye,Ee,fe,dt,Nt,ht);de.pixelStorei(U.UNPACK_ROW_LENGTH,Dt),de.pixelStorei(U.UNPACK_IMAGE_HEIGHT,rt),de.pixelStorei(U.UNPACK_SKIP_PIXELS,kn),de.pixelStorei(U.UNPACK_SKIP_ROWS,Ct),de.pixelStorei(U.UNPACK_SKIP_IMAGES,es),he===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&U.generateMipmap(ye),de.unbindTexture()},this.initRenderTarget=function(b){Ne.get(b).__webglFramebuffer===void 0&&we.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?we.setTextureCube(b,0):b.isData3DTexture?we.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?we.setTexture2DArray(b,0):we.setTexture2D(b,0),de.unbindTexture()},this.resetState=function(){$=0,W=0,ee=null,de.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return en}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=nt._getDrawingBufferColorSpace(e),t.unpackColorSpace=nt._getUnpackColorSpace()}}const Al=i=>{if(typeof document>"u")return null;const e=document.createElement("canvas");e.width=256,e.height=128;const t=e.getContext("2d");if(!t)return null;t.clearRect(0,0,e.width,e.height),t.fillStyle="#e7e5e4",t.font="bold 20px monospace",i.forEach((s,r)=>{t.fillText(s,12,34+r*34)});const n=new Nf(e);return n.needsUpdate=!0,n},Ur=(i,e,t,n,s,r)=>{const o=new Jt;o.name=i;const l=new $n({color:1841431,roughness:.95}),c=new $n({color:5722958,roughness:.85});r.materials.push(l,c);const d=new gi(.18,.34,e*.68,8),h=new $s(.18,12,10);r.geometries.push(d,h);const m=new ut(d,l);m.position.y=e*.34;const u=new ut(h,l);if(u.position.y=e*.78,o.add(m,u),t){const p=new gi(.04,.04,.45,6),_=new gi(.08,.09,.22,8),S=new $s(.055,8,8),g=new xi({color:16498468});r.geometries.push(p,_,S),r.materials.push(g);const x=new ut(p,c);x.position.set(.24,e*.64,-.18),x.rotation.x=Math.PI/2.4,x.rotation.z=-.35;const w=new ut(_,c);w.name="OilLanternMesh",w.position.set(.42,e*.72,-.36);const L=new ut(S,g);L.position.set(.42,e*.72,-.36),o.add(x,w,L)}if(n){const p=new An(.1,.65,.42);r.geometries.push(p);const _=new ut(p,c);_.position.set(.32,e*.45,-.05),o.add(_)}if(s){const p=new gi(.025,.025,e*.95,6);r.geometries.push(p);const _=new ut(p,c);_.position.set(-.32,e*.48,-.08),o.add(_)}return o},qg=({phase:i,mood:e})=>{const t=Ie.useRef(null),n=Ie.useRef(sr(i)),[s,r]=Ie.useState(!1);Ie.useEffect(()=>{n.current=sr(i)},[i]),Ie.useEffect(()=>{const c=t.current;if(!c)return;let d;try{d=new Xg({antialias:!0,alpha:!1,powerPreference:"default"})}catch{r(!1);return}const h=Math.max(320,c.clientWidth||640),m=Math.max(200,c.clientHeight||256);d.setSize(h,m),d.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),d.toneMapping=La,d.toneMappingExposure=1.05,c.appendChild(d.domElement),r(!0);const u={geometries:[],materials:[],textures:[]},p=new gf;p.name="LaplaceDiscoveryScene",p.background=new Ze(1315344),p.fog=new ka(1512466,.085);const _=new kt(46,h/m,.1,40);_.name="MainCamera";const S=n.current;_.position.set(...S.cameraPos);const g=new X(...S.cameraLookAt);_.lookAt(g);const x=new Xf(4472892,.48);x.name="AmbientLight",p.add(x);const w=new Jt;w.name="CorridorGroup";const L=new $n({color:1512466,roughness:.95}),M=new $n({color:789001,roughness:.98}),R=new $n({color:2696484,roughness:.92}),y=new $n({color:3880242,roughness:.9}),f=new $n({color:3418144,roughness:.85});u.materials.push(L,M,R,y,f);const E=new bn(7.2,18),O=new bn(18,4.4),T=new bn(7.2,4.4),P=new An(.42,4.2,.48),B=new An(6.4,.42,.48),N=new An(1.45,2.75,.14);u.geometries.push(E,O,T,P,B,N);const D=new ut(E,L);D.name="Floor",D.rotation.x=-Math.PI/2,D.position.set(0,0,-2);const k=new ut(E,M);k.name="Ceiling",k.rotation.x=Math.PI/2,k.position.set(0,4.2,-2);const $=new ut(O,R);$.name="LeftWall",$.rotation.y=Math.PI/2,$.position.set(-3.2,2.1,-2);const W=new ut(O,R);W.name="RightWall",W.rotation.y=-Math.PI/2,W.position.set(3.2,2.1,-2);const ee=new ut(T,R);ee.position.set(0,2.1,-6.9);const z=new Jt;z.name="StoneArches",[-5.2,-2.4,.4,3.2].forEach(te=>{const j=new ut(P,y);j.position.set(-3,2.1,te);const Y=new ut(P,y);Y.position.set(3,2.1,te);const ae=new ut(B,y);ae.position.set(0,4,te),z.add(j,Y,ae)});const Z=new Jt;Z.name="ChalkEquations";const ce=[],ge=new bn(1.9,.95);u.geometries.push(ge);const Be=Al(["Σ(x) = Δt","Andar XX","N ↑ · 12 passos"]),J=Al(["∂ψ / ∂t","XX → XXIII","Arco VII"]);if(Be){u.textures.push(Be);const te=new xi({map:Be,transparent:!0,opacity:.1,depthWrite:!1});u.materials.push(te),ce.push(te);const j=new ut(ge,te);j.position.set(-3.12,1.9,-2.2),j.rotation.y=Math.PI/2,Z.add(j)}if(J){u.textures.push(J);const te=new xi({map:J,transparent:!0,opacity:.1,depthWrite:!1});u.materials.push(te),ce.push(te);const j=new ut(ge,te);j.position.set(3.12,1.95,-3.1),j.rotation.y=-Math.PI/2,Z.add(j)}const ue=new Jt;ue.name="DoorPivot",ue.position.set(.15,0,-6.5);const Me=new ut(N,f);Me.name="DoorLeaf",Me.position.set(.72,1.38,0),ue.add(Me),w.add(D,k,$,W,ee,z,Z,ue),p.add(w);const Te=new Jt;Te.name="PartyGroup",Te.position.set(-1.15,0,S.partyPosZ);const re=Ur("Scout1",1.82,!0,!1,!1,u);re.position.set(.55,0,0);const Le=Ur("Scout2",1.74,!1,!0,!1,u);Le.position.set(-.22,0,.55);const Je=Ur("Scout3",1.68,!1,!1,!0,u);Je.position.set(-.82,0,1.05);const Ae=new Ot;Ae.position.set(...S.lanternTarget),p.add(Ae);const Xe=new Hf(16498468,S.lanternIntensity,22,Math.PI/4.2,.55,1.4);Xe.name="LanternSpotLight",Xe.position.set(.42,1.35,-.4),Xe.target=Ae,re.add(Xe);const qe=new Vf(16096779,3.2,7.5,1.8);qe.name="LanternPointLight",qe.position.set(.42,1.35,-.25),re.add(qe),Te.add(re,Le,Je),p.add(Te);const He=70,mt=new Float32Array(He*3);for(let te=0;te<He;te++)mt[te*3]=(Math.random()-.5)*4.8,mt[te*3+1]=.4+Math.random()*2.8,mt[te*3+2]=-5.8+Math.random()*8.5;const ct=new Wt;ct.setAttribute("position",new On(mt,3));const vt=new Sc({color:16639626,size:.045,transparent:!0,opacity:0,depthWrite:!1});u.geometries.push(ct),u.materials.push(vt);const st=new Rf(ct,vt);st.name="DustParticles",p.add(st);const St=new Jt;St.name="LaplaceGroup",St.position.set(.95,0,-5.2);const I=new Gf,be={surprised:I.load(ts("surprised")),neutral:I.load(ts("neutral")),happy:I.load(ts("happy"))};Object.values(be).forEach(te=>{te.colorSpace=Gt,u.textures.push(te)});const tt=new bn(2.55,2.55),Ge=new xi({map:be.surprised,color:new Ze(328965),transparent:!0,opacity:0,alphaTest:.05,depthWrite:!0,side:cn});u.geometries.push(tt),u.materials.push(Ge);const U=new ut(tt,Ge);U.name="LaplaceBillboard",U.position.set(0,1.28,0);const ot=new ja(.85,24),Qe=new xi({color:0,transparent:!0,opacity:0,depthWrite:!1});u.geometries.push(ot),u.materials.push(Qe);const ke=new ut(ot,Qe);ke.name="ContactShadow",ke.rotation.x=-Math.PI/2,ke.position.set(0,.02,0),St.add(U,ke),p.add(St);const de=()=>{if(!c)return;const te=Math.max(320,c.clientWidth||640),j=Math.max(200,c.clientHeight||256);_.aspect=te/j,_.updateProjectionMatrix(),d.setSize(te,j)};window.addEventListener("resize",de);let De=0;const Ne=new $f,we=new X,A=new X,v=new X;let G=.04,ne=.9,Q="surprised";const le=()=>{De=requestAnimationFrame(le);const te=Ne.getElapsedTime(),j=n.current;we.set(...j.cameraPos),A.set(...j.cameraLookAt),_.position.lerp(we,.05),g.lerp(A,.06),_.lookAt(g),Te.visible=j.partyVisible,Te.position.z=jt.lerp(Te.position.z,j.partyPosZ,.055),j.partyWalking?(re.position.y=Math.abs(Math.sin(te*5.2))*.065,Le.position.y=Math.abs(Math.sin(te*5.2+1.1))*.06,Je.position.y=Math.abs(Math.sin(te*5.2+2.2))*.055):(re.position.y=jt.lerp(re.position.y,0,.12),Le.position.y=jt.lerp(Le.position.y,0,.12),Je.position.y=jt.lerp(Je.position.y,0,.12));const Y=1+Math.sin(te*14)*.05+Math.cos(te*23)*.03;Xe.intensity=jt.lerp(Xe.intensity,j.lanternIntensity*Y,.08),qe.intensity=j.partyVisible?3.2*Y:.2,v.set(...j.lanternTarget),j.lanternSweep&&(v.x+=Math.sin(te*1.45)*1.85,v.y+=Math.cos(te*1.1)*.25),Ae.position.lerp(v,.07),ue.rotation.y=jt.lerp(ue.rotation.y,j.doorAngleY,.06),ce.forEach(Se=>{Se.opacity=jt.lerp(Se.opacity,j.chalkOpacity,.06)}),vt.opacity=jt.lerp(vt.opacity,j.dustOpacity,.05),st.position.y=Math.sin(te*.6)*.12;const ae=j.laplaceMood==="happy"?"happy":j.laplaceMood==="neutral"?"neutral":"surprised";ae!==Q&&(Q=ae,Ge.map=be[ae],Ge.needsUpdate=!0),St.visible=j.laplaceVisible||Ge.opacity>.01,G=jt.lerp(G,j.laplaceBrightness,.07),Ge.color.setRGB(G,G,G),Ge.opacity=jt.lerp(Ge.opacity,j.laplaceOpacity,.08),ne=jt.lerp(ne,j.laplaceScale,.07),U.scale.set(ne,ne,1),Qe.opacity=jt.lerp(Qe.opacity,j.shadowOpacity,.08),d.render(p,_)};return le(),()=>{cancelAnimationFrame(De),window.removeEventListener("resize",de),u.geometries.forEach(te=>te.dispose()),u.materials.forEach(te=>te.dispose()),u.textures.forEach(te=>te.dispose()),d.dispose(),d.domElement.parentNode===c&&c.removeChild(d.domElement)}},[]);const o=sr(i),l=ts(e);return a.jsx("div",{ref:t,"data-testid":"laplace-three-stage","data-webgl-ready":s?"true":"false",className:"absolute inset-0 w-full h-full bg-stone-950",children:!s&&a.jsxs("div",{className:"absolute inset-0 flex items-end justify-between px-8 pb-2",children:[a.jsx("div",{"data-testid":"laplace-party-scouts",style:{opacity:o.partyVisible?1:0},className:"text-xs font-mono text-stone-400",children:"Esquadrão (Lampião a Óleo)"}),o.laplaceVisible&&a.jsx("img",{src:l,alt:"Laplace no corredor do Limiar","data-testid":"laplace-cutscene-portrait",className:`h-52 w-auto object-contain select-none ${o.laplaceBrightness>.5?"brightness-100 opacity-100":"brightness-0 opacity-70"}`})]})})},$g=20,kc=({isOpen:i,onComplete:e,isSoundOn:t=!0,voicePlayer:n,instantText:s=!1})=>{const[r,o]=Ie.useState(0),[l,c]=Ie.useState(""),[d,h]=Ie.useState(!1),[m,u]=Ie.useState(t),p=Ie.useRef(n??null);p.current||(p.current=Cl()),Ie.useEffect(()=>{n&&(p.current=n)},[n]),Ie.useEffect(()=>{u(t)},[t]),Ie.useEffect(()=>{i||(o(0),p.current?.stop())},[i]),Ie.useEffect(()=>{m||p.current?.stop()},[m]),Ie.useEffect(()=>()=>{p.current?.stop()},[]);const _=Di[r]??Di[0],S=r>=Di.length-1;if(Ie.useEffect(()=>{if(!i)return;if(_.playVoice&&m&&p.current?.playCue(_.mood),s){c(_.text),h(!1);return}c(""),h(!0);let L=0;const M=setInterval(()=>{L+=1,c(_.text.slice(0,L)),L>=_.text.length&&(clearInterval(M),h(!1))},$g);return()=>clearInterval(M)},[i,_,m,s]),!i)return null;const g=()=>{if(d){c(_.text),h(!1);return}if(S){p.current?.stop(),e();return}o(L=>Math.min(Di.length-1,L+1))},x=()=>{p.current?.stop(),e()},w=()=>{u(L=>!L)};return a.jsxs("div",{role:"dialog","aria-modal":"true","aria-label":"Encontro com Laplace no Limiar","data-testid":"laplace-discovery-cutscene","data-phase":_.phase,className:"fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4 tabular-nums",children:[a.jsx("style",{children:`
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
            `}),a.jsxs("div",{className:"w-full max-w-2xl bg-stone-900 border-2 border-stone-700 rounded overflow-hidden flex flex-col",children:[a.jsxs("div",{className:"px-4 py-2.5 bg-stone-950 border-b border-stone-700 flex items-center justify-between text-xs gap-2",children:[a.jsxs("span",{className:"font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider",children:[a.jsx(Mn,{size:13,"aria-hidden":!0}),"Ecos nas Galerias · Andar 20 do Limiar"]}),a.jsxs("div",{className:"flex items-center gap-2.5",children:[a.jsxs("button",{type:"button","data-testid":"laplace-cutscene-sound-toggle",onClick:w,"aria-label":m?"Silenciar voz de Laplace":"Ativar voz de Laplace","aria-pressed":m,className:"px-2 py-1 rounded bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 flex items-center gap-1 transition-colors",children:[m?a.jsx(Vl,{size:12,"aria-hidden":!0}):a.jsx(Cu,{size:12,"aria-hidden":!0}),a.jsx("span",{children:m?"Som":"Mudo"})]}),a.jsxs("span",{className:"text-stone-400 font-mono",children:[r+1,"/",Di.length]})]})]}),a.jsxs("div",{className:"relative h-64 sm:h-72 bg-stone-950 overflow-hidden border-b border-stone-700",children:[a.jsx(qg,{phase:_.phase,mood:_.mood}),_.phase==="echoes"&&a.jsxs("div",{className:"absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none",children:[a.jsxs("div",{className:"relative flex items-center justify-center w-20 h-20",children:[a.jsx("span",{className:"absolute inset-0 rounded-full border border-amber-500/60 laplace-echo-ring"}),a.jsx("span",{className:"absolute inset-0 rounded-full border border-amber-400/50 laplace-echo-ring",style:{animationDelay:"0.9s"}}),a.jsx("div",{className:"w-12 h-12 rounded-full bg-stone-950 border-2 border-amber-600/80 flex items-center justify-center",children:a.jsxs("svg",{viewBox:"0 0 32 32",className:"w-7 h-7","aria-hidden":"true",children:[a.jsx("circle",{cx:"16",cy:"16",r:"13",fill:"none",stroke:"#57534e",strokeWidth:"1.5"}),a.jsxs("g",{className:"laplace-compass-needle",children:[a.jsx("polygon",{points:"16,4 19,16 13,16",fill:"#f59e0b"}),a.jsx("polygon",{points:"16,28 19,16 13,16",fill:"#78716c"})]}),a.jsx("circle",{cx:"16",cy:"16",r:"2",fill:"#e7e5e4"})]})})]}),a.jsx("span",{className:"text-[10px] font-mono tracking-widest text-amber-400 uppercase bg-stone-950/90 border border-stone-700 px-2 py-0.5 rounded",children:"ECOS NOS ARCOS · BÚSSOLA INSTÁVEL..."})]})]}),a.jsxs("div",{className:"p-4 bg-stone-900 space-y-3",children:[a.jsx("div",{className:"flex items-center justify-between gap-2",children:a.jsx("span",{className:"text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-950 border border-stone-700 text-amber-400",children:_.speaker})}),a.jsx("p",{"data-testid":"laplace-cutscene-text",className:"min-h-[3.5rem] text-sm text-stone-100 bg-stone-950 border border-stone-700 rounded p-3 leading-relaxed",children:l}),a.jsxs("div",{className:"flex items-center justify-between gap-2",children:[a.jsxs("button",{type:"button","data-testid":"laplace-cutscene-skip",onClick:x,className:"px-3 py-1.5 rounded bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 font-bold text-xs flex items-center gap-1.5 transition-colors",children:[a.jsx(Lu,{size:13,"aria-hidden":!0}),a.jsx("span",{children:"Pular"})]}),a.jsxs("button",{type:"button","data-testid":"laplace-cutscene-next",onClick:g,className:"px-4 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition-colors",children:[a.jsx("span",{children:d?"Completar":S?"Concluir":"Avançar"}),a.jsx(Ul,{size:13,"aria-hidden":!0})]})]})]})]})]})},Yg={rations:a.jsx(Uu,{size:15,className:"text-emerald-400","aria-hidden":!0}),stabilize:a.jsx(Iu,{size:15,className:"text-amber-400","aria-hidden":!0}),chart_route:a.jsx(Fl,{size:15,className:"text-sky-400","aria-hidden":!0})},Kg=({floor:i,dimensionalInstability:e,explorers:t,unlockedTechs:n=[],laplaceState:s,onRequestAid:r,now:o,isSoundOn:l=!0,voicePlayer:c,onReplayDiscovery:d,theme:h})=>{const[m,u]=Ie.useState(0),[p,_]=Ie.useState(null),[S,g]=Ie.useState(null),[x,w]=Ie.useState(!1),[L,M]=Ie.useState(()=>h??xd()),R=Ie.useRef(c??null);R.current||(R.current=Cl());const y=o??Date.now();Ie.useEffect(()=>{h!==void 0&&M(h)},[h]),Ie.useEffect(()=>{if(typeof window>"u")return;const z=Z=>{const ce=Z.detail;Dd(ce)&&M(ce)};return window.addEventListener(ho,z),()=>window.removeEventListener(ho,z)},[]),Ie.useEffect(()=>{c&&(R.current=c)},[c]),Ie.useEffect(()=>{l||R.current?.stop()},[l]),Ie.useEffect(()=>()=>{R.current?.stop()},[]);const f=z=>{l&&R.current?.playCue(z)};if(!Ll(i))return a.jsxs("div",{"data-testid":"laplace-locked",className:"bg-stone-900 border border-stone-700 rounded p-6 flex flex-col items-center text-center gap-3",children:[a.jsx("div",{className:"w-12 h-12 rounded-full bg-stone-950 border border-stone-700 flex items-center justify-center text-stone-400",children:a.jsx(tn,{size:20,"aria-hidden":!0})}),a.jsxs("div",{className:"space-y-1 max-w-md",children:[a.jsxs("h3",{className:"text-sm font-bold text-stone-200 flex items-center justify-center gap-1.5",children:[a.jsx(Mn,{size:14,className:"text-amber-400","aria-hidden":!0})," Ecos nos Arcos · ",Hi,"º Andar"]}),a.jsxs("p",{className:"text-xs text-stone-400 leading-relaxed",children:["Nossos guias ouviram ecos antigos e marcas de giz vindo do ",a.jsxs("strong",{className:"text-stone-200",children:["Andar ",Hi]}),". Parece ser um sobrevivente veterano preso nas galerias há muito tempo. Alcance o 20º andar para encontrá-lo."]})]}),a.jsxs("span",{className:"text-[11px] font-mono tabular-nums px-2.5 py-1 rounded bg-stone-950 border border-stone-700 text-stone-300",children:["Progresso: Andar ",Math.max(1,Math.floor(i))," / ",Hi]})]});const E=Pl(i),O=Sd(i),T=gd(i),P=_d(L,i),B=vd(i,n),N=p?B.unlocked.find(z=>z.id===p)??null:null,D=bd({dimensionalInstability:e,explorers:t,activeEntry:N,recentAidId:S}),k=ju({stage:E,mood:D,themeSelection:L,activeThemeId:P.id}),$=N?N.lines[Math.abs(m)%N.lines.length]:Md({floor:i,dimensionalInstability:e,explorers:t,lineIndex:m}),W=z=>{_(null),g(z),f(z==="chart_route"?"surprised":"happy"),r(z)},ee=D==="serious"?"text-red-300 border-red-700":D==="happy"?"text-emerald-300 border-emerald-700":D==="surprised"?"text-sky-300 border-sky-700":"text-stone-300 border-stone-700";return a.jsxs("div",{"data-testid":"laplace-panel","data-laplace-stage":E,"data-laplace-mood":D,"data-laplace-theme":P.id,className:"space-y-4",children:[a.jsxs("div",{className:`${P.panelClass} p-4 flex flex-col sm:flex-row gap-4 items-start`,children:[a.jsx("div",{className:`w-24 h-24 sm:w-28 sm:h-28 overflow-hidden flex-shrink-0 ${P.portraitFrameClass}`,children:a.jsx("img",{src:k,alt:O.title,className:"w-full h-full object-cover object-top select-none"})}),a.jsxs("div",{className:"flex-1 min-w-0 space-y-2",children:[a.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[a.jsxs("h3",{className:"text-base font-bold text-stone-100 flex items-center gap-1.5",children:[a.jsx(Mn,{size:15,className:P.accentTextClass,"aria-hidden":!0})," ",O.title]}),a.jsx("span",{className:`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 ${P.badgeClass}`,children:O.badge}),a.jsxs("span",{"data-testid":"laplace-mood-badge",className:`text-[10px] font-bold px-2 py-0.5 border bg-stone-950 ${ee}`,children:["Humor: ",fo[D]]}),a.jsxs("span",{className:`text-[10px] font-mono tabular-nums px-2 py-0.5 text-stone-300 ${P.insetClass}`,children:["Ajudas prestadas: ",s.helpCount]}),a.jsxs("select",{"data-testid":"laplace-theme-select","aria-label":"Estilo visual de Laplace",value:L,onChange:z=>{const Z=z.target.value;M(Z),yd(Z)},className:`text-[10px] font-bold px-2 py-0.5 text-stone-200 ${P.insetClass} focus:outline-none`,children:[a.jsxs("option",{value:"auto",children:["Auto (",po[T].label,")"]}),Ed.map(z=>a.jsx("option",{value:z,children:po[z].label},z))]})]}),N&&a.jsxs("div",{className:`flex items-center justify-between gap-2 text-[11px] font-semibold ${P.accentTextClass}`,children:[a.jsxs("span",{children:["Cap. ",N.chapterNumber,": ",N.title]}),a.jsx("button",{type:"button",onClick:()=>{_(null),u(0)},className:"text-[10px] text-stone-400 hover:text-stone-200 underline",children:"Voltar ao diálogo livre"})]}),a.jsxs("p",{"data-testid":"laplace-dialogue-text",className:`text-xs sm:text-sm text-stone-200 ${P.insetClass} p-3 leading-relaxed italic`,children:['"',$,'"']}),a.jsxs("div",{className:"flex items-center justify-between gap-2 flex-wrap",children:[a.jsx("span",{className:"text-[11px] text-stone-400",children:O.subtitle}),a.jsxs("div",{className:"flex items-center gap-1.5 flex-wrap",children:[a.jsxs("button",{type:"button","data-testid":"laplace-replay-discovery",onClick:()=>{d?d():w(!0)},title:"Rever cena de encontro com Laplace",className:`px-2 py-1 text-[11px] font-bold flex items-center gap-1 transition-colors ${P.secondaryButtonClass}`,children:[a.jsx(Pu,{size:12,"aria-hidden":!0}),a.jsx("span",{children:"Rever encontro"})]}),a.jsxs("button",{type:"button","data-testid":"laplace-play-voice",onClick:()=>f(D),disabled:!l,title:l?"Ouvir voz de Laplace":"Som desligado",className:`px-2 py-1 text-[11px] font-bold disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors ${P.secondaryButtonClass}`,children:[a.jsx(Vl,{size:12,"aria-hidden":!0}),a.jsx("span",{children:"Voz"})]}),a.jsxs("button",{type:"button","data-testid":"laplace-next-line",onClick:()=>{u(z=>z+1),f(D)},className:`px-2.5 py-1 text-[11px] font-bold flex items-center gap-1.5 transition-colors ${P.secondaryButtonClass}`,children:[a.jsx(Ol,{size:12,"aria-hidden":!0}),a.jsx("span",{children:N?"Próxima fala":"Ouvir relato"})]})]})]})]})]}),O.passiveSummary.length>0&&a.jsxs("div",{"data-testid":"laplace-leadership-bonuses",className:`${P.panelClass} px-3 py-2.5 flex flex-wrap items-center gap-2 text-[11px]`,children:[a.jsx("span",{className:"font-bold text-stone-200 uppercase tracking-wider text-[10px]",children:"Bônus de Liderança & Ciência:"}),O.passiveSummary.map(z=>a.jsx("span",{className:`px-2 py-0.5 ${P.insetClass} text-emerald-300 font-semibold tabular-nums`,children:z},z))]}),E!=="director"&&a.jsx("div",{className:`${P.insetClass} px-3 py-2 text-[11px] text-stone-400`,children:E==="survivor"?`Próximo marco: no ${Td}º andar, Laplace começa a aplicar sua ciência e liderança na M.E.G.`:`Próximo marco: no ${Ad}º andar, Laplace assume oficialmente a liderança da M.E.G.`}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:wd.map(z=>{const Z=Nd[z],ce=Rd(s,z,y),ge=ce>0;return a.jsxs("div",{"data-testid":`laplace-aid-${z}`,className:`${P.cardClass} p-3 flex flex-col justify-between gap-3`,children:[a.jsxs("div",{className:"space-y-1.5",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[Yg[z],a.jsx("h4",{className:"text-xs font-bold text-stone-100",children:Z.title})]}),a.jsx("p",{className:`text-[11px] font-bold tabular-nums ${P.accentTextClass}`,children:Z.effectLabel}),a.jsx("p",{className:"text-[11px] text-stone-400 leading-snug",children:Z.description})]}),a.jsx("button",{type:"button","data-testid":`laplace-aid-btn-${z}`,disabled:ge,onClick:()=>W(z),className:`w-full py-2 px-3 text-xs font-bold transition-colors tabular-nums ${ge?`${P.insetClass} text-stone-500 cursor-not-allowed`:P.primaryButtonClass}`,children:ge?`Aguardando (${Cd(ce)})`:"Pedir Ajuda"})]},z)})}),a.jsxs("div",{"data-testid":"laplace-tech-story",className:`${P.panelClass} p-3.5 space-y-3`,children:[a.jsxs("div",{className:`flex flex-wrap items-center justify-between gap-2 border-b ${P.dividerClass} pb-2`,children:[a.jsxs("h4",{className:"text-xs font-bold text-stone-100 flex items-center gap-1.5",children:[a.jsx(Du,{size:14,className:P.accentTextClass,"aria-hidden":!0}),"Diário Científico de Laplace (Árvore de Tecnologia M.E.G.)"]}),a.jsxs("span",{className:"text-[11px] font-mono tabular-nums text-stone-300",children:[B.unlocked.length," / ",B.total," capítulos"]})]}),a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2",children:Ld.map(z=>{const Z=Pd(z,i,n),ce=N?.id===z.id;return a.jsxs("button",{type:"button","data-testid":`laplace-story-${z.id}`,disabled:!Z,onClick:()=>{_(z.id),u(0),f(z.mood)},className:`text-left p-2.5 transition-colors flex flex-col gap-1 ${ce?P.cardSelectedClass:Z?`${P.insetClass} text-stone-200 hover:border-stone-500`:`${P.insetClass} opacity-60 text-stone-500 cursor-not-allowed`}`,children:[a.jsxs("div",{className:"flex items-center justify-between gap-1 text-[10px] font-bold",children:[a.jsxs("span",{children:["Cap. ",z.chapterNumber]}),Z?a.jsx("span",{className:P.accentTextClass,children:fo[z.mood]}):a.jsx(tn,{size:11,"aria-hidden":!0})]}),a.jsx("div",{className:"text-[11px] font-semibold leading-tight",children:z.title}),!Z&&a.jsxs("div",{className:"text-[10px] text-stone-500 leading-tight",children:["Req.: ",z.requiredTechLabel]})]},z.id)})})]}),!d&&x&&a.jsx(kc,{isOpen:x,isSoundOn:l,voicePlayer:c,onComplete:()=>w(!1)})]})},Zg={exploradores:{title:"Esquadrão",summary:"Aloque guardas, pesquisadores e exploradores nos setores. Cada um trabalha sozinho."},entidades:{title:"Bestiário",summary:"A equipe contém as criaturas que aparecem. Cada uma dá um bônus e libera o estudo de tecnologias."},sitio19:{title:"Sítio-19",summary:"Mantenha anomalias presas com a energia da Indústria e transforme itens no SCP-914."},laplace:{title:"Laplace",summary:"Peça ajuda ao Laplace para a expedição e acompanhe o papel dele na M.E.G."},conquista:{title:"Fortificações",summary:"Reforce o Posto Avançado para reduzir danos e conter invasões dimensionais."},noclip:{title:"Salas Secretas",summary:"Expedições especiais de alto impacto: cura total (Poolrooms) ou loot raro."},instabilidade:{title:"Fendas & Vila",summary:"Monitore a instabilidade da membrana e neutralize ameaças ligadas à Vila."},techTree:{title:"Tech Tree",summary:"Cada tecnologia nasce do estudo de uma criatura que a equipe já conteve."},marcos:{title:"Marcos",summary:"Resgate recompensas permanentes ao atingir andares específicos (1 a 100)."},contrabando:{title:"Contrabando",summary:"Despache comboios de risco em troca de ouro e Marcas do Caos."},deepDive:{title:"Deep-Dive",summary:"Desça cinco salas com seus heróis em troca de sucata, peças e relíquias."}},Jg=[{key:"flashlight",effect:"+Coleta e dano"},{key:"suit",effect:"+Defesa"},{key:"tracker",effect:"-Sanidade"}],Qg=i=>!Number.isFinite(i)||i<0||i>=3?null:(Math.floor(i)+1)*15,e_=[{step:"1",title:"Alocar",text:"Guardas avançam os andares e escoltam. Pesquisadores coletam e estudam. Exploradores reconhecem o setor."},{step:"2",title:"Sobreviver",text:"A equipe descansa e volta ao setor sozinha. Pesquisador sem guarda pode se perder; um explorador vai buscá-lo."},{step:"3",title:"Equipar e Evoluir",text:"Melhore a luz, a roupa e o guia de cada agente com sucata. Cada era libera equipamento melhor."},{step:"4",title:"Pesquisar e Capturar",text:"Gaste Peças de Anomalia na Tech Tree e no Bestiário para liberar bônus permanentes no jogo."}],t_=({activeTab:i,currentFloor:e=1,defaultExpanded:t})=>{const[n,s]=Ie.useState(t!==void 0?t:e<=2),r=Zg[i]??{title:"Terminal M.E.G.",summary:"Gerencie agentes, recursos e pesquisas do Limiar."};return a.jsxs("section",{"data-testid":"backrooms-quick-guide",className:"mx-3 md:mx-4 mt-3 bg-stone-900 border border-stone-700 rounded text-stone-200",children:[a.jsxs("div",{className:"flex items-center justify-between gap-2 px-3 py-2",children:[a.jsxs("div",{className:"flex items-center gap-2 min-w-0 text-[11px]",children:[a.jsx(Fu,{size:14,className:"text-amber-500 flex-shrink-0","aria-hidden":!0}),a.jsxs("span",{className:"font-bold text-stone-100 whitespace-nowrap",children:[r.title,":"]}),a.jsx("span",{className:"text-stone-300 truncate",children:r.summary})]}),a.jsxs("button",{type:"button","data-testid":"toggle-backrooms-guide",onClick:()=>s(o=>!o),"aria-expanded":n,className:"flex-shrink-0 px-2 py-1 rounded border border-stone-700 bg-stone-950 hover:bg-stone-800 text-[10px] font-semibold text-stone-200 flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",children:[a.jsx("span",{children:n?"Ocultar guia":"Como funciona?"}),n?a.jsx(Ou,{size:12}):a.jsx(Bu,{size:12})]})]}),n&&a.jsx("div",{"data-testid":"backrooms-quick-guide-steps",className:"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-800 border-t border-stone-800 text-[10px]",children:e_.map(o=>a.jsxs("div",{className:"p-2.5 flex flex-col gap-1",children:[a.jsxs("div",{className:"flex items-center gap-1.5 font-bold text-stone-100",children:[a.jsx("span",{className:"inline-flex items-center justify-center w-4 h-4 rounded bg-amber-600 text-stone-950 text-[10px] tabular-nums",children:o.step}),a.jsx("span",{children:o.title})]}),a.jsx("p",{className:"text-stone-400 leading-snug",children:o.text})]},o.step))})]})},o_=({isOpen:i,onClose:e,explorers:t,heroes:n=[],outpost:s,resources:r,logs:o,unlockedTechs:l=[],study:c=0,floor:d,floorProgress:h,bossHp:m,containedEntities:u=[],sectorModules:p={},activeNoclipEvent:_=null,dimensionalInstability:S=0,laplaceState:g,encounterChoices:x,heroPower:w=50,guildStatus:L=Gd,onNavigate:M,actions:R,currentTutorialIndex:y,liminalMarket:f,megFrontier:E,isSoundOn:O=!0,initialSection:T,scpSite:P,scpOpen:B=!1})=>{const[N,D]=Ie.useState(()=>T==="sitio19"&&!(B&&P)?"entidades":T??(B&&P?.scpFoundation?.activeBreach?"sitio19":"exploradores")),k=g??Bd(),$=Ll(d),W=Pl(d),[ee,z]=Ie.useState(!1);Ie.useEffect(()=>{i&&Id(d)&&z(!0)},[i,d]);const[Z,ce]=Ie.useState({}),[ge,Be]=Ie.useState(null),[J,ue]=Ie.useState(!0),[Me,Te]=Ie.useState(null);if(Ie.useEffect(()=>{if(!i)return;const I=be=>{(be.key==="Escape"||be.key==="Esc")&&e()};return window.addEventListener("keydown",I),()=>window.removeEventListener("keydown",I)},[i,e]),!i)return null;const re=t.filter(I=>!I.benched).sort((I,be)=>+!!be.heroId-+!!I.heroId),Le=Ud(d),Je=Rl(d),Ae=Od(d),Xe=Fd({floor:d,floorProgress:h,bossHp:m,explorers:re,resources:r,unlockedTechs:l,containedEntities:u,dimensionalInstability:S,guild:L,study:c,encounterTitle:x&&wl(d,x)?.title}),qe=Xe.target,He=()=>{qe==="guild"||qe==="guild_war"?M?.(qe):qe&&D(qe)},mt=mo("fortifications",d)||Object.keys(p).length>0,ct=mo("noclip",d)||_!==null,vt=I=>`andar ${I}`,st={exploradores:{label:`Agentes (${re.length})`},deepDive:{label:"Deep-Dive",hidden:!E},laplace:{label:W==="director"?"Diretor Laplace":"Laplace",locked:$?void 0:vt(Hi)},entidades:{label:`Bestiário (${u.length}/${Ls.length})`},sitio19:{label:"Sítio-19 e SCP-914",hidden:!P,locked:B?void 0:"instale uma máquina na Indústria",alert:!!(B&&P?.scpFoundation?.activeBreach)},techTree:{label:"Tech Tree"},marcos:{label:"Marcos"},instabilidade:{label:`Fendas (${S.toFixed(0)}%)`,alert:S>=80},noclip:{label:"Salas Secretas",locked:ct?void 0:vt(xo("noclip")),alert:_!==null},conquista:{label:"Fortificações",locked:mt?void 0:vt(xo("fortifications"))},contrabando:{label:"Contrabando",hidden:!f}},St=[...Ls].sort((I,be)=>I.minFloor-be.minFloor);return a.jsxs("div",{onClick:I=>{I.target===I.currentTarget&&e()},"data-place":"meg",className:"fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4 overflow-y-auto tabular-nums",children:[a.jsxs("div",{className:"bg-stone-950 border-2 sm:border-2 border-stone-700 rounded relative text-stone-300 flex flex-col tabular-nums w-full max-w-6xl h-[92vh] max-h-[92vh] my-auto overflow-hidden",children:[Ae&&J&&a.jsx("div",{className:"absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.22)_50%),linear-gradient(90deg,rgba(255,0,0,0.04),rgba(0,255,0,0.02),rgba(0,0,255,0.04))] bg-[size:100%_4px,6px_100%] opacity-40 z-50"}),a.jsxs("div",{className:"bg-stone-900 px-3 sm:px-4 py-2 sm:py-2.5 border-b-2 sm:border-b-4 border-amber-600 flex flex-wrap justify-between items-center gap-2 shrink-0 z-30",children:[a.jsxs("div",{className:"flex items-center gap-2.5",children:[a.jsx("div",{className:"w-7 h-7 sm:w-8 sm:h-8 rounded bg-stone-900 border border-amber-600 flex items-center justify-center text-sm sm:text-base",children:a.jsx(Mn,{size:16,"aria-hidden":!0})}),a.jsxs("div",{children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("h2",{className:"text-xs sm:text-sm font-bold text-stone-200",children:Je.headquarters}),a.jsx("span",{className:"text-[10px] bg-red-950 text-red-400 border border-red-800 px-1.5 py-0.2 rounded font-bold",children:"Classificado"}),W==="director"&&a.jsxs("button",{type:"button",onClick:()=>D("laplace"),className:"flex items-center gap-1.5 bg-stone-950 hover:bg-stone-800 border border-purple-600 rounded px-1.5 py-0.5 text-[10px] font-bold text-purple-300 transition-colors",title:"Diretor Laplace lidera as operações da M.E.G.",children:[a.jsx("img",{src:Vu,alt:"Diretor Laplace",className:"w-4 h-4 rounded-sm object-cover object-top"}),a.jsx("span",{className:"hidden md:inline",children:"Diretor M.E.G.: Laplace"})]})]}),a.jsx("span",{className:"text-[10px] text-stone-300 font-bold hidden sm:inline",children:"Major Explorer Group • Bestiário • Conquista • Fendas Dimensionais"})]})]}),a.jsxs("div",{className:"flex items-center gap-2 sm:gap-3 flex-wrap",children:[a.jsxs("div",{className:"flex gap-1.5 text-xs font-bold flex-wrap",children:[a.jsxs("span",{className:"bg-stone-950 px-2 py-0.5 rounded border border-amber-600 text-stone-200 flex items-center gap-1 text-[11px]",title:"Sucata Metálica — usada para recrutar agentes, melhorar equipamentos e evoluir instalações",children:[a.jsx(_i,{size:12,"aria-hidden":!0})," ",a.jsx("span",{className:"text-stone-400 font-normal hidden sm:inline",children:"Sucata"})," ",a.jsx("span",{className:"text-stone-100 font-bold tabular-nums",children:r.scrap})]}),a.jsxs("span",{className:"bg-stone-950 px-2 py-0.5 rounded border border-emerald-600 text-emerald-400 flex items-center gap-1 text-[11px]",title:"Água de Amêndoa — recupera HP e Sanidade dos agentes",children:[a.jsx(zr,{size:12,"aria-hidden":!0})," ",a.jsx("span",{className:"text-stone-400 font-normal hidden sm:inline",children:"Água"})," ",a.jsx("span",{className:"text-stone-100 font-bold tabular-nums",children:r.almondWater})]}),a.jsxs("span",{className:"bg-stone-950 px-2 py-0.5 rounded border border-stone-700 text-stone-200 flex items-center gap-1 text-[11px]",title:"Peças de Anomalia — usadas na Tech Tree e captura de entidades",children:[a.jsx(Gr,{size:12,"aria-hidden":!0})," ",a.jsx("span",{className:"text-stone-400 font-normal hidden sm:inline",children:"Peças"})," ",a.jsx("span",{className:"text-stone-100 font-bold tabular-nums",children:r.anomalyParts})]}),a.jsxs("span",{className:"bg-stone-950 px-2 py-0.5 rounded border border-stone-700 text-stone-200 flex items-center gap-1 text-[11px]",title:"Fluido Liminar — recurso exótico de salas secretas",children:[a.jsx(Hl,{size:12,"aria-hidden":!0})," ",a.jsx("span",{className:"text-stone-400 font-normal hidden sm:inline",children:"Fluido"})," ",a.jsx("span",{className:"text-stone-100 font-bold tabular-nums",children:r.liminalFluid||0})]}),a.jsxs("span",{className:"bg-stone-950 px-2 py-0.5 rounded border border-stone-700 text-stone-200 flex items-center gap-1 text-[11px]",title:"Liga do Vazio — recurso cósmico avançado",children:[a.jsx(zl,{size:12,"aria-hidden":!0})," ",a.jsx("span",{className:"text-stone-400 font-normal hidden sm:inline",children:"Liga"})," ",a.jsx("span",{className:"text-stone-100 font-bold tabular-nums",children:r.voidAlloy||0})]}),a.jsxs("span",{className:`px-2 py-0.5 rounded border flex items-center gap-1 text-[11px] tabular-nums ${S>=80?"bg-red-950 border-red-600 text-red-400":S>=40?"bg-stone-900 border-yellow-600 text-yellow-400":"bg-stone-900 border-emerald-600 text-emerald-400"}`,title:"Instabilidade da Membrana Dimensional (0% = Perfeita, 100% = Invasão Iminente)",children:["Instabilidade: ",a.jsxs("strong",{className:"text-stone-100 font-bold",children:[S.toFixed(0),"%"]})]})]}),Ae&&a.jsxs("button",{onClick:()=>ue(I=>!I),className:`p-1 sm:px-2 sm:py-1 rounded border text-[10px] flex items-center gap-1 transition-colors ${J?"bg-stone-900 text-stone-200 border-amber-600":"bg-stone-950 text-stone-400 border-stone-700"}`,title:"Alternar efeito de monitor CRT",children:[a.jsx(zu,{size:13}),a.jsx("span",{className:"hidden md:inline",children:"CRT"})]}),a.jsxs("button",{onClick:e,className:"bg-stone-900 hover:bg-stone-800 text-stone-100 px-3 sm:px-4 py-1 sm:py-1.5 rounded border border-stone-700 hover:border-stone-500 cursor-pointer flex items-center gap-1.5 text-xs font-bold transition-colors shrink-0",title:"Fechar (ESC)",children:[a.jsx(vo,{size:16,className:"stroke-[3] text-stone-100"}),a.jsx("span",{children:"FECHAR"}),a.jsx("span",{className:"text-[10px] bg-red-950 px-1 py-0.2 rounded text-red-200 border border-red-800 tabular-nums",children:"ESC"})]})]})]}),a.jsxs("div",{className:"bg-stone-950 px-3 md:px-4 py-1.5 border-b border-stone-700 flex flex-wrap justify-between items-center gap-2 text-[10px] md:text-xs font-bold shrink-0 z-20 overflow-x-auto",children:[a.jsx(Xu,{section:N,status:st,onSelect:D}),a.jsxs("div",{className:"flex items-center gap-2 text-[10px] md:text-xs",children:[a.jsx("span",{className:"text-stone-200 font-bold",children:"Andar:"}),a.jsxs("span",{className:"bg-stone-900 px-2 py-0.5 rounded border border-stone-700 text-stone-200 font-bold text-[11px]",children:[d,"/100"]}),a.jsxs("div",{className:"w-24 sm:w-32 bg-stone-950 h-3 border border-stone-700 rounded overflow-hidden relative p-0.5",children:[a.jsx("div",{className:"bg-amber-600 h-full rounded transition-all duration-300",style:{width:`${Math.min(100,h)}%`}}),a.jsxs("span",{className:"absolute inset-0 flex items-center justify-center text-[10px] text-stone-100 font-bold",children:[h.toFixed(1),"%"]})]})]})]}),a.jsx(qu,{section:N,status:st,onSelect:D}),a.jsxs("div",{className:"flex-1 min-h-0 overflow-y-auto custom-scroll bg-stone-950 flex flex-col z-10",children:[_&&a.jsxs("div",{className:"bg-stone-900 border-b-2 border-amber-600 p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs tabular-nums text-stone-200 z-20",children:[a.jsx("div",{className:"flex items-center gap-2",children:a.jsxs("div",{children:[a.jsx("div",{className:"font-bold text-stone-200 flex items-center gap-1.5",children:"EVENTO DE NOCLIP EM ANDAMENTO!"}),a.jsxs("div",{className:"text-[11px] text-stone-200",children:["Uma falha na matriz revelou acesso imediato a:",a.jsx("strong",{className:"text-stone-100 ml-1",children:go.find(I=>I.id===_.secretLevelId)?.name||"Sala Secreta"})]})]})}),a.jsxs("div",{className:"flex gap-2 shrink-0",children:[a.jsx("button",{onClick:()=>R.resolveNoclip&&R.resolveNoclip("enter"),className:"bg-amber-600 hover:bg-amber-500 text-stone-950 px-3 py-1.5 rounded font-bold text-xs cursor-pointer transition-colors",children:"Entrar na Sala Secreta"}),a.jsx("button",{onClick:()=>R.resolveNoclip&&R.resolveNoclip("ignore"),className:"bg-stone-800 hover:bg-stone-700 text-stone-300 px-3 py-1.5 rounded font-bold text-xs cursor-pointer",children:"Ignorar e Selar"})]})]}),$&&k.helpCount===0&&N==="exploradores"&&a.jsxs("div",{className:"bg-stone-900 border-b border-amber-600/80 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs",children:[a.jsxs("span",{className:"text-amber-300 font-semibold flex items-center gap-1.5",children:[a.jsx(Mn,{size:14,"aria-hidden":!0}),"Sobrevivente encontrado no ",Hi,"º andar: ",a.jsx("strong",{children:"Laplace"})," está pronto para ajudar o esquadrão."]}),a.jsx("button",{type:"button",onClick:()=>D("laplace"),className:"px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[11px] transition-colors",children:"Falar com Laplace"})]}),S>=80&&a.jsxs("div",{className:"bg-red-950 border-b-2 border-red-500 p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs tabular-nums text-red-200 z-20",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx(Or,{size:22,className:"text-red-400 shrink-0"}),a.jsxs("div",{children:[a.jsx("div",{className:"font-bold text-red-400 flex items-center gap-1.5",children:"ALERTA: INVASÃO DE FENDA NA VILA IMINENTE!"}),a.jsxs("div",{className:"text-[11px] text-red-400",children:["Instabilidade dimensional em ",S.toFixed(0),"%. Entidades liminares estão prestes a romper a membrana e atacar a superfície!"]})]})]}),a.jsxs("div",{className:"flex gap-2 shrink-0 flex-wrap",children:[a.jsx("button",{onClick:()=>R.sealDimensionalRift&&R.sealDimensionalRift("scrap"),disabled:r.scrap<50||r.almondWater<2,className:`px-3 py-1.5 rounded font-bold text-xs flex items-center gap-1 transition-colors ${r.scrap>=50&&r.almondWater>=2?"bg-amber-600 hover:bg-amber-500 text-stone-950 cursor-pointer":"bg-stone-900 text-stone-500 border border-stone-700 cursor-not-allowed"}`,title:"Gasta 50 Sucatas e 2 Águas de Amêndoa (-35% instabilidade)",children:"Âncora de Sucata (-35%)"}),a.jsx("button",{onClick:()=>R.sealDimensionalRift&&R.sealDimensionalRift("heroCombat"),className:"bg-red-600 hover:bg-red-500 text-stone-100 px-3 py-1.5 rounded font-bold text-xs cursor-pointer flex items-center gap-1",title:"Envia heróis para derrotar os monstros da fenda (-50% instabilidade, concede Peças e Liga do Vazio)",children:"Patrulha Militar (-50%)"})]})]}),m!==null&&Le&&a.jsxs("div",{className:"bg-red-950 border-b-2 border-red-800 p-3 flex flex-col gap-2 z-10 tabular-nums text-[10px] md:text-xs text-red-400",children:[a.jsxs("div",{className:"flex justify-between items-center font-bold",children:[a.jsxs("span",{className:"flex items-center gap-1.5 text-red-400 font-bold",children:[a.jsx(Ds,{size:14})," CHEFE DA ENTRADA (Andar ",d,")"]}),a.jsx("span",{className:"px-2 py-0.5 border border-red-800 bg-red-950 text-[10px] rounded font-bold",children:"Bloqueio de Setor"})]}),a.jsx("p",{className:"text-red-200",children:"Armas e magias dos heróis não o ferem. Só a equipe da M.E.G. sabe enfrentá-lo."}),a.jsxs("div",{className:"flex flex-col sm:flex-row sm:items-center gap-3",children:[a.jsxs("div",{className:"font-bold text-red-200 flex items-center gap-1.5",children:[a.jsx("span",{children:Le.emoji}),a.jsx("span",{children:Le.name})]}),a.jsxs("div",{className:"flex-1 flex items-center gap-2",children:[a.jsx("span",{className:"text-[10px] font-bold",children:"HP:"}),a.jsxs("div",{className:"flex-1 bg-stone-950 h-3.5 border border-red-800 rounded overflow-hidden relative p-0.5",children:[a.jsx("div",{className:"bg-red-600 h-full rounded transition-all duration-300",style:{width:`${Math.max(0,m/Le.maxHp*100)}%`}}),a.jsxs("span",{className:"absolute inset-0 flex items-center justify-center text-[10px] text-stone-100 font-bold",children:[m," / ",Le.maxHp]})]})]})]})]}),a.jsxs("div",{"data-testid":"meg-suggestion",className:"mx-3 md:mx-4 mt-3 bg-stone-900 border border-stone-700 rounded px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs",children:[a.jsxs("p",{className:"flex items-start gap-2 text-stone-200 min-w-0",children:[a.jsx(Mn,{size:16,className:"text-amber-500 flex-shrink-0","aria-hidden":!0}),a.jsxs("span",{children:[a.jsx("strong",{className:"text-stone-100",children:"Próximo passo:"})," ",Xe.text]})]}),qe&&qe!==N&&a.jsx("button",{onClick:He,className:"px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300",children:qe==="guild"?"Abrir Guilda":qe==="guild_war"?"Abrir Guerra de Clãs":"Ir para lá"})]}),N==="exploradores"&&x&&R.chooseEncounter&&a.jsx(Yu,{floor:d,choices:x,explorers:re,resources:r,onChoose:R.chooseEncounter}),a.jsx(t_,{activeTab:N,currentFloor:d}),N==="exploradores"&&a.jsx(Ku,{floor:d,gate:zd(d,L)}),y!==void 0&&a.jsx(nh,{currentTutorialIndex:y}),N==="exploradores"&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col lg:flex-row gap-4",children:[a.jsxs("div",{className:"flex-1 flex flex-col gap-4",children:[a.jsx(eh,{explorers:re,floor:d,study:c,onAdjust:R.adjustSector,onEmergencyRescue:R.requestEmergencyRescue}),a.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3",children:[a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2",children:[a.jsxs("div",{className:"flex justify-between items-center border-b border-stone-700 pb-1",children:[a.jsxs("h3",{className:"text-xs font-bold text-stone-200 flex items-center gap-1",children:[a.jsx(Gu,{size:13})," Recrutamento"]}),a.jsxs("span",{className:"text-[10px] text-stone-300 tabular-nums",children:[Je.recruitCost," sucata cada"]})]}),a.jsxs("p",{className:"text-[10px] text-stone-300 leading-tight",children:["Gente comum da ",Je.name," disposta a entrar. Escolha a função de cada pessoa."]}),a.jsx("div",{className:"flex flex-col gap-1.5",children:Object.keys(on).map(I=>{const be=r.scrap>=Je.recruitCost;return a.jsxs("button",{onClick:()=>R.recruitExplorer(I),disabled:!be,"aria-label":`Recrutar ${on[I].label}`,className:`px-2.5 py-1.5 rounded border transition-colors flex items-center gap-2 text-left ${be?"bg-stone-950 border-amber-600 text-stone-100 hover:bg-stone-800 cursor-pointer":"bg-stone-950 text-stone-500 border-stone-700 cursor-not-allowed"}`,children:[a.jsx("span",{className:"text-lg","aria-hidden":!0,children:Je.professions[I].emoji}),a.jsxs("span",{className:"flex flex-col leading-tight min-w-0",children:[a.jsx("span",{className:"text-xs font-bold",children:on[I].label}),a.jsxs("span",{className:"text-[10px] text-stone-400",children:[Je.professions[I].title,". ",on[I].hint]})]})]},I)})})]}),a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2",children:[a.jsxs("div",{className:"flex justify-between items-center border-b border-stone-700 pb-1",children:[a.jsxs("h3",{className:"text-xs font-bold text-stone-200 flex items-center gap-1",children:[a.jsx(_i,{size:13})," Instalações do Posto"]}),a.jsx("span",{className:"text-[10px] text-stone-300",children:"M.E.G. Base"})]}),a.jsxs("div",{className:"flex flex-col gap-2 text-[10px]",children:[a.jsxs("div",{className:"flex justify-between items-center gap-2 bg-stone-950 p-1.5 rounded border border-stone-700",children:[a.jsxs("div",{className:"flex flex-col min-w-0",children:[a.jsxs("span",{className:"font-semibold text-stone-200",children:["Refinaria (Nv ",s.refinery,")"]}),a.jsx("span",{className:"text-stone-400 leading-tight",children:"Melhora a cura da Água de Amêndoa"})]}),a.jsxs("button",{onClick:()=>R.upgradeOutpost("refinery"),disabled:r.scrap<(s.refinery+1)*20||r.anomalyParts<s.refinery*2,className:"flex-shrink-0 px-2 py-1 rounded border border-amber-600 bg-stone-900 text-stone-200 text-[10px] hover:bg-stone-800 disabled:opacity-50 font-bold tabular-nums",children:[(s.refinery+1)*20," sucata, ",s.refinery*2," peças"]})]}),a.jsxs("div",{className:"flex justify-between items-center gap-2 bg-stone-950 p-1.5 rounded border border-stone-700",children:[a.jsxs("div",{className:"flex flex-col min-w-0",children:[a.jsxs("span",{className:"font-semibold text-stone-200",children:["Dormitórios (Nv ",s.quarters,")"]}),a.jsx("span",{className:"text-stone-400 leading-tight",children:"Acelera recuperação de Sanidade no descanso"})]}),a.jsxs("button",{onClick:()=>R.upgradeOutpost("quarters"),disabled:r.scrap<(s.quarters+1)*20||r.anomalyParts<s.quarters*2,className:"flex-shrink-0 px-2 py-1 rounded border border-amber-600 bg-stone-900 text-stone-200 text-[10px] hover:bg-stone-800 disabled:opacity-50 font-bold tabular-nums",children:[(s.quarters+1)*20," sucata, ",s.quarters*2," peças"]})]})]})]})]}),a.jsx(th,{explorers:re,heroes:n,unlockedTechs:l,onEnlist:R.enlistMegHero,onDismiss:R.dismissMegHero}),a.jsxs("div",{className:"flex flex-col gap-3",children:[a.jsxs("div",{className:"flex justify-between items-center border-b border-stone-700 pb-1",children:[a.jsxs("h3",{className:"text-xs font-bold text-stone-200 flex items-center gap-1.5",children:[a.jsx(Br,{size:13})," Agentes do Esquadrão (",re.length,")"]}),a.jsx("span",{className:"text-[10px] text-stone-300",children:"Nível & Talentos Ativos"})]}),re.length===0?a.jsx("div",{className:"text-center py-6 text-xs text-stone-300 border border-dashed border-stone-700 rounded",children:"Nenhum explorador contratado. Recrute agentes no painel acima!"}):a.jsx("div",{className:"grid grid-cols-1 gap-3 max-h-[44vh] overflow-y-auto pr-1 custom-scroll",children:re.map(I=>{const be=I.status==="lost",tt=be?re.find(De=>De.rescueTargetId===I.id):void 0,Ge=Math.floor(I.rescueProgress??0),U=I.level||1,ot=U*100,Qe=Math.floor(I.xp||0),ke=Me===I.id,de=kd.filter(De=>De.classType===I.classType);return a.jsxs("div",{className:`border-2 p-3 rounded flex flex-col gap-2 bg-stone-950 transition-colors ${be?"border-red-800 bg-red-950":"border-stone-700 hover:border-amber-600"}`,children:[a.jsxs("div",{className:"flex justify-between items-center text-xs",children:[a.jsxs("span",{className:"font-bold flex items-center gap-1.5",children:[a.jsx("span",{className:"text-lg",children:I.emoji}),a.jsx("span",{className:"text-stone-200 font-bold",children:I.name}),a.jsx("span",{className:"text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded font-bold border border-stone-700",children:[I.heroId?"Herói":Hd(I)?.title,on[I.classType].label].filter(Boolean).join(" • ")}),a.jsxs("span",{className:"text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded font-bold border border-stone-700",children:["Nv. ",U]})]}),a.jsx("span",{className:`text-[10px] font-bold px-2 py-0.5 rounded border ${I.status==="exploring"?"bg-stone-900 text-stone-200 border-stone-700":I.status==="rescuing"?"bg-stone-900 text-amber-400 border-amber-600":I.status==="resting"?"bg-stone-900 text-emerald-400 border-stone-700":I.status==="lost"?"bg-red-950 text-red-400 border-red-800 font-bold":"bg-stone-950 text-stone-300 border-stone-700"}`,children:jd(I,re)})]}),be&&a.jsxs("div",{className:"flex flex-col gap-1 text-[11px] text-red-200 tabular-nums",children:[a.jsx("span",{children:tt?`${tt.name} está na busca: ${Ge}%`:I.emergencyRescue?`Busca de emergência: ${Ge}%`:"Na fila, à espera de um explorador"}),a.jsx("div",{role:"progressbar","aria-label":`Resgate de ${I.name}`,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Ge,className:"w-full bg-stone-950 h-2 rounded overflow-hidden border border-red-800",children:a.jsx("div",{className:"bg-amber-600 h-full transition-all duration-300",style:{width:`${Ge}%`}})})]}),!be&&a.jsxs("div",{className:"flex items-center gap-2 text-[10px] tabular-nums text-stone-200",children:[a.jsx("span",{children:"XP:"}),a.jsx("div",{className:"flex-1 bg-stone-950 h-2 rounded overflow-hidden border border-stone-700 p-0.5",children:a.jsx("div",{className:"bg-amber-600 h-full rounded transition-all duration-300",style:{width:`${Math.min(100,Qe/ot*100)}%`}})}),a.jsxs("span",{children:[Qe,"/",ot]})]}),!be&&a.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] tabular-nums",children:[a.jsxs("div",{className:"flex flex-col gap-0.5",children:[a.jsxs("div",{className:"flex justify-between text-red-400 font-bold",children:[a.jsxs("span",{children:["HP: ",Math.ceil(I.hp),"/",I.maxHp]}),a.jsxs("span",{children:[Math.round(I.hp/I.maxHp*100),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-950 h-2 rounded overflow-hidden border border-red-800 p-0.5",children:a.jsx("div",{className:"bg-red-600 h-full rounded transition-all duration-300",style:{width:`${I.hp/I.maxHp*100}%`}})})]}),a.jsxs("div",{className:"flex flex-col gap-0.5",children:[a.jsxs("div",{className:"flex justify-between text-stone-200 font-bold",children:[a.jsxs("span",{children:["Sanidade: ",Math.ceil(I.sanity),"/",I.maxSanity]}),a.jsxs("span",{children:[Math.round(I.sanity/I.maxSanity*100),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-950 h-2 rounded overflow-hidden border border-stone-700 p-0.5",children:a.jsx("div",{className:"bg-sky-500 h-full rounded transition-all duration-300",style:{width:`${I.sanity/I.maxSanity*100}%`}})})]})]}),!be&&a.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 bg-stone-950 p-2 rounded border border-stone-700 text-[10px] tabular-nums",children:[a.jsx("div",{className:"flex flex-wrap gap-1.5",children:Jg.map(De=>{const Ne=I.equipment[De.key],we=Qg(Ne),A=Je.gear[De.key],v=we!==null&&Ne>=Je.gearCap,G=we!==null&&!v&&r.scrap>=we;return a.jsxs("button",{type:"button",onClick:()=>R.craftGear(I.id,De.key),disabled:!G,title:`${A} (${De.effect}): ${we===null?"nível máximo":v?"exige uma era mais moderna":`melhorar por ${we} sucata`}`,className:"px-2 py-1 rounded border border-stone-700 bg-stone-900 hover:bg-stone-800 disabled:opacity-55 disabled:cursor-not-allowed text-left flex flex-col leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",children:[a.jsxs("span",{className:"font-semibold text-stone-200",children:[A," ",Ne,"/3"]}),a.jsxs("span",{className:"text-[10px] text-stone-400",children:[De.effect," • ",we===null?"MÁX":v?"próxima era":`${we} sucata`]})]},De.key)})}),a.jsxs("button",{onClick:()=>Te(ke?null:I.id),className:"px-2 py-1 rounded border border-amber-600 bg-stone-900 text-stone-200 font-bold hover:bg-stone-800 flex items-center gap-1 cursor-pointer",children:[a.jsx(Mi,{size:11})," ",ke?"Fechar Talentos":`Talentos (${(I.talents||[]).length}/3)`]})]}),!be&&ke&&a.jsxs("div",{className:"bg-stone-950 p-2.5 rounded border border-stone-700 flex flex-col gap-2 text-[10px]",children:[a.jsxs("div",{className:"text-[10px] font-bold text-stone-200 border-b border-stone-700 pb-1 flex justify-between",children:[a.jsxs("span",{children:["Árvore de Especialização • ",on[I.classType].label]}),a.jsxs("span",{className:"text-stone-300",children:["Nível do Agente: ",U]})]}),a.jsx("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-2",children:de.map(De=>{const Ne=(I.talents||[]).includes(De.id),we=U>=De.requiredLevel&&!Ne;return a.jsxs("div",{className:`p-2 rounded border flex flex-col justify-between gap-1.5 ${Ne?"border-emerald-600 bg-stone-900 text-emerald-200":we?"border-amber-600 bg-stone-900 text-stone-200":"border-stone-700 bg-stone-950 text-stone-500 opacity-60"}`,children:[a.jsxs("div",{children:[a.jsxs("div",{className:"font-bold text-[10px] flex items-center justify-between",children:[a.jsx("span",{children:De.name}),a.jsx("span",{className:"text-[10px]",children:De.icon||a.jsx(Fn,{size:12,"aria-hidden":!0})})]}),a.jsx("p",{className:"text-[10px] leading-tight text-stone-300 mt-1",children:De.description})]}),a.jsx("div",{className:"mt-1",children:Ne?a.jsxs("span",{className:"text-[10px] text-emerald-400 font-bold flex items-center gap-1",children:[a.jsx(Yn,{size:11})," Desbloqueado"]}):a.jsx("button",{onClick:()=>R.unlockExplorerTalent&&R.unlockExplorerTalent(I.id,De.id),disabled:!we,className:`w-full py-1 rounded text-[10px] font-bold border transition-colors ${we?"bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500 cursor-pointer":"bg-stone-950 text-stone-500 border-stone-700 cursor-not-allowed"}`,children:U<De.requiredLevel?`Requer Nv. ${De.requiredLevel}`:"Desbloquear"})})]},De.id)})})]}),!be&&a.jsxs("div",{className:"flex flex-wrap gap-2 mt-1 text-[10px]",children:[a.jsxs("label",{className:"flex items-center gap-1.5 w-full sm:w-auto text-stone-300",children:["Setor",a.jsxs("select",{value:Vd(I)??"",onChange:De=>De.target.value?R.sendExplorer(I.id,De.target.value):R.recallExplorer(I.id),className:"bg-stone-950 border border-stone-700 text-stone-200 rounded p-1 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",children:[a.jsx("option",{value:"",children:"Nenhum"}),rr.filter(De=>d>=De.minFloor).map(De=>a.jsx("option",{value:De.id,children:De.name},De.id))]})]}),(I.status==="idle"||I.status==="exploring")&&(I.hp<I.maxHp||I.sanity<I.maxSanity)&&a.jsx("button",{onClick:()=>R.restExplorer(I.id),className:"bg-stone-900 border border-emerald-600 text-emerald-400 hover:bg-stone-800 px-3 py-1 rounded text-[10px] font-bold cursor-pointer",children:"Mandar Descansar"}),I.sanity<I.maxSanity&&r.almondWater>=1&&a.jsx("button",{onClick:()=>R.useAlmondWater(I.id),className:"bg-stone-950 border border-stone-700 text-stone-200 hover:bg-stone-900 px-3 py-1 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer",children:"Beber Almond Water"})]})]},I.id)})})]})]}),a.jsxs("div",{className:"w-full md:w-80 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-2 border-amber-600 bg-stone-950 rounded p-3 flex flex-col gap-2 h-64 md:h-[42vh]",children:[a.jsxs("div",{className:"flex justify-between items-center text-[10px] font-bold text-stone-200 border-b border-stone-700 pb-1",children:[a.jsxs("span",{className:"flex items-center gap-1.5",children:[a.jsx(Br,{size:12,className:"text-stone-300"})," ",Ae?"LIVE RADAR FEED":"Diário da expedição"]}),Ae&&a.jsxs("span",{className:"flex items-center gap-1 text-emerald-400",children:[a.jsx("span",{className:"w-1.5 h-1.5 bg-emerald-500 rounded-full"})," ONLINE"]})]}),a.jsx("div",{className:"flex-1 overflow-y-auto flex flex-col-reverse gap-1 text-[10px] tabular-nums leading-tight pr-1 custom-scroll",children:o.length===0?a.jsx("div",{className:"text-stone-300",children:"Nenhum sinal detectado..."}):o.map((I,be)=>a.jsx("div",{className:`p-1 rounded ${I.includes("⚠️")||I.includes("PERIGO")||I.includes("💀")?"text-red-400 bg-red-950":I.includes("🛡️")||I.includes("🧭")?"text-stone-200 bg-stone-900":I.includes("🧴")||I.includes("⛺")?"text-emerald-400 bg-stone-900":"text-stone-300"}`,children:I},be))})]}),a.jsxs("div",{className:"border border-stone-700 bg-stone-900 p-3 rounded flex flex-col gap-2 text-[10px] text-stone-300",children:[a.jsxs("div",{className:"font-bold text-stone-200 flex items-center gap-1 border-b border-stone-700 pb-1",children:[a.jsx(Mn,{size:13})," Setores Liminares Conhecidos"]}),a.jsx("div",{className:"flex flex-col gap-2 max-h-[22vh] overflow-y-auto pr-1 custom-scroll",children:rr.map(I=>a.jsxs("div",{className:"border-b border-stone-700 pb-1.5 flex flex-col gap-0.5",children:[a.jsxs("div",{className:"font-bold text-stone-200 flex justify-between",children:[a.jsxs("span",{children:[I.emoji," ",I.name]}),a.jsx("span",{className:`text-[10px] px-1.5 py-0.2 border rounded font-bold ${I.dangerLevel==="deadly"?"bg-red-950 text-red-400 border-red-800":(I.dangerLevel==="high","bg-stone-900 text-stone-200 border-stone-700")}`,children:I.dangerLevel})]}),a.jsx("p",{className:"text-[10px] leading-relaxed text-stone-300",children:I.description})]},I.id))})]})]})]}),N==="entidades"&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-b border-stone-700 pb-2 flex justify-between items-center flex-wrap gap-2",children:[a.jsxs("div",{children:[a.jsxs("h3",{className:"text-sm font-bold text-stone-200 flex items-center gap-2",children:[a.jsx(Ds,{size:16})," Câmaras de Contenção & Bestiário M.E.G."]}),a.jsx("p",{className:"text-[11px] text-stone-300",children:"A equipe da M.E.G. enfrenta as criaturas; heróis não participam. O grupo volta ferido e descansa, e cada criatura contida libera o estudo de novas tecnologias."})]}),a.jsxs("div",{className:"text-xs bg-stone-900 px-3 py-1 rounded border border-stone-700 text-stone-200 font-bold",children:["Contidas: ",a.jsx("strong",{className:"text-stone-100",children:u.length})," / ",Ls.length]})]}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3",children:St.map(I=>{const be=d>=I.minFloor,tt=u.some(ke=>(ke.entityId||ke.id)===I.id),Ge=I.captureCost,U=be&&r.almondWater>=Ge.almondWater&&r.anomalyParts>=Ge.anomalyParts&&(!Ge.liminalFluid||(r.liminalFluid||0)>=Ge.liminalFluid),ot=Wd(I,re),Qe=Na.filter(ke=>ke.creatureId===I.id);return a.jsxs("div",{className:`border-2 p-3 rounded flex flex-col justify-between gap-3 transition-colors ${tt?"border-emerald-500 bg-stone-900":"border-stone-700 bg-stone-950 hover:border-amber-600"}`,children:[a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsxs("div",{className:"flex justify-between items-start",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-2xl",children:I.emoji}),a.jsxs("div",{children:[a.jsx("h4",{className:"font-bold text-xs text-stone-200",children:I.name}),a.jsxs("span",{className:"text-[10px] text-stone-400 tabular-nums",children:["Andar ",I.minFloor]})]})]}),a.jsxs("span",{className:`text-[10px] px-1.5 py-0.5 rounded font-bold border ${(I.threat||I.danger)==="extreme"||(I.threat||I.danger)==="deadly"?"bg-red-950 text-red-400 border-red-800":((I.threat||I.danger)==="high","bg-stone-900 text-stone-200 border-stone-700")}`,children:["Ameaça: ",I.threat||I.danger]})]}),a.jsxs("p",{className:"text-[10px] text-stone-300 leading-relaxed border-l-2 border-stone-700 pl-2",children:['"',I.description,'"']}),a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 flex flex-col gap-1 text-[10px]",children:[a.jsxs("span",{className:"text-[10px] font-bold text-stone-200 flex items-center gap-1",children:[a.jsx(Mi,{size:11})," Sinergia Ativa:"]}),a.jsx("span",{className:"text-emerald-400 font-medium leading-tight",children:I.synergyEffect||I.synergyBonusText})]}),a.jsxs("p",{className:"text-[10px] text-stone-300 leading-snug",children:[a.jsx("span",{className:"font-bold text-stone-200",children:"Libera o estudo de:"})," ",Qe.map(ke=>ke.name).join(", ")]})]}),a.jsxs("div",{className:"border-t border-stone-700 pt-2 flex flex-col gap-2",children:[a.jsxs("div",{className:"flex items-center justify-between text-[10px] text-stone-400",children:[a.jsx("span",{children:"Custo de Contenção:"}),a.jsxs("div",{className:"flex gap-1.5 font-bold",children:[a.jsxs("span",{className:"text-emerald-400",children:[Ge.almondWater," água"]}),a.jsxs("span",{className:"text-stone-200",children:[Ge.anomalyParts," peças"]}),Ge.liminalFluid?a.jsxs("span",{className:"text-stone-200",children:[Ge.liminalFluid," fluido"]}):null]})]}),!tt&&a.jsxs("div",{className:"flex items-start justify-between gap-2 text-[10px] text-stone-400",children:[a.jsx("span",{children:"Equipe:"}),a.jsx("span",{className:"text-right text-stone-200",children:Xd(I)})]}),!tt&&be&&a.jsx("p",{className:`text-[10px] ${ot.ready?"text-stone-300":"text-red-400"}`,children:ot.ready?`Vai: ${ot.team.map(ke=>ke.name).join(", ")}`:`Falta em condições: ${ot.missing.join(", ")}`}),tt?a.jsxs("div",{className:"bg-stone-900 border border-emerald-500 text-emerald-400 py-1.5 rounded text-center text-xs font-bold flex items-center justify-center gap-1.5",children:[a.jsx(Yn,{size:14,className:"text-emerald-400"})," CÂMARA ATIVA & OPERACIONAL"]}):a.jsxs("button",{onClick:()=>R.captureEntity&&R.captureEntity(I.id),disabled:!U||!ot.ready,className:`w-full py-1.5 rounded text-xs font-bold border transition-colors flex items-center justify-center gap-1.5 ${U&&ot.ready?"bg-amber-600 hover:bg-amber-500 text-stone-950 border-amber-500 cursor-pointer":"bg-stone-950 text-stone-500 border-stone-700 cursor-not-allowed"}`,children:[a.jsx(tn,{size:12})," ",be?"Conter Entidade":`Aparece no andar ${I.minFloor}`]})]})]},I.id)})})]}),N==="sitio19"&&P&&a.jsx("div",{className:"p-3 md:p-4",children:a.jsx($u,{site:P,heroes:n,partyPower:w})}),N==="conquista"&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-b border-stone-700 pb-2",children:[a.jsxs("h3",{className:"text-sm font-bold text-stone-200 flex items-center gap-2",children:[a.jsx(jl,{size:16})," Fortificação & Conquista de Setores"]}),a.jsx("p",{className:"text-[11px] text-stone-300",children:"Instale módulos de defesa e apoio nos setores liminares. Setores com 100% de progresso e módulos operam como postos fortificados."})]}),a.jsx("div",{className:"grid grid-cols-1 lg:grid-cols-2 gap-3",children:rr.map(I=>{const be=p[I.id]||{radioTower:0,waterCondenser:0,scrapBeacon:0},tt=qd(I.id,p);return a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col gap-3",children:[a.jsxs("div",{className:"flex justify-between items-center border-b border-stone-700 pb-1.5",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-xl",children:I.emoji}),a.jsxs("div",{children:[a.jsx("h4",{className:"font-bold text-xs text-stone-200",children:I.name}),a.jsxs("span",{className:"text-[10px] text-stone-400",children:["Perigo: ",I.dangerLevel]})]})]}),a.jsx("span",{className:`text-[10px] font-bold px-2 py-0.5 rounded border ${tt?"bg-stone-900 text-emerald-400 border-emerald-600":"bg-stone-950 text-stone-400 border-stone-700"}`,children:tt?"Setor Conquistado":"Operação Inicial"})]}),a.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px]",children:[a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 flex flex-col justify-between gap-1.5",children:[a.jsxs("div",{children:[a.jsxs("div",{className:"font-bold text-stone-200 flex items-center justify-between",children:[a.jsx("span",{children:"Rádio SOS"}),a.jsxs("span",{className:"text-stone-300 tabular-nums",children:["Nv.",be.radioTower,"/3"]})]}),a.jsx("p",{className:"text-[10px] text-stone-400 mt-0.5",children:"Evita perdição/morte de agentes no setor."})]}),a.jsx("button",{onClick:()=>R.upgradeSectorModule&&R.upgradeSectorModule(I.id,"radioTower"),disabled:be.radioTower>=3||r.scrap<50*(be.radioTower+1),className:"w-full py-1 rounded bg-stone-900 hover:bg-stone-800 border border-amber-600 text-[10px] text-stone-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:be.radioTower>=3?"MAX":`${50*(be.radioTower+1)} sucata`})]}),a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 flex flex-col justify-between gap-1.5",children:[a.jsxs("div",{children:[a.jsxs("div",{className:"font-bold text-stone-200 flex items-center justify-between",children:[a.jsx("span",{children:"Condensador"}),a.jsxs("span",{className:"text-stone-300 tabular-nums",children:["Nv.",be.waterCondenser,"/3"]})]}),a.jsx("p",{className:"text-[10px] text-stone-400 mt-0.5",children:"Purifica Água de Amêndoa passiva."})]}),a.jsx("button",{onClick:()=>R.upgradeSectorModule&&R.upgradeSectorModule(I.id,"waterCondenser"),disabled:be.waterCondenser>=3||r.scrap<35*(be.waterCondenser+1),className:"w-full py-1 rounded bg-stone-900 hover:bg-stone-800 border border-stone-700 text-[10px] text-stone-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:be.waterCondenser>=3?"MAX":`${35*(be.waterCondenser+1)} sucata`})]}),a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 flex flex-col justify-between gap-1.5",children:[a.jsxs("div",{children:[a.jsxs("div",{className:"font-bold text-stone-200 flex items-center justify-between",children:[a.jsx("span",{children:"Baliza"}),a.jsxs("span",{className:"text-stone-300 tabular-nums",children:["Nv.",be.scrapBeacon,"/3"]})]}),a.jsx("p",{className:"text-[10px] text-stone-400 mt-0.5",children:"+25% de sucata extraída por nível."})]}),a.jsx("button",{onClick:()=>R.upgradeSectorModule&&R.upgradeSectorModule(I.id,"scrapBeacon"),disabled:be.scrapBeacon>=3||r.scrap<40*(be.scrapBeacon+1),className:"w-full py-1 rounded bg-stone-900 hover:bg-stone-800 border border-amber-600 text-[10px] text-stone-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:be.scrapBeacon>=3?"MAX":`${40*(be.scrapBeacon+1)} sucata`})]})]})]},I.id)})})]}),N==="noclip"&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-b border-stone-700 pb-2",children:[a.jsxs("h3",{className:"text-sm font-bold text-stone-200 flex items-center gap-2",children:[a.jsx(ku,{size:16})," Arquivo de Salas Secretas & Noclip Dimensional"]}),a.jsx("p",{className:"text-[11px] text-stone-300",children:"Falhas dimensionais (Noclip) abrem caminhos raros para níveis além da rota convencional. Risco elevado, recompensas supremas em recursos exóticos."})]}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:go.map(I=>a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col justify-between gap-3",children:[a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsxs("div",{className:"flex items-center gap-2",children:[a.jsx("span",{className:"text-2xl",children:I.emoji}),a.jsxs("div",{children:[a.jsx("h4",{className:"font-bold text-xs text-stone-200",children:I.name}),a.jsxs("span",{className:`text-[10px] px-1.5 py-0.2 rounded font-bold border ${(I.hazardLevel||I.danger)==="critical"||(I.hazardLevel||I.danger)==="deadly"?"bg-red-950 text-red-400 border-red-800":(I.hazardLevel||I.danger)==="safe"||(I.hazardLevel||I.danger)==="peaceful"?"bg-stone-900 text-emerald-400 border-stone-700":"bg-stone-900 text-stone-200 border-stone-700"}`,children:["Perigo: ",I.hazardLevel||I.danger]})]})]}),a.jsx("p",{className:"text-[10px] text-stone-300 leading-relaxed",children:I.description})]}),a.jsxs("div",{className:"bg-stone-950 p-2 rounded border border-stone-700 text-[10px]",children:[a.jsx("div",{className:"text-stone-200 font-bold mb-1",children:"Recompensas Exóticas:"}),a.jsx("div",{className:"flex flex-wrap gap-1",children:(I.exoticDrops||[]).map((be,tt)=>a.jsx("span",{className:"bg-stone-900 px-2 py-0.5 rounded border border-stone-700 text-stone-200 text-[10px]",children:be},tt))})]})]},I.id))})]}),N==="instabilidade"&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-b border-red-800 pb-2",children:[a.jsxs("h3",{className:"text-sm font-bold text-red-400 flex items-center gap-2",children:[a.jsx(Or,{size:16})," Matriz Dimensional & Fendas na Vila"]}),a.jsx("p",{className:"text-[11px] text-red-400",children:"A exploração contínua do Limiar desgasta a membrana de contenção entre o labirinto e a superfície."})]}),a.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[a.jsxs("div",{className:"border-2 border-red-800 bg-stone-950 p-4 rounded flex flex-col gap-3",children:[a.jsxs("div",{className:"flex justify-between items-center text-xs font-bold",children:[a.jsx("span",{className:"text-red-400",children:"Status da Membrana Dimensional"}),a.jsxs("span",{className:"tabular-nums text-stone-100 text-sm",children:[S.toFixed(1),"%"]})]}),a.jsx("div",{className:"w-full bg-stone-950 h-4 rounded overflow-hidden border border-red-800 p-0.5",children:a.jsx("div",{className:`h-full rounded transition-all duration-500 ${S>=80?"bg-red-600":S>=40?"bg-yellow-500":"bg-emerald-500"}`,style:{width:`${Math.min(100,S)}%`}})}),a.jsx("div",{className:"text-[10px] text-stone-300 leading-relaxed",children:S>=80?a.jsx("span",{className:"text-red-400 font-bold",children:"ESTADO CRÍTICO: Fendas se abriram na Vila! Invasores atacam distritos terrestres até que a fenda seja selada."}):S>=40?a.jsx("span",{className:"text-stone-200 font-medium",children:"AVISO: Micro-tremores liminares detectados. Instabilidade moderada acumulada."}):a.jsx("span",{className:"text-emerald-400 font-medium",children:"ESTÁVEL: A membrana resiste sem fissuras visíveis."})})]}),a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-950 p-4 rounded flex flex-col justify-between gap-3",children:[a.jsxs("div",{children:[a.jsx("h4",{className:"text-xs font-bold text-stone-200 mb-2",children:"Protocolos de Estabilização"}),a.jsx("p",{className:"text-[10px] text-stone-400 leading-relaxed mb-3",children:"Selecione uma estratégia para reforçar a membrana e fechar brechas liminares:"})]}),a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsxs("button",{onClick:()=>R.sealDimensionalRift&&R.sealDimensionalRift("scrap"),disabled:r.scrap<50||r.almondWater<2||S<=0,className:"p-2 rounded border border-amber-600 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-bold flex justify-between items-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors",children:[a.jsxs("span",{className:"flex items-center gap-1.5",children:[a.jsx(_i,{size:13})," Instalar Âncora de Sucata (-35%)"]}),a.jsx("span",{className:"text-[10px] tabular-nums text-stone-200",children:"50 sucata, 2 água"})]}),a.jsxs("button",{onClick:()=>R.sealDimensionalRift&&R.sealDimensionalRift("heroCombat"),disabled:S<=0,className:"p-2 rounded border border-red-600 bg-red-950 hover:bg-red-950 text-red-400 text-xs font-bold flex justify-between items-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors",children:[a.jsxs("span",{className:"flex items-center gap-1.5",children:[a.jsx(Ds,{size:13})," Despachar Patrulha da Guilda (-50%)"]}),a.jsx("span",{className:"text-[10px] tabular-nums text-red-400",children:"+2 peças / +1"})]})]})]})]})]}),N==="techTree"&&a.jsx("div",{className:"p-3 md:p-4",children:a.jsx(ih,{floor:d,resources:r,unlockedTechs:l,study:c,containedEntities:u,onShowCreatures:()=>D("entidades"),onResearchTech:I=>R.researchTech&&R.researchTech(I)})}),N==="marcos"&&a.jsx("div",{className:"p-3 md:p-4",children:a.jsx(sh,{floor:d,isUnlocked:!0})}),N==="deepDive"&&E&&a.jsx("div",{className:"p-3 md:p-4",children:a.jsx(Wu,{frontier:E})}),N==="laplace"&&a.jsx("div",{className:"p-3 md:p-4",children:a.jsx(Kg,{floor:d,dimensionalInstability:S,explorers:re,unlockedTechs:l,laplaceState:k,onRequestAid:I=>R.requestLaplaceAid?.(I),isSoundOn:O,onReplayDiscovery:()=>z(!0)})}),N==="contrabando"&&f&&a.jsxs("div",{className:"p-3 md:p-4 flex flex-col gap-4",children:[a.jsxs("div",{className:"border-b border-stone-700 pb-2 flex flex-wrap justify-between items-center gap-2",children:[a.jsxs("div",{children:[a.jsx("h3",{className:"text-sm font-bold text-stone-200 flex items-center gap-2",children:"Mercado Negro & Contrabando Liminar"}),a.jsx("p",{className:"text-[11px] text-stone-200",children:"Leilões clandestinos e comboios entre o Limiar e a Guerra de Guildas."})]}),a.jsxs("div",{className:"flex flex-wrap gap-2 text-[11px] font-bold",children:[a.jsxs("span",{className:"bg-stone-900 border border-stone-700 text-stone-200 px-2.5 py-1 rounded",children:["Marcas do Caos: ",a.jsx("strong",{className:"text-stone-100",children:f.state.chaosMarks})]}),a.jsxs("span",{className:"bg-stone-900 border border-emerald-600 text-emerald-200 px-2.5 py-1 rounded",children:["Defesa Guilda: ",a.jsxs("strong",{className:"text-stone-100",children:["+",(f.state.guildDefenseBonus*100).toFixed(0),"%"]})]})]})]}),!f.isBlackMarketUnlocked&&a.jsxs("div",{className:"bg-stone-900 border border-amber-600 text-stone-200 p-3 rounded text-xs",children:["Pesquise ",a.jsx("strong",{children:'"Rotas do Mercado Negro"'})," (",a.jsx("code",{children:"tech_black_market"}),") em Tech Tree & Marcos para liberar lances e despacho de comboios."]}),ge&&a.jsxs("div",{className:"bg-stone-900 border border-stone-700 text-stone-100 px-3 py-2 rounded text-xs flex justify-between items-center",children:[a.jsx("span",{children:ge}),a.jsx("button",{onClick:()=>Be(null),className:"text-stone-200 hover:text-stone-100 text-[10px] font-bold cursor-pointer",children:"OK"})]}),a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsx("h4",{className:"text-xs font-bold text-stone-200",children:"Leilões Ativos"}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:f.state.auctions.map(I=>{const be=I.currentBid+1,tt=Number(Z[I.id]??be),Ge=I.isWon||I.timeLeftSeconds<=0,U=I.currency==="gold"?"Ouro":I.currency==="chaos_marks"?"Marcas":"Liga do Vazio";return a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col justify-between gap-2",children:[a.jsxs("div",{children:[a.jsxs("div",{className:"flex justify-between items-start gap-2",children:[a.jsxs("span",{className:"font-bold text-xs text-stone-200",children:[I.icon," ",I.name]}),a.jsx("span",{className:`text-[10px] px-1.5 py-0.5 rounded font-bold border ${I.isWon?"bg-stone-900 text-emerald-400 border-stone-700":Ge?"bg-stone-900 text-stone-400 border-stone-700":"bg-stone-900 text-stone-200 border-stone-700"}`,children:I.isWon?"Vencido":Ge?"Encerrado":`${Math.ceil(I.timeLeftSeconds)}s`})]}),a.jsx("p",{className:"text-[10px] text-stone-400 mt-1",children:I.description})]}),a.jsxs("div",{className:"flex flex-wrap justify-between items-center text-[10px] bg-stone-950 p-2 rounded border border-stone-700 gap-2",children:[a.jsxs("span",{children:["Lance atual: ",a.jsxs("strong",{className:"text-stone-200",children:[I.currentBid," ",U]})]}),a.jsxs("span",{className:I.highestBidder==="player"?"text-emerald-400 font-bold":"text-stone-400",children:["Maior: ",I.highestBidder==="player"?"Você":"NPC"]})]}),a.jsxs("div",{className:"flex gap-2",children:[a.jsx("input",{type:"number",min:be,value:Z[I.id]??String(be),disabled:Ge||!f.isBlackMarketUnlocked,onChange:ot=>ce(Qe=>({...Qe,[I.id]:ot.target.value})),className:"w-28 bg-stone-950 border border-stone-700 rounded px-2 py-1 text-xs text-stone-100 disabled:opacity-40"}),a.jsx("button",{disabled:Ge||!f.isBlackMarketUnlocked,onClick:()=>{const ot=f.placeBid(I.id,tt);Be(ot.message)},className:"flex-1 px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:"Dar Lance"})]})]},I.id)})})]}),a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsx("h4",{className:"text-xs font-bold text-stone-200",children:"Rotas de Contrabando"}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:f.convoyRoutes.map(I=>a.jsxs("div",{className:"border-2 border-stone-700 bg-stone-950 p-3 rounded flex flex-col justify-between gap-2",children:[a.jsxs("div",{children:[a.jsxs("div",{className:"flex justify-between items-center gap-1",children:[a.jsx("span",{className:"font-bold text-xs text-stone-200",children:I.name}),a.jsxs("span",{className:`text-[10px] px-1.5 py-0.5 rounded font-bold border ${I.riskLevel==="high"?"bg-red-950 text-red-400 border-red-800":I.riskLevel==="medium"?"bg-stone-900 text-stone-200 border-stone-700":"bg-stone-900 text-emerald-400 border-stone-700"}`,children:["Risco ",I.riskLevel]})]}),a.jsxs("div",{className:"text-[10px] text-stone-400 mt-1",children:["Carga: ",Object.entries(I.cargoRequired).map(([be,tt])=>`${tt}x ${be}`).join(", ")]}),a.jsxs("div",{className:"text-[10px] text-emerald-400 mt-1",children:["Recompensa: +",I.rewardChaosMarks," Marcas • +",I.rewardGold," Ouro • ",I.durationSeconds,"s"]})]}),a.jsx("button",{disabled:!f.isBlackMarketUnlocked,onClick:()=>{const be=f.dispatchConvoy(I.id);Be(be.message)},className:"w-full py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:"Despachar Comboio"})]},I.id))})]}),f.state.convoys.length>0&&a.jsxs("div",{className:"flex flex-col gap-2",children:[a.jsx("h4",{className:"text-xs font-bold text-stone-200",children:"Comboios em Operação"}),a.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-2",children:f.state.convoys.map(I=>{const be=Math.max(0,(Date.now()-I.dispatchedAt)/1e3),tt=!I.completed&&be>=I.durationSeconds,Ge=Math.max(0,Math.ceil(I.durationSeconds-be));return a.jsxs("div",{className:"bg-stone-950 border border-stone-700 rounded p-2.5 flex justify-between items-center gap-2 text-[11px]",children:[a.jsxs("div",{children:[a.jsx("div",{className:"font-bold text-stone-200",children:I.name}),a.jsx("div",{className:"text-[10px] text-stone-400",children:I.completed?I.intercepted?"Interceptado (50% resgatado)":"Concluído":tt?"Pronto para coleta!":`Em trânsito (${Ge}s)`})]}),!I.completed&&a.jsx("button",{disabled:!tt,onClick:()=>{const U=f.claimConvoy(I.id);Be(U.message)},className:"px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[10px] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",children:"Coletar"})]},I.id)})})]})]})]}),a.jsxs("div",{className:"bg-stone-950 px-4 py-2 border-t-2 border-stone-700 flex flex-wrap justify-between items-center gap-2 text-[10px] text-stone-300 tabular-nums shrink-0 z-30",children:[a.jsxs("div",{className:"flex items-center gap-3",children:[a.jsxs("span",{className:"flex items-center gap-1 text-emerald-400 font-bold",children:[a.jsx(Dl,{size:12})," ",Ae?"SISTEMA OPERACIONAL M.E.G. ONLINE":Je.name]}),a.jsx("span",{className:"text-stone-400 hidden sm:inline",children:"•"}),a.jsxs("span",{className:"text-stone-300 hidden sm:inline",children:["Pressione ",a.jsx("kbd",{className:"bg-stone-950 border border-stone-700 px-1 py-0.2 rounded text-[10px] text-stone-200 font-bold",children:"ESC"})," para fechar"]})]}),a.jsxs("button",{onClick:e,className:"bg-red-950 hover:bg-red-950 text-red-200 hover:text-stone-100 border-2 border-red-600 hover:border-red-400 px-3 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer ml-auto",title:"Sair do Limiar (ESC)",children:[a.jsx(vo,{size:14,className:"text-red-400"})," Sair do Limiar [ESC]"]})]})]}),ee&&a.jsx(kc,{isOpen:ee,isSoundOn:O,onComplete:()=>{$d(),z(!1),D("laplace")}})]})};export{o_ as BackroomsManagerModal};
//# sourceMappingURL=BackroomsManagerModal-v_FCl9bh.js.map
