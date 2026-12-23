const raiz=new URL('.',document.currentScript.src);
const listaURL=new URL('admin/?idade=1',raiz);
document.body.insertAdjacentHTML('afterbegin',`
<div id="acesso">
<small>GIOVANNI &amp; MATTEO</small>
<h1>Trilha de aniversários</h1>
<div class="estrela" aria-hidden="true">★</div>
<form hidden method="post">
<input type="password" autocomplete="current-password" required aria-label="Chave do painel" placeholder="Chave do painel">
<button class="cta">Entrar</button>
</form>
<p role="alert"></p>
</div>
<div id="painel" hidden>
<main id="trilha" aria-label="Trilha de aniversários de Giovanni e Matteo">
<div class="album"><div class="mapa">
<img data-src="${raiz}trilha.webp" alt="Giovanni & Matteo • Trilha de aniversários" width="941" height="1672">
<button aria-pressed="true" aria-controls="bilhete" aria-label="1 ano, Astronautas"></button>
<button aria-pressed="false" aria-controls="bilhete" aria-label="2 anos"></button>
<button aria-pressed="false" aria-controls="bilhete" aria-label="3 anos"></button>
<button aria-pressed="false" aria-controls="bilhete" aria-label="4 anos"></button>
</div>
<div class="futuro"></div></div>
<section id="bilhete" aria-live="polite" aria-atomic="true">
<h1>1 ano • Astronautas</h1>
<p>30 de janeiro de 2027</p>
<nav aria-label="Primeiro aniversário">
<a href="${raiz}1-ano/"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>Abrir RSVP</a>
<a id="abrirLista" href="${listaURL}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="7" r="4"/><path d="M1 21a8 8 0 0 1 16 0ZM16 3a4 4 0 0 1 0 8m2 3q5 1 5 7h-3"/></svg>Convidados</a>
</nav>
<button id="voltar" hidden>Voltar para 1 ano</button>
<button id="sair">Sair</button>
</section></main>

<div id="lista" hidden>
 <a id="retorno" href="${raiz}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12H3m7-7-7 7 7 7"/></svg><span>Voltar à trilha</span></a>
 <small>GIOVANNI &amp; MATTEO • 30 JAN 2027</small>
 <h1>Lista de presença</h1>
 <div class="estrela" aria-hidden="true">★</div>
 <div class="stats"></div>

<p>O buffet conta apenas quem tem 4 anos ou mais.</p>
<div id="idades"></div><input type="search" placeholder="Buscar convidado" aria-label="Buscar convidado">
<div id="grupos"></div><button id="atualizar">Atualizar lista</button>
 <p id="avisoLista" role="status"></p>
 <button id="sairLista">Sair</button>
</div>
</div>`);


let grupos=[];
function faixa(p){
 if(p.tipo==='adulto')return 'Adulto';
 if(p.idade==null)return p.bebe?'0 a 3 anos (idade não informada)':'4 anos ou mais (cadastro antigo)';
 return p.idade===0?'Menos de 1 ano':p.idade===1?'1 ano':p.idade+' anos';
}
function render(){
 const all=grupos.flatMap(g=>g.pessoas), kids=all.filter(p=>p.bebe).length;
 $('.stats').innerHTML='<div><b>'+all.length+'</b>Presentes</div><div><b>'+kids+'</b>0 a 3 anos</div><div><b>'+(all.length-kids)+'</b>Buffet</div>';
 const children=all.filter(p=>p.tipo==='crianca'||p.bebe);
 const ages=new Map();
 for(const child of children)ages.set(child.idade,(ages.get(child.idade)||0)+1);
 const summary=Array.from(ages).sort(([a],[b])=>(a??99)-(b??99))
  .map(([idade,n])=>faixa({idade,bebe:true})+': '+n);
 $('#idades').textContent='Lembrancinhas • '+children.length+(summary.length?' — '+summary.join(' · '):'');
 const query=$('[type=search]').value.toLowerCase().trim();
 const list=$('#grupos');
 list.replaceChildren();
 for(const g of grupos){
  if(!g.pessoas.some(p=>p.nome.toLowerCase().includes(query)))continue;
  const box=document.createElement('div');
  box.className='group';
  const date=document.createElement('small');
  date.textContent=new Date(g.data).toLocaleString('pt-BR');
  box.append(date);
  for(const p of g.pessoas){
   const row=document.createElement('div');
   row.textContent=p.nome+' • '+faixa(p);
   box.append(row);
  }
  list.append(box);
 }
 if(!list.children.length)list.textContent=query?'Nenhum resultado':'Ainda não há confirmações.';
}

$('[type=search]').oninput=render;
const lista=$('#lista'), trilha=$('#trilha');
let atualizado=0;
const posicoes={trilha:0,lista:0};
history.scrollRestoration='manual';

function mostrarTela(navegando=false){
 const convidados=location.pathname===listaURL.pathname || location.pathname===listaURL.pathname+'index.html';
 document.title=convidados?'Presenças • Giovanni & Matteo':'Giovanni & Matteo • Trilha de aniversários';
 $('#acesso h1').textContent=convidados?'Lista de presença':'Trilha de aniversários';
 if($('#painel').hidden)return;
 const atual=lista.hidden?'trilha':'lista';
 if(navegando)posicoes[atual]=window.scrollY;
 lista.hidden=!convidados;
 trilha.hidden=convidados;
 if(navegando){
  const destino=convidados?'lista':'trilha';
  window.scrollTo(0,posicoes[destino]);
  $(convidados?'#retorno':'#abrirLista').focus({preventScroll:true});
  if(convidados && Date.now()-atualizado>30000)run('ler');
 }
}
for(const link of [$('#abrirLista'),$('#retorno')]){
 link.onclick=e=>{
  if(e.button!==0||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();
  if(link.id==='retorno' && history.state?.daTrilha){
   history.back();
   return;
  }
  if(link.id==='abrirLista')history.pushState({daTrilha:true},'',link.href);
  else history.replaceState(null,'',link.href);
  mostrarTela(true);
 };
}
window.addEventListener('popstate',()=>mostrarTela(true));
function aoEntrar(result){
 grupos=result;
 atualizado=Date.now();
 render();
 if(!$('#painel').hidden)return;
 const arte=$('.mapa img');
 if(!arte.hasAttribute('src'))arte.src=arte.dataset.src;
 $('#acesso').hidden=true;
 $('#painel').hidden=false;
 mostrarTela();
}
function aoSair(){
 grupos=[];
 $('#idades').textContent='';$('#grupos').replaceChildren();$('.stats').replaceChildren();
 $('#avisoLista').textContent='';
 $('[type=search]').value='';
 $('#acesso').hidden=false;
 posicoes.trilha=posicoes.lista=0;
 selecionar(0);
 window.scrollTo(0,0);
}
mostrarTela();
