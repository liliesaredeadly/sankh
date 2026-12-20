import test from 'node:test'
import assert from 'node:assert/strict'
import {contextFor} from '../server/explore-catalog.mjs'
import {catalog as originals, byId} from '../src/live/catalog.ts'

const ids = query => contextFor(query).hits.map(hit => hit.id)

test('discovery includes a compact, sourced catalog and excludes user content', () => {
  const question = 'How do I bake a blueberry pie in Tamil?'
  const context = contextFor(question)
  assert.equal(context.catalog.length,49)
  assert.deepEqual(context.catalog.map(row => row.id),originals.map(row => row.id))
  for (const row of context.catalog) {
    assert.ok(row.title && row.tradition && row.edition && row.note && row.opening,row.id)
    assert.equal(row.lang,byId.get(row.id).lang || 'sa')
    assert.ok(!('lines' in row))
  }
  assert.deepEqual(context.hits,[])
  assert.ok(!JSON.stringify(context).includes(question))
})

test('Gita references include the entire numbered verse at its one-based cue', () => {
  for (const query of ['18.66','BG 18:66','Explain भगवद्गीता १८.६६ in Tamil',
    'श्रीमद्भगवद्गीता के अध्याय १८ का श्लोक ६६','Explain 18.66 of the Bhagavad Gita',
    'গীতা ১৮/৬৬','பகவத் கீதை ௧௮.௬௬','Gītā chapter 18, verse 66',
    'What does verse 66 of chapter 18 of the Bhagavad Gita mean?']) {
    const {refs,hits} = contextFor(query)
    assert.deepEqual(refs,[{chapter:18,verse:66}],query)
    assert.equal(hits.length,1)
    assert.equal(hits[0].id,'gita-chapter-18')
    assert.equal(hits[0].line,133)
    assert.deepEqual(hits[0].lines,byId.get(hits[0].id).lines.filter(c => c.verse===66)
      .map(c => [c.sa,c.roman,c.en,c.verse]))
  }
  const {hits} = contextFor('Compare Gita 11.32 and 2.47 with Gita 11.32')
  assert.deepEqual(hits.map(h => h.lines.length),[5,2])
})

test('invalid and unrelated references never turn into a different Gita passage', () => {
  const invalid = contextFor('Explain Gita 19.99')
  assert.deepEqual(invalid.refs,[{chapter:19,verse:99}])
  assert.deepEqual(invalid.hits,[])
  for (const text of ['John 3:16','Rigveda 3.62.10','Devi Mahatmyam 11.10',
    'Ashtavakra Gita 2.47','Chaitanya Charitamrita 17.22']) {
    const {refs,hits} = contextFor(text)
    assert.deepEqual(refs,[],text)
    assert.ok(hits.every(hit => !hit.id.startsWith('gita-')),text)
  }
})

test('native and romanized phrases inside questions resolve to original lines and retain variants', () => {
  for (const question of ['Explain sarva dharman parityajya in Tamil','Why is मामेकं शरणं व्रज important?']) {
    const [hit] = contextFor(question).hits
    assert.equal(hit.id,'gita-chapter-18')
    assert.equal(hit.line,133)
    assert.equal(hit.lines.length,2)
  }
  assert.deepEqual(ids('What does भर्गो देवस्य धीमहि mean?').sort(), ['gayatri','savitr-3-62-10'])
  assert.deepEqual(ids('What is Hare Rama Hare Rama?').sort(), ['hare-krishna','hare-rama'])
  assert.equal(ids('Explain the Tiruppavai in Gujarati')[0],'tiruppavai-1')
  assert.equal(ids('Explain Gita chapter 18')[0],'gita-chapter-18')
  assert.equal(ids('Please explain Narsinh Mehta in Hindi')[0],'vaishnav-jan-to')
  assert.equal(ids('What does তুকারাম refer to?')[0],'sundar-te-dhyan')
  const [hit] = contextFor('What does मंगल भवन अमंगल हारी mean?').hits
  assert.equal(hit.id,'mangal-bhavan')
  assert.equal(hit.line,3)
  assert.deepEqual(hit.lines[0].slice(0,2),['मंगल भवन अमंगल हारी।','Maṅgal bhavan amaṅgal hārī'])
})

test('long inputs retain trailing phrases and references while limiting passages', () => {
  const prefix = 'A longer question about a song. '.repeat(380)
  const tail = text => prefix.slice(0,11999-text.length) + ' ' + text
  assert.equal(ids(tail('Why sing yadaa yada hi dharmasya?'))[0],'gita-chapter-4')
  assert.deepEqual(contextFor(tail('Explain Gita 2:47')).refs,[{chapter:2,verse:47}])
  const many = contextFor('Gita 1.1, 2.2, 3.3, 4.4, 5.5, 6.6, 7.7, 8.8, 9.9, 10.10')
  assert.equal(many.hits.length,8)
  assert.equal(many.refs.length,8)
  assert.ok(many.hits.every(hit => hit.lines.length <= 5))
})
