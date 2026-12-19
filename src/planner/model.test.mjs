import test from 'node:test'
import assert from 'node:assert/strict'
import { keys, materials, matching, pujas, recipe, summary } from './model.ts'

const make = (puja='satyanarayana',region='bengali',people=5) =>
  ({puja,region,people,status:{},prices:{},custom:[]})

test('recognizes each translated name and preserves ambiguous queries',()=>{
  for (const key of keys)
    for (const name of Object.values(pujas[key].name)) assert.deepEqual(matching(name),[key])
  assert.deepEqual(matching('Satyanarayana Puja at my home.'),['satyanarayana'])
  assert.deepEqual(matching('गणेश और लक्ष्मी पूजा').sort(),['ganesh','lakshmi'])
  assert.deepEqual(matching('গণেশ ও লক্ষ্মী পুজো').sort(),['ganesh','lakshmi'])
  assert.deepEqual(matching('unlisted ceremony'),[])
})

test('all regional plans have distinct ingredients, unique items, translated quantities and accurate estimates',()=>{
  for (const key of keys) {
    assert.notDeepEqual(recipe(make(key,'north')),recipe(make(key,'bengali')))
    for (const region of ['bengali','north']) {
      for (const people of [1,2,5,10,500]) {
        const plan=make(key,region,people)
        const items=materials(plan)
        assert.equal(new Set(items.map(i=>i.id)).size,items.length)
        assert.ok(items.every(i=>['en','hi','bn'].every(lang=>i.quantity[lang]?.length && i.name[lang]?.length)))
        assert.equal(summary(plan).estimate,items.reduce((sum,i)=>sum+i.price,0))
      }
    }
  }
})

test('recipe ingredients scale but ritual items stay fixed',()=>{
  const amount=item=>parseFloat(item.quantity.en.replaceAll(',',''))
  for (const key of keys) for (const region of ['bengali','north']) {
    const small=materials(make(key,region,4)), large=materials(make(key,region,8))
    small.forEach((item,index)=>{
      const ratio=item.category==='recipe'?2:1
      assert.equal(amount(item)*ratio,amount(large[index]))
    })
  }
})

test('shopping distinguishes bought, at home, skipped, zero-price and custom items',()=>{
  const plan=make()
  const before=summary(plan)
  plan.status={flowers:'bought',garland:'home',bell:'skip'}
  plan.prices={flowers:'12.50',garland:'80',bell:'20',fruit:'0',custom:'35'}
  plan.custom=[{id:'custom',name:'Other',quantity:'1'}]
  const after=summary(plan)
  assert.equal(after.done,2)
  assert.equal(after.total,before.total)
  assert.equal(after.paid,12.50)
  assert.equal(after.estimate,before.estimate-50-60-150-100+12.50+35)
  assert.equal(after.estimate,after.paid+after.pending)
})
