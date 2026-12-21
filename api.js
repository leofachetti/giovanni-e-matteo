const $ = selector => document.querySelector(selector);
async function rpc(name, params) {
 const response = await fetch('https://huhkdbvwowebkmhqamer.supabase.co/rest/v1/rpc/'+name, {
  method:'POST', headers:{apikey:'sb_publishable_YyKUWQp75LEsM6KtbryhZg_b_P8Kzw9','Content-Type':'application/json'},
  body:JSON.stringify(params),signal:AbortSignal.timeout(20000)
 });
 if(!response.ok) throw Error(response.status);
 return response.json();
}
