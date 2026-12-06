import test from 'node:test';import assert from 'node:assert/strict';import {approvedOrigin,destination} from '../apps/gateway/public.mjs';
test('approved HTTPS',()=>assert.equal(approvedOrigin('https://demo.vercel.app/'),'https://demo.vercel.app/'));
test('reject unsafe destinations',()=>{for(const u of ['http://demo.vercel.app/','https://demo.vercel.app.evil.invalid/','https://127.0.0.1/','https://user@demo.vercel.app/','https://demo.vercel.app/?token=x','https://demo.vercel.app:8443/'])assert.equal(approvedOrigin(u),null)});
test('HTML escaping',()=>assert.ok(!destination('<script>',null).includes('<script>')));
test('no automatic redirect',()=>assert.match(destination('api.mahquantum.ahi','https://demo.vercel.app/'),/Continue to HTTPS destination/));

import {localRoute} from '../apps/gateway/public.mjs';
import worker from '../services/registry/worker.mjs';
const base='https://ahi-network.mahquantum-c4c.workers.dev';
const envFor=origin=>({DB:{prepare:()=>({bind:()=>({first:async()=>origin?{origin}:null})})}});
const lookup=origin=>worker.fetch(new Request(base+'/open?name=api.mahquantum.ahi'),envFor(origin));
test('only fixed first-party routes render directly',()=>{for(const path of ['/','/health','/control'])assert.equal(localRoute(base+path),path);for(const u of [base+'/api/domains',base+'/open',base+'/health?x=1','https://other.workers.dev/health',base+'.evil.invalid/health'])assert.equal(localRoute(u),null)});
test('health alias returns same content without redirect',async()=>{const r=await lookup(base+'/health');assert.equal(r.status,200);assert.equal(r.headers.get('location'),null);const direct=await worker.fetch(new Request(base+'/health'),envFor(null));assert.deepEqual(await r.json(),await direct.json())});
test('control and home display original HTML without redirect',async()=>{for(const path of ['/control','/']){const r=await lookup(base+path);assert.equal(r.status,200);assert.equal(r.headers.get('location'),null);assert.equal(await r.text(),await (await worker.fetch(new Request(base+path),envFor(null))).text())}});
test('external destination remains explicit link and absent mapping is 404',async()=>{const r=await lookup('https://example.workers.dev/health');assert.match(await r.text(),/Continue to HTTPS destination/);assert.equal((await lookup(null)).status,404)});
