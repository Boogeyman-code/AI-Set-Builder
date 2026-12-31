import assert from 'node:assert/strict'
import {timeline,clock,m3u} from '../frontend/src/services/performance.js'
let cases=0
for(const minutes of [30,60,120,180,240,300,360]){
 for(let rate=25;rate<=60;rate++){
  const count=Math.ceil(minutes*rate/60)
  const tracks=Array.from({length:count+Math.ceil(count/5)},(_,i)=>({title:String(i),artist:'Test',path:'C:/Test/'+i+'.mp3'}))
  const rows=timeline({count,minutes,tracks})
  assert.equal(rows.reduce((sum,t)=>sum+t.play,0),minutes*60)
  assert.equal(rows[count-1].end,clock(minutes*60))
  assert.ok(rows.slice(count).every(t=>t.play===0))
  assert.ok(rows.slice(1,count).every((t,i)=>t.start===rows[i].end))
  assert.equal(m3u(rows.slice(0,count)).split('#EXTINF').length-1,count)
  cases++
 }
}
console.log(cases+' duration and rate combinations passed')
