import {test} from 'node:test'
import assert from 'node:assert/strict'
import {clahe,metrics,matchHistogram} from '../src/models/enhancement.js'
const pixels=Uint8Array.of(0,0,255,255)
test('metrics on an equally split black and white image',()=>{
 const m=metrics(pixels)
 assert.equal(m.mean,127.5)
 assert.equal(m.contrast,127.5)
 assert.equal(m.entropy,1)
})
test('matching follows the reference CDF',()=>{
 assert.deepEqual(matchHistogram(pixels,Uint8Array.of(40,40,80,80)),Uint8Array.of(40,40,80,80))
 assert.deepEqual(matchHistogram(pixels,pixels),pixels)
})
test('CLAHE maps the single tile CDF and preserves input',()=>{
 assert.deepEqual(clahe(pixels,2,2,1,256),Uint8Array.of(128,128,255,255))
 assert.deepEqual(pixels,Uint8Array.of(0,0,255,255))
})
test('nondivisible dimensions and oversized grids produce a uniform result for constant input',()=>{
 const input=new Uint8Array(35).fill(72)
 for(const grid of [2,8,16]){
 const out=clahe(input,7,5,grid,2)
 assert.equal(out.length,35)
 assert.equal(new Set(out).size,1)
 }
})
