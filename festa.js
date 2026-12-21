const lista=$('#lista'), form=$('form'), ok=$('article');
let saved;
try {saved=JSON.parse(localStorage.getItem('gm2027'))} catch {}
const grupo=saved?.grupo || crypto.randomUUID();
function add({nome='',bebe=false}={}){
 const row=$('template').content.firstElementChild.cloneNode(true);
 const input=row.querySelector('input');
 input.value=nome;
 row.querySelector('[type=checkbox]').checked=bebe;
 row.querySelector('button').onclick=()=>{row.remove(); $('#mais').disabled=false};
 lista.append(row);
 $('#mais').disabled=lista.children.length>=50;
 return input;
}
function done(pessoas){
 form.hidden=true; ok.hidden=false;
 $('#resumo').replaceChildren(...pessoas.map(p=>{
  const el=document.createElement('div');
  el.textContent=p.nome+(p.bebe?' · 0 a 3 anos':'');
  return el;
 }));
 ok.focus();
}
if(saved?.pessoas){saved.pessoas.forEach(add);done(saved.pessoas)}else add();
$('#editar').onclick=()=>{form.hidden=false;ok.hidden=true;$('#enviar').textContent='Salvar alterações'};
$('#mais').onclick=()=>add().focus();
form.onsubmit=async e=>{
 e.preventDefault();
 const pessoas=Array.from(lista.children,row=>({nome:row.querySelector('input').value.trim(),bebe:row.querySelector('[type=checkbox]').checked}));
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
