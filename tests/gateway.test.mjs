import test from 'node:test';import assert from 'node:assert/strict';import {approvedOrigin,destination} from '../apps/gateway/public.mjs';
test('approved HTTPS',()=>assert.equal(approvedOrigin('https://demo.vercel.app/'),'https://demo.vercel.app/'));
test('reject unsafe destinations',()=>{for(const u of ['http://demo.vercel.app/','https://demo.vercel.app.evil.invalid/','https://127.0.0.1/','https://user@demo.vercel.app/','https://demo.vercel.app/?token=x','https://demo.vercel.app:8443/'])assert.equal(approvedOrigin(u),null)});
test('HTML escaping',()=>assert.ok(!destination('<script>',null).includes('<script>')));
test('no automatic redirect',()=>assert.match(destination('api.mahquantum.ahi','https://demo.vercel.app/'),/Continue to HTTPS destination/));
