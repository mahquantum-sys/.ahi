import {parse,answer,rdata} from '../../packages/dns-protocol/index.mjs';
import {html,css,js} from '../../apps/control-centre/ui.mjs';
import {approvedOrigin,landing,destination,localRoute} from '../../apps/gateway/public.mjs';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"};
const json=(x,status=200)=>Response.json(x,{status,headers});
const text=(body,type)=>new Response(body,{headers:{...headers,'Content-Type':type}});
async function authorized(req,env){if(typeof env.ADMIN_TOKEN!=='string'||env.ADMIN_TOKEN.length<32)return false;const s=req.headers.get('Authorization')||'';if(s.length>512)return false;const e=new TextEncoder(),a=new Uint8Array(await crypto.subtle.digest('SHA-256',e.encode(s))),b=new Uint8Array(await crypto.subtle.digest('SHA-256',e.encode('Bearer '+env.ADMIN_TOKEN)));let d=0;for(let i=0;i<a.length;i++)d|=a[i]^b[i];return d===0;}
export function validName(name){return typeof name==='string'&&name.length<=253&&/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+ahi$/.test(name);}
async function bytes(req,max){const reader=req.body?.getReader();if(!reader)throw Error('body required');let parts=[],n=0;while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>max){await reader.cancel();throw Error('body too large');}parts.push(value);}const out=new Uint8Array(n);let p=0;for(const a of parts){out.set(a,p);p+=a.length;}return out;}
async function body(req){if(req.headers.get('Content-Type')?.split(';')[0]!=='application/json')throw Error('JSON required');const x=JSON.parse(new TextDecoder().decode(await bytes(req,2048)));if(!x||typeof x!=='object'||Array.isArray(x))throw Error('object required');return x;}
const gateway='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AHI Network</title><link rel="stylesheet" href="/control.css"></head><body><header>AHI NETWORK™</header><main><h1>Artificial Hyperintelligence Network</h1><p>Engineered by MAH Quantum™</p><section><h2>Private namespace</h2><p>This development gateway is not a public .ahi delegation or a native .ahi HTTPS service.</p><a href="/control">Administrator Control Centre</a></section></main></body></html>';
export default {async fetch(req,env){try{
 const u=new URL(req.url),p=u.pathname,m=req.method;
 if(m==='GET'&&p==='/')return text(landing(),'text/html; charset=utf-8');
 if(m==='GET'&&p==='/control')return text(html,'text/html; charset=utf-8');
 if(m==='GET'&&p==='/control.css')return text(css,'text/css; charset=utf-8');
 if(m==='GET'&&p==='/control.js')return text(js,'application/javascript; charset=utf-8');
 if(m==='GET'&&p==='/health')return json({service:'AHI Network',stage:'development',databaseBound:!!env.DB});
 if(m==='GET'&&(p==='/directory'||p==='/open')){
 if(!env.DB)return json({error:'Database not configured'},503);
 if(p==='/directory'){const rows=(await env.DB.prepare("SELECT name,origin FROM domains WHERE status='active' AND origin IS NOT NULL ORDER BY name LIMIT 100").all()).results;return json(rows.filter(x=>approvedOrigin(x.origin)));}
 const name=(u.searchParams.get('name')||'').toLowerCase().trim();if(!validName(name))return json({error:'Invalid private address'},400);
 const row=await env.DB.prepare("SELECT origin FROM domains WHERE name=? AND status='active'").bind(name).first();
 // Render the same first-party route directly; no 3xx, no proxy, no credentials forwarded.
 const route=localRoute(row?.origin);
 if(route==='/')return text(landing(),'text/html; charset=utf-8');
 if(route==='/health')return json({service:'AHI Network',stage:'development',databaseBound:!!env.DB});
 if(route==='/control')return text(html,'text/html; charset=utf-8');
 return new Response(destination(name,row?.origin),{status:approvedOrigin(row?.origin)?200:404,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
 }
 if(!await authorized(req,env))return json({error:'Unauthorized'},401);
 if(!env.DB)return json({error:'Database not configured'},503);
 const db=env.DB;
 if(p==='/api/domains'&&m==='GET')return json((await db.prepare('SELECT name,status,origin FROM domains ORDER BY name LIMIT 100').all()).results);
 if(p==='/api/records'&&m==='GET')return json((await db.prepare('SELECT name,type,value,ttl FROM records ORDER BY name,type,value LIMIT 1600').all()).results);
 if(p==='/api/origin'&&m==='POST'){
 let x;try{x=await body(req);if(!validName(x.name))throw Error();}catch{return json({error:'Invalid request'},400);}
 const origin=x.origin===null?null:approvedOrigin(x.origin);
 if(x.origin!==null&&!origin)return json({error:'Use an approved HTTPS origin (mahquantum.tech, vercel.app, or workers.dev), without query, fragment or credentials'},400);
 const result=await db.batch([db.prepare('UPDATE domains SET origin=? WHERE name=?').bind(origin,x.name),db.prepare('INSERT INTO audit(action,target) SELECT ?,? WHERE changes()>0').bind('origin:update',x.name)]);
 return result[0].meta.changes?json({ok:true}):json({error:'Unknown name'},404);
 }
 if(p==='/api/audit'&&m==='GET')return json((await db.prepare('SELECT action,target,created_at FROM audit ORDER BY id DESC LIMIT 100').all()).results);
 if((p==='/api/domains'&&m==='POST')||(p==='/api/status'&&m==='POST')||(p==='/api/records'&&['POST','DELETE'].includes(m))){
 let x;try{x=await body(req);if(!validName(x.name))throw Error('Invalid private domain');}catch{return json({error:'Invalid request'},400);}
 let stmt,action;
 if(p==='/api/domains'){stmt=db.prepare("INSERT INTO domains(name,status) SELECT ?,'reserved' WHERE (SELECT COUNT(*) FROM domains)<100 ON CONFLICT(name) DO NOTHING").bind(x.name);action='reserve';}
 else if(p==='/api/status'){if(!['reserved','active','suspended'].includes(x.status))return json({error:'Invalid status'},400);stmt=db.prepare('UPDATE domains SET status=? WHERE name=?').bind(x.status,x.name);action='status:'+x.status;}
 else{try{rdata(x.type,x.value);}catch{return json({error:'Invalid record value or type'},400);}
 if(m==='POST'){if(!Number.isInteger(x.ttl)||x.ttl<60||x.ttl>86400)return json({error:'Invalid TTL'},400);
 stmt=db.prepare('INSERT INTO records(name,type,value,ttl) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM domains WHERE name=?) AND (SELECT COUNT(*) FROM records WHERE name=?)<16 ON CONFLICT(name,type,value) DO NOTHING').bind(x.name,x.type,x.value,x.ttl,x.name,x.name);action='record:add';}
 else{stmt=db.prepare('DELETE FROM records WHERE name=? AND type=? AND value=?').bind(x.name,x.type,x.value);action='record:delete';}}
 const result=await db.batch([stmt,db.prepare('INSERT INTO audit(action,target) SELECT ?,? WHERE changes()>0').bind(action,x.name)]);
 return result[0].meta.changes?json({ok:true}):json({error:'Not found, duplicate, or capacity limit reached'},409);}
 if(p==='/dns-query'){
 let b,q;try{if(m==='GET'){const s=u.searchParams.get('dns')||'';if(!/^[A-Za-z0-9_-]{1,5462}$/.test(s))throw Error('base64');b=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));}else if(m==='POST'&&req.headers.get('Content-Type')?.split(';')[0]==='application/dns-message'){b=await bytes(req,4096);}else return json({error:'Unsupported method or media type'},405);q=parse(b);}catch{return json({error:'Malformed DNS'},400);}
 if(!q.name.endsWith('.ahi'))return text(answer(b,q,5),'application/dns-message');
 const domain=await db.prepare('SELECT status FROM domains WHERE name=?').bind(q.name).first();
 const rows=domain?.status==='active'&&[1,16,28].includes(q.type)?(await db.prepare('SELECT type,value,ttl FROM records WHERE name=? AND type=? LIMIT 16').bind(q.name,q.type).all()).results:[];
 return text(answer(b,q,domain?0:3,rows),'application/dns-message');
 }return json({error:'Not found'},404);
 }catch{return json({error:'Internal error'},500)}}};
