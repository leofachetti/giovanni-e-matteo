const lista=$('#lista'), form=$('form'), ok=$('article');
let saved;
try {saved=JSON.parse(localStorage.getItem('gm2027'))} catch {}
const grupo=saved?.grupo || crypto.randomUUID();
const actions=document.querySelectorAll('.acoes button');
function limits(){
 for(const button of actions)button.disabled=lista.children.length>=50;
}
function add({nome='',bebe=false,tipo=bebe?'crianca':'adulto',idade}={}){
 const row=$('template').content.firstElementChild.cloneNode(true);
 const input=row.querySelector('input'), select=row.querySelector('select');
 input.value=nome;
 input.placeholder=tipo==='crianca'?'Nome da criança':'Nome do adulto';
 input.setAttribute('aria-label',input.placeholder);
 if(tipo==='crianca'){
  for(let age=0;age<=17;age++)select.add(new Option(age===0?'< 1 ano':age===1?'1 ano':age+' anos',age));
  select.value=idade??'';
 }else select.remove();
 row.querySelector('button').onclick=()=>{row.remove();limits()};
 lista.append(row);
 limits();
 return input;
}
const evento=$('#evento');
function done(pessoas){
 $('#sucesso').after(evento);
 form.hidden=true; ok.hidden=false;
 $('details').open=false;
 $('#total').textContent=pessoas.length===1?'1 convidado confirmado':pessoas.length+' convidados confirmados';
 $('#resumo').replaceChildren(...pessoas.map(p=>{
  const el=document.createElement('div');
  const name=document.createElement('span'), age=document.createElement('span');
  name.textContent=p.nome;
  age.textContent=p.tipo==='crianca'?(p.idade===0?'Menos de 1 ano':p.idade===1?'1 ano':p.idade+' anos'):p.bebe?'0 a 3 anos':p.tipo==='adulto'?'Adulto':'';
  el.append(name,age);
  return el;
 }));
 ok.focus();
}
if(saved?.pessoas){saved.pessoas.forEach(add);done(saved.pessoas)}else add();
$('#editar').onclick=()=>{form.prepend(evento);form.hidden=false;ok.hidden=true;$('#enviar').textContent='Salvar alterações'};
for(const button of actions)button.onclick=()=>add({tipo:button.id}).focus();
form.onsubmit=async e=>{
 e.preventDefault();
 const pessoas=Array.from(lista.children,row=>{
  const nome=row.querySelector('input').value.trim(), age=row.querySelector('select');
  return age?{nome,tipo:'crianca',idade:Number(age.value)}:{nome,tipo:'adulto'};
 });
 const data={grupo,pessoas};
 $('fieldset').disabled=true;
 $('[role=alert]').textContent='Enviando…';
 try{
  if(await rpc('confirmar',data)!==true) throw Error();
  try{localStorage.setItem('gm2027',JSON.stringify(data))}catch{}
  $('[role=alert]').textContent='';
  done(pessoas);
 }catch{$('[role=alert]').textContent='Não foi possível verificar o envio. Confira a conexão e tente novamente.'}
 finally{$('fieldset').disabled=false}
};
