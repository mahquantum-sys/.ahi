// DNS wire-format subset: A, AAAA, TXT. No public recursion.
export function rdata(type,value){
 if(typeof value!=='string')throw Error('value');
 if(type===1){const s=value.split('.');if(s.length!==4||s.some(x=>!/^(0|[1-9]\d{0,2})$/.test(x)||+x>255))throw Error('IPv4');return Uint8Array.from(s.map(Number));}
 if(type===28){if(!/^[0-9a-f:]+$/i.test(value))throw Error('IPv6');const halves=value.split('::');if(halves.length>2)throw Error('IPv6');const left=halves[0]?halves[0].split(':'):[],right=halves[1]?halves[1].split(':'):[];const n=8-left.length-right.length;if((halves.length===1&&n!==0)||(halves.length===2&&n<1)||[...left,...right].some(x=>!/^[0-9a-f]{1,4}$/i.test(x)))throw Error('IPv6');const words=[...left,...Array(n).fill('0'),...right];const a=new Uint8Array(16),v=new DataView(a.buffer);words.forEach((x,i)=>v.setUint16(i*2,parseInt(x,16)));return a;}
 if(type===16){const x=new TextEncoder().encode(value);if(!x.length||x.length>255)throw Error('TXT length');return Uint8Array.from([x.length,...x]);}
 throw Error('unsupported type');
}
export function parse(b){
 if(b.length<17||b.length>4096)throw Error('size');const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if((v.getUint16(2)&0xf800)||v.getUint16(4)!==1||v.getUint16(6)||v.getUint16(8)||v.getUint16(10)>1)throw Error('header');
 let p=12,labels=[];while(p<b.length){const n=b[p++];if(!n)break;if(n>63||p+n>b.length)throw Error('label');const s=String.fromCharCode(...b.slice(p,p+n));if(!/^[a-z0-9_-]+$/i.test(s))throw Error('label');labels.push(s.toLowerCase());p+=n;}
 if(p+4>b.length||p>267||v.getUint16(p+2)!==1)throw Error('question');const end=p+4;
 if(v.getUint16(10)===1){if(end+11>b.length||b[end]!==0||v.getUint16(end+1)!==41||b[end+6]!==0||end+11+v.getUint16(end+9)!==b.length)throw Error('OPT');}else if(end!==b.length)throw Error('trailing data');
 return {name:labels.join('.'),type:v.getUint16(p),end};
}
export function answer(b,q,rcode,records=[]){
 const rows=records.map(r=>{const type=r.type??q.type,data=rdata(type,r.value),a=new Uint8Array(12+data.length),v=new DataView(a.buffer);v.setUint16(0,0xc00c);v.setUint16(2,type);v.setUint16(4,1);v.setUint32(6,r.ttl);v.setUint16(10,data.length);a.set(data,12);return a;});
 const out=new Uint8Array(q.end+rows.reduce((n,x)=>n+x.length,0));out.set(b.slice(0,q.end));const v=new DataView(out.buffer);v.setUint16(2,0x8000|(rcode===5?0:0x0400)|(v.getUint16(2)&0x0100)|rcode);v.setUint16(6,rows.length);v.setUint16(10,0);let p=q.end;for(const r of rows){out.set(r,p);p+=r.length;}return out;
}