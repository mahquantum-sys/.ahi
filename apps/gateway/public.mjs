// Publication is explicit. No origin fetch, proxy, or automatic redirect.
export function approvedOrigin(value){
 if(typeof value!=='string'||value.length>512) return null;
 try{const u=new URL(value);const h=u.hostname;
 if(u.protocol!=='https:'||u.username||u.password||u.port||u.search||u.hash||!(/^[a-z0-9.-]+$/.test(h)))return null;
 if(!(h==='mahquantum.tech'||h.endsWith('.mahquantum.tech')||h.endsWith('.vercel.app')||h.endsWith('.workers.dev')))return null;
 return u.href;
 }catch{return null;}
}
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function landing(){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AHI Network</title><link rel="stylesheet" href="/control.css"></head><body><header>AHI NETWORK™ <span>PRIVATE NAMESPACE / DEVELOPMENT</span></header><main><h1>Artificial Hyperintelligence Network</h1><p>Engineered by MAH Quantum™</p><section><h2>Open a private address</h2><form action="/open" method="get"><label>AHI address<input name="name" placeholder="api.mahquantum.ahi" required maxlength="253"></label><button>Find destination</button></form><p>Compatibility access opens a verified HTTPS endpoint; it does not preserve a .ahi hostname or change public DNS.</p></section><section><h2>Infrastructure</h2><p><a href="/directory">Published directory</a> · <a href="/control">Control Centre</a> · <a href="/health">Service health</a></p></section></main><footer>Engineered by MAH Quantum™</footer></body></html>';}
export function destination(name,origin){const url=approvedOrigin(origin);return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AHI Gateway</title><link rel="stylesheet" href="/control.css"><header>AHI NETWORK™</header><main><h1>'+esc(name)+'</h1><section>'+(url?'<p>Published destination: '+esc(url)+'</p><p><a rel="noopener noreferrer" href="'+esc(url)+'">Continue to HTTPS destination</a></p>':'<p>No active published destination. Ask your administrator to configure this address.</p>')+'<p><a href="/">Return to gateway</a></p></section></main></html>';}
