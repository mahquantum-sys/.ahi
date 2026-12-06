import {parse,answer} from '../../packages/dns-protocol/index.mjs';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(x,status=200)=>Response.json(x,{status,headers});
async function authorized(req,env){if(!env.ADMIN_TOKEN)return false;const s=req.headers.get('Authorization')||'';const enc=new TextEncoder();const a=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))),b=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('Bearer '+env.ADMIN_TOKEN)));let d=0;for(let i=0;i<a.length;i++)d|=a[i]^b[i];return d===0;}
export default {async fetch(req,env){try{
 const u=new URL(req.url);
 if(u.pathname==='/health')return json({service:'AHI Network',stage:'development'});
 if(u.pathname==='/')return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><title>AHI Network</title><h1>AHI Network™</h1><p>Artificial Hyperintelligence Network</p><p>Engineered by MAH Quantum™</p><p>Private namespace development gateway.</p></html>',{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"}});
 if(!await authorized(req,env))return json({error:'Unauthorized'},401);
 if(u.pathname==='/api/domains'&&req.method==='GET')return json((await env.DB.prepare('SELECT name,status FROM domains ORDER BY name LIMIT 100').all()).results);
 if(u.pathname==='/dns-query'){
 let b;if(req.method==='GET'){const s=u.searchParams.get('dns')||'';if(!/^[A-Za-z0-9_-]{1,684}$/.test(s))return json({error:'Invalid DNS'},400);b=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));}else if(req.method==='POST'&&req.headers.get('Content-Type')==='application/dns-message'){const reader=req.body?.getReader();if(!reader)return json({error:'Empty DNS'},400);let parts=[],n=0;while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>512){await reader.cancel();return json({error:'Too large'},413);}parts.push(value);}b=new Uint8Array(n);let p=0;for(const a of parts){b.set(a,p);p+=a.length;}}else return json({error:'Unsupported method or media type'},405);
 let q;try{q=parse(b)}catch{return json({error:'Malformed DNS'},400)}
 if(!q.name.endsWith('.ahi'))return new Response(answer(b,q,5),{headers:{...headers,'Content-Type':'application/dns-message'}});
 const domain=await env.DB.prepare("SELECT status FROM domains WHERE name=?").bind(q.name).first();
 const rows=domain?.status==='active'&&q.type===1?(await env.DB.prepare('SELECT value,ttl FROM records WHERE name=? AND type=1 LIMIT 16').bind(q.name).all()).results:[];
 return new Response(answer(b,q,domain?0:3,rows),{headers:{...headers,'Content-Type':'application/dns-message'}});
 }return json({error:'Not found'},404);
 }catch{return json({error:'Internal error'},500)}}};