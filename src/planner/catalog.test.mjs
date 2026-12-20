import test from 'node:test'
import assert from 'node:assert/strict'
import { langCodes } from '../languages.ts'
import { keys, matching, materials, pujas, recipe, regionKeys, regionalNote, traditions } from './model.ts'
import { stages } from './stages.ts'

const plan = (puja,region) => ({puja,region,people:4,status:{},prices:{},custom:[]})

test('the puja catalog, traditions and short ritual directions have local language text',()=>{
  assert.equal(langCodes.length,23)
  assert.ok(keys.length>=12 && regionKeys.length>=12)
  for (const code of langCodes.filter(code=>code!=='en')) {
    for (const key of keys) {
      assert.ok(pujas[key].name[code] && pujas[key].name[code]!==pujas[key].name.en)
    }
    for (const key of regionKeys) {
      assert.ok(traditions[key][code] && traditions[key][code]!==traditions[key].en)
    }
    for (const step of stages(plan('satyanarayana','bengali'))) {
      assert.ok(step.title[code] && step.title[code]!==step.title.en,code+' '+step.title.en)
      assert.ok(step.summary[code] && step.summary[code]!==step.summary.en,code+' '+step.summary.en)
    }
  }
})

test('every puja and tradition combination has a guide, a recipe and a compatible shopping list',()=>{
  for (const puja of keys) {
    const customs = new Set()
    for (const region of regionKeys) {
      const p=plan(puja,region)
      const items=materials(p)
      const ids=new Set(items.map(i=>i.id))
      assert.equal(ids.size,items.length)
      assert.ok(items.every(i=>langCodes.every(code=>i.name[code] && i.quantity[code])))
      const dish=recipe(p)
      assert.ok(dish.steps.length>=2)
      assert.ok(dish.ingredients.every(i=>ids.has(i.id)))
      const steps=stages(p)
      assert.ok(steps.length>=7)
      assert.ok(steps.every(step=>step.items.every(id=>ids.has(id))))
      assert.equal(steps[1].body.en, regionalNote(puja,region).en)
      assert.equal(steps[3].body.en, pujas[puja].offering.en)
      assert.equal(steps.some(step=>step.prayer),Boolean(pujas[puja].shloka))
      customs.add(steps[1].body.en)
    }
    assert.equal(customs.size,regionKeys.length)
  }
})

test('native names, festival aliases and family supplies work independently of language',()=>{
  assert.deepEqual(matching('விநாயகர்'),['ganesh'])
  assert.deepEqual(matching('જગન્નાથ'),['jagannath'])
  assert.deepEqual(matching('ಶಿವ ಪೂಜೆ'),['shiva'])
  assert.deepEqual(matching('राम और कृष्ण पूजा'),['rama','krishna'])
  assert.deepEqual(matching('Janmashtami'),['krishna'])
  assert.equal(recipe(plan('rama','telugu')).title.en,'Panakam')
  assert.equal(recipe(plan('ganesh','marathi')).ingredients[0].name.en,'Modak')
  const family=plan('durga','family')
  family.custom=[{id:'custom',name:'Water',quantity:'2 bottles'}]
  assert.ok(stages(family)[1].items.includes('custom'))
  const custom=materials(family).at(-1)
  for(const code of langCodes) {
    assert.equal(custom.name[code],'Water')
    assert.equal(custom.quantity[code],'2 bottles')
  }
})
