import w from '../worker/worker.js';
const store=new Map();
const MEDIAS={async put(k,body,o){const b=new Uint8Array(await new Response(body).arrayBuffer());store.set(k,{b,o})},
  async get(k){const v=store.get(k);if(!v)return null;return {body:v.b,size:v.b.length,writeHttpMetadata:h=>h.set('Content-Type',v.o.httpMetadata.contentType)}},
  async head(k){const v=store.get(k);return v?{size:v.b.length}:null}};
const env={MEDIAS,FB_API_KEY:'x',EMAILS:'gillio2323@gmail.com,elmiraayokponhondo@gmail.com'};
const GIF=new Uint8Array([71,73,70,56,57,97,1,0,1,0,0,0,0,59]);
globalThis.fetch=async(u,o)=>{u=String(u);
  if(u.includes('accounts:lookup')){const t=JSON.parse(o.body).idToken;return new Response(JSON.stringify(t==='bon'?{users:[{email:'Gillio2323@gmail.com'}]}:{}))}
  if(u.includes('giphy.com/media/ok'))return new Response(GIF,{headers:{'Content-Type':'image/gif','Content-Length':String(GIF.length)}});
  if(u.includes('giphy.com/media/html'))return new Response('<html>',{headers:{'Content-Type':'text/html'}});
  return new Response('?',{status:404})};
const B='https://me-and-you.gillio2323.workers.dev';
const post=(p,body,tok)=>w.fetch(new Request(B+p,{method:'POST',headers:{'Content-Type':'application/json',...(tok?{'X-Id-Token':tok}:{})},body:JSON.stringify(body)}),env);
let ok=0,ko=0;const t=(n,c)=>{c?ok++:ko++;console.log((c?'✔':'✘')+' '+n)};
let r=await post('/gif',{source:'https://media2.giphy.com/media/ok/giphy.gif'},'bon');let d=await r.json();
t('import GIF GIPHY → 200 + URL R2',r.status===200&&d.url.startsWith(B+'/m/gifs/')&&d.type==='image');
const g=await w.fetch(new Request(d.url),env);const gb=new Uint8Array(await g.arrayBuffer());
t('relecture du GIF importé (type + octets)',g.status===200&&g.headers.get('Content-Type')==='image/gif'&&gb.length===GIF.length);
const g2=await w.fetch(new Request(d.url,{headers:{Range:'bytes=0-3'}}),env);t('lecture partielle (Range) → 206',g2.status===206);
r=await post('/gif',{source:'https://media2.giphy.com/media/ok/giphy.gif'});t('sans connexion → 403',r.status===403);
r=await post('/gif',{source:'https://media2.giphy.com/media/ok/giphy.gif'},'mauvais');t('mauvais compte → 403',r.status===403);
r=await post('/gif',{source:'https://evil.com/x.gif'},'bon');t('autre site que GIPHY → 400',r.status===400);
r=await post('/gif',{source:'http://media.giphy.com/media/ok/x.gif'},'bon');t('http non sécurisé → 400',r.status===400);
r=await post('/gif',{source:'https://media.giphy.com/media/html/x.gif'},'bon');t('contenu non-GIF → 502',r.status===502);
r=await w.fetch(new Request(B+'/envoi',{method:'POST',headers:{'Content-Type':'image/gif','X-Id-Token':'bon'},body:GIF}),env);d=await r.json();
t('import de son propre GIF (/envoi) → image .gif',r.status===200&&d.type==='image'&&d.url.endsWith('.gif'));
console.log(`${ok} réussis, ${ko} échoués`);process.exit(ko?1:0);
