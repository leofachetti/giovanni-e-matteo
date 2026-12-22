const storage='gm.admin.v1', bytes=s=>new TextEncoder().encode(s);
const importKey=raw=>crypto.subtle.importKey('raw',raw,{name:'HMAC',hash:'SHA-256'},false,['sign']);
const sign=(key,s)=>crypto.subtle.sign('HMAC',key,bytes('gm:v1:'+s));
const remember=async(id,mode,key)=>{
 const db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open(storage,1);
  req.onupgradeneeded=()=>req.result.createObjectStore('devices');
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
 });
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('devices','readwrite'), store=tx.objectStore('devices');
   const req=mode==='save'?store.put(key,id):mode==='remove'?store.delete(id):store.get(id);
   tx.oncomplete=()=>resolve(req.result);
   tx.onabort=()=>reject(tx.error);
  });
 }finally{db.close()}
};
async function request(acao,sessao,key){
 const instante=Math.floor(Date.now()/1000),uso=crypto.randomUUID();
 const buf=await sign(key,[acao,sessao,instante,uso].join(':'));
 const prova=Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('');
 return rpc('painel',{acao,sessao,instante,uso,prova});
}
let id,device,busy=false;
const alerta=$('[role=alert]');
async function clearSession(){
 const old=id;
 device=null;id=null;
 $('#painel').hidden=true; $('form').hidden=false;
 aoSair();
 try{
  if(localStorage.getItem(storage)===old)localStorage.removeItem(storage);
  if(old)await remember(old,'remove');
 }catch{}
}
async function run(mode){
 if(busy)return;
 busy=true;
 const statusEl=mode==='ler'?$('#avisoLista'):alerta;
 const controles=document.querySelectorAll(mode==='ler'?'#atualizar,#sair,#sairLista':'button');
 controles.forEach(b=>b.disabled=true);
 statusEl.textContent=mode==='ler'?'Atualizando…':mode==='sair'?'Saindo…':'Consultando…';
 try{
  if(mode==='restore'){
   id=localStorage.getItem(storage);
   if(!id){statusEl.textContent='';return}
   device=await remember(id,'read');
   if(!device){await clearSession();statusEl.textContent='';return}
  }
  if(mode==='sair'){
   try{await request('sair',id,device);statusEl.textContent=''}
   finally{await clearSession()}
   return;
  }
  let result,warning='';
  if(mode==='entrar'){
   const input=$('[type=password]');
   const master=await importKey(bytes(input.value.trim().toLowerCase()));
   input.value='';
   id=crypto.randomUUID();
   device=await importKey(await sign(master,'session:'+id));
   result=await request('entrar',id,master);
   if(Array.isArray(result)){
    try{await remember(id,'save',device);localStorage.setItem(storage,id)}
    catch{warning='O navegador não permitiu lembrar este acesso.'}
   }
  }else result=await request('ler',id,device);
  if(!Array.isArray(result)){
   await clearSession();
   alerta.textContent='Acesso inválido ou expirado. Confira a chave e a hora do aparelho.';
   return;
  }
  aoEntrar(result);$('form').hidden=true;$('#painel').hidden=false;
  statusEl.textContent=warning;
 }catch{
  statusEl.textContent=mode==='sair'?'Não foi possível confirmar a revogação no servidor.':'Falha ao consultar. Confira a conexão e recarregue a página.';
 }finally{busy=false;controles.forEach(b=>b.disabled=false)}
}
$('form').onsubmit=e=>{e.preventDefault();run('entrar')};
if($('#atualizar'))$('#atualizar').onclick=()=>run('ler');

$('#sairLista').onclick=$('#sair').onclick=()=>run('sair');
window.addEventListener('storage',e=>{if(e.key===storage||e.key===null){$('#painel').hidden=true;location.reload()}});
window.addEventListener('pageshow',e=>{if(e.persisted){$('#painel').hidden=true;location.reload()}});
run('restore').finally(()=>{$('form').hidden=!$('#painel').hidden});

