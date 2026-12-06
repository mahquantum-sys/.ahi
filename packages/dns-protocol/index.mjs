// Initial private A-record resolver; no public recursion.
export function parse(b) {
 if(b.length<17||b.length>512) throw Error('size');
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if((v.getUint16(2)&0xf800)||v.getUint16(4)!==1||v.getUint16(6)||v.getUint16(8)||v.getUint16(10)) throw Error('header');
 let p=12, labels=[];
 while(p<b.length){const n=b[p++];if(!n)break;if(n>63||p+n>b.length)throw Error('label');const s=String.fromCharCode(...b.slice(p,p+n));if(!/^[a-z0-9-]+$/i.test(s))throw Error('label');labels.push(s.toLowerCase());p+=n;}
 if(p+4!==b.length||p>267||v.getUint16(p+2)!==1)throw Error('question');
 return {name:labels.join('.'),type:v.getUint16(p),end:p+4};
}
export function answer(b,q,rcode,records=[]){
 const rows=records.map(r=>{const s=r.value.split('.');if(s.length!==4||s.some(x=>!/^\d{1,3}$/.test(x)||Number(x)>255))throw Error('invalid A');const a=new Uint8Array(16),v=new DataView(a.buffer);v.setUint16(0,0xc00c);v.setUint16(2,1);v.setUint16(4,1);v.setUint32(6,r.ttl);v.setUint16(10,4);a.set(s.map(Number),12);return a;});
 const out=new Uint8Array(q.end+rows.length*16);out.set(b.slice(0,q.end));const v=new DataView(out.buffer);v.setUint16(2,0x8400|(v.getUint16(2)&0x0100)|rcode);v.setUint16(6,rows.length);rows.forEach((r,i)=>out.set(r,q.end+i*16));return out;
}