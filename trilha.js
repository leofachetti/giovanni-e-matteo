const casas=[...document.querySelectorAll('.mapa button')];
const ticket=document.querySelector('#bilhete');
const titulo=ticket.querySelector('h1'), texto=ticket.querySelector('p');
const nav=ticket.querySelector('nav'), voltar=document.querySelector('#voltar');
const primeiro={titulo:titulo.textContent,data:texto.textContent};
function selecionar(i){
 casas.forEach((c,n)=>c.setAttribute('aria-pressed',String(n===i)));
 titulo.textContent=i===0?primeiro.titulo:(i+1)+' anos';
 texto.textContent=i===0?primeiro.data:'Festa ainda não cadastrada.';
 nav.hidden=i!==0;
 voltar.hidden=i===0;
 if(getComputedStyle(ticket).position==='static')ticket.scrollIntoView({block:'nearest'});
}
casas.forEach((c,i)=>c.onclick=()=>selecionar(i));
voltar.onclick=()=>{selecionar(0);casas[0].focus()};