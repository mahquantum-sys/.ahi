import test from 'node:test';import assert from 'node:assert/strict';import {parse,answer} from '../packages/dns-protocol/index.mjs';
const b=Uint8Array.from([0,1,1,0,0,1,0,0,0,0,0,0,10,...Buffer.from('mahquantum'),3,97,104,105,0,0,1,0,1]);
test('parse private name',()=>assert.equal(parse(b).name,'mahquantum.ahi'));
test('A record wire response',()=>{const r=answer(b,parse(b),0,[{value:'192.0.2.1',ttl:60}]);assert.equal(r[7],1);assert.deepEqual([...r.slice(-4)],[192,0,2,1]);});
test('NXDOMAIN',()=>assert.equal(answer(b,parse(b),3)[3]&15,3));
test('NODATA',()=>assert.equal(answer(b,parse(b),0)[7],0));
test('reject malformed',()=>assert.throws(()=>parse(b.slice(0,15))));
