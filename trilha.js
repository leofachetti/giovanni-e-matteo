// Um desenho por idade a partir de 5. As ilustrações não definem o tema da festa.
const figuras=[
 '<path fill="#e47442" d="M5 30 42 3 76 31 40 73Z"/><path fill="#ffcd57" d="M42 3 40 73 5 30Z"/><path stroke="#964923" d="M5 30H76M42 3 40 73"/>',
 '<circle fill="#fffaf0" cx="40" cy="40" r="34"/><path fill="#235063" d="M40 24 56 36 50 53H30L24 36ZM28 9Q40 3 52 9L40 17ZM7 32 18 35 15 47 6 43ZM73 32 62 35 65 47 74 43ZM18 65 29 60 33 73ZM62 65 51 60 47 73Z"/>',
 '<path fill="#438e9a" d="M5 49Q8 27 39 30L58 27 73 14 70 35 77 45 58 41Q48 76 5 49Z"/><circle fill="#183e4a" cx="19" cy="40" r="3"/><path stroke="#6eaabc" stroke-width="4" d="M25 23Q23 7 12 14M27 23Q30 4 41 13"/>',
 '<path fill="#efa537" d="M8 62V23H20V9H60V23H72V62Z"/><circle fill="#ffde69" cx="40" cy="38" r="14"/><path fill="#9c5233" d="M6 62H74V70H6ZM32 46H48V62H32Z"/>',
 '<path fill="#d65832" d="M4 55V35L18 32 28 17H54L68 34 76 38V55Z"/><path fill="#bcdedc" d="M24 32 31 21H51L60 32Z"/><g fill="#29434a"><circle cx="19" cy="55" r="10"/><circle cx="60" cy="55" r="10"/></g>',
 '<ellipse fill="#ea9257" cx="40" cy="40" rx="26" ry="28"/><ellipse stroke="#d49839" stroke-width="7" cx="40" cy="40" rx="39" ry="10" transform="rotate(-30 40 40)"/>',
 '<path fill="#e8b141" d="M10 11H70Q67 48 45 50V63H60V71H20V63H35V50Q13 48 10 11Z"/><path fill="#fff1bf" d="M40 15 44 24 55 25 47 32 49 42 40 36 31 42 33 32 25 25 36 24Z"/>',
 '<path fill="#549985" d="M4 39 20 12H60L76 39 40 72Z"/><path fill="#aadbc9" d="M20 12 40 72 60 12 40 39Z"/><path stroke="#226658" d="M4 39H76"/>',
 '<path fill="#ce6138" d="M21 56V16L67 7V51A12 9 0 1 1 60 44V23L28 30V61A12 9 0 1 1 21 56Z"/>',
 '<path fill="#356774" d="M5 18H23L29 10H51L57 18H75V66H5Z"/><circle fill="#ffda94" cx="40" cy="42" r="20"/><circle fill="#244753" cx="40" cy="42" r="14"/><circle fill="#fff" cx="35" cy="37" r="4"/>',
 '<circle fill="#e58b45" cx="40" cy="40" r="34"/><path stroke="#824225" stroke-width="3" d="M6 40H74M40 6V74M18 15Q44 40 18 65M62 15Q36 40 62 65"/>',
 '<path fill="#65a2b4" d="M4 35 76 7 53 72 35 52 23 64 21 43Z"/><path fill="#acd6d8" d="M21 43 76 7 35 52 23 64Z"/>',
 '<circle fill="#f4b84f" cx="40" cy="40" r="34"/><circle fill="#ffefc9" cx="40" cy="40" r="27"/><path fill="#cc5937" d="M56 16 45 45 24 64 35 35Z"/><path fill="#235464" d="M24 64 45 45 35 35Z"/>',
 '<path fill="#f8bc45" d="M5 19 25 36 40 8 55 36 75 19 64 65H16Z"/><path stroke="#ce6532" stroke-width="5" d="M16 55H64"/><circle fill="#c95231" cx="40" cy="40" r="6"/>'
];
const futuro=document.querySelector('.futuro');
figuras.forEach((figura,i)=>{
 const idade=i+5;
 const linha=i===0?'M336 0 C365 45 170 6 120 55':i%2?'M180 0 Q280 4 240 56':'M180 0 Q80 4 120 56';
 const fim=i===figuras.length-1?'':i%2?' Q150 78 180 112':' Q210 78 180 112';
 const cor=['#e88756','#60a79b','#74a2c3','#eab13f'][i%4];
 futuro.insertAdjacentHTML('beforeend',`<div class="etapa" style="--cor:${cor}">
   <svg aria-hidden="true" viewBox="0 0 360 112"><path d="${linha+fim}"/></svg>
   <svg class="figura" aria-hidden="true" viewBox="0 0 80 80">${figura}</svg>
   <button aria-controls="bilhete" aria-pressed="false">${idade} anos</button>
 </div>`);
});
const casas=[...document.querySelectorAll('.album button')];
const ticket=document.querySelector('#bilhete');
const titulo=ticket.querySelector('h1'), texto=ticket.querySelector('p');
const nav=ticket.querySelector('nav'), voltar=document.querySelector('#voltar');
const primeiro={titulo:titulo.textContent,data:texto.textContent};
function selecionar(i){
 casas.forEach((c,n)=>c.setAttribute('aria-pressed',String(n===i)));
 titulo.textContent=i===0?primeiro.titulo:(i+1)+' anos';
 texto.textContent=i===0?primeiro.data:(2027+i)+' • Festa a definir';
 nav.hidden=i!==0;
 voltar.hidden=i===0;
 if(getComputedStyle(ticket).position==='static')ticket.scrollIntoView({block:'nearest'});
}
casas.forEach((c,i)=>c.onclick=()=>selecionar(i));
voltar.onclick=()=>{selecionar(0);casas[0].focus();window.scrollTo(0,0)};


function aoEntrar(){
 const arte=$('.mapa img');
 arte.src=arte.dataset.src;
 $('#acesso').hidden=true;
}
function aoSair(){
 $('#acesso').hidden=false;
 selecionar(0);
}
