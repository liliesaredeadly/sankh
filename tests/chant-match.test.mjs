import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog, byId} from '../src/live/catalog.ts'
import {foldTamil, matchLine, sounds} from '../src/live/match.js'
import {Listener} from '../src/live/listener.js'

const ganesh = byId.get('vakratunda').lines
const gayatri = byId.get('gayatri').lines

test('all catalog cues follow the chant in isolation and with previous lines', () => {
  for (const {id, lines} of catalog) {
    let transcript = ''
    lines.forEach((line, i) => {
      transcript = (transcript + ' ' + line.sa).slice(-512)
      for (const text of [line.sa, line.roman, transcript]) {
        if (!text) continue
        const result = matchLine(text, lines, i - 1)
        assert.equal(result.index, i, id + ' · ' + i + ' · ' + text)
        assert.ok(result.score > 0 && result.score <= 1)
      }
    })
  }
})

test('normalizes Indic scripts, IAST and everyday transliteration for matching', () => {
  const opening = sounds('Vakratuṇḍa mahākāya')
  for (const text of [
    'वक्रतुंड महाकाय', 'বক্রতুণ্ড মহাকায়', 'వక్రతుండ మహాకాయ', 'ವಕ್ರತುಂಡ ಮಹಾಕಾಯ',
    'વક્રતુણ્ડ મહાકાય', 'വക്രതുണ്ഡ മഹാകായ', 'ବକ୍ରତୁଣ୍ଡ ମହାକାୟ', 'Vakra Tunda Mahaa Kaaya',
  ]) assert.equal(sounds(text), opening, text)
  assert.equal(sounds('ওঁ ভূর্ভুবঃ স্বঃ'), sounds('Oṃ bhūr bhuvaḥ svaḥ'))
  assert.equal(sounds('Mṛtyor mukṣīya māmṛtāt'), sounds('mrityor muksheeya maamritaat'))
  assert.equal(sounds('नमोऽस्तुते'), sounds('namo’stu te'))
  assert.equal(foldTamil(sounds('பர்கோ தேவஸ்ய தீமஹி')), foldTamil(sounds('Bhargo devasya dhīmahi')))
  assert.equal(matchLine('வக்ரதுண்ட மஹாகாய', ganesh).index, 0)
  assert.equal(matchLine('சூர்யகோடி சமப்ரப', ganesh).index, 1)
  assert.equal(matchLine('பர்கோ தேவஸ்ய தீமஹி', gayatri).index, 2)
  assert.equal(matchLine('ధియో యో నః ప్రచోదయాత్', gayatri).index, 3)
  const personal = [{sa:'ایک الگ دعا'}, {sa:'میرے دل کی آواز'}]
  assert.equal(matchLine('میرے دِل کی آواز', personal).index, 1)
  assert.equal(matchLine('کچھ اور الفاظ', personal).index, -1)
})

test('uses the latest clear phrase and can resume inside a compound', () => {
  const long = [{sa:'नमः शिवाय'}, {roman:'sahasraśīrṣāpuruṣaḥsahasrākṣaḥsahasrapāt'}]
  assert.equal(matchLine('purusha sahasraaksha', long).index, 1)
  assert.equal(matchLine('vakratunda mahakaya su', ganesh, 0).index, 0)
  assert.equal(matchLine('vakratunda mahakaya surya koti', ganesh, 0).index, 1)
  assert.equal(matchLine('tat savitur varenyam bhargo devasya', gayatri, 1).index, 2)
  assert.equal(matchLine('भर्गो देवस्य धीमहि अ', gayatri).index, 2)
  assert.equal(matchLine('vakratunda mahakaya hello there', ganesh, 0).index, -1)
})

test('resolves identical refrains by sequence and leaves ambiguous fragments alone', () => {
  const lines = [{sa:'राम् राम् जय राजा राम्'}, {sa:'हरे कृष्ण हरे कृष्ण'},
    {sa:'राम् राम् जय सीता राम्'}, {sa:'हरे कृष्ण हरे कृष्ण'}]
  assert.equal(matchLine(lines[3].sa, lines, 2).index, 3)
  assert.equal(matchLine(lines[3].sa, lines, 3).index, 3)
  assert.equal(matchLine('राम् राम् जय', lines, 1).index, -1)
  assert.equal(matchLine('हरे हरे', byId.get('hare-rama').lines).index, -1)
  assert.equal(matchLine('sarve', byId.get('sarve').lines).index, -1)
  for (const {id, lines: cues} of catalog) {
    for (const text of ['', 'ॐ', 'om om om', '!!! 42', 'testing the mic', 'anything at all', 'abracadabra']) {
      assert.equal(matchLine(text, cues, 0).index, -1, id + ' · ' + text)
    }
  }
})

function mockGlobals(t, objects) {
  for (const [key, value] of Object.entries(objects)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, {value, configurable:true})
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key])
  }
}

test('browser speech joins split results, replaces interim text and resets between sessions', async t => {
  let speech
  class SpeechRecognition {
    start() { speech = this; this.onstart() }
    abort() {}
  }
  mockGlobals(t, {
    window:{SpeechRecognition, addEventListener() {}, removeEventListener() {}},
    navigator:{mediaDevices:{getUserMedia:() => assert.fail('The browser owns the microphone')}},
  })
  const heard = []
  const listener = new Listener({onTranscript:text => heard.push(text)})
  const result = (transcript, isFinal = false) => Object.assign([{transcript}], {isFinal})
  await listener.start('gayatri', 'browser', 'bn-IN')
  assert.equal(speech.lang, 'bn-IN')
  const first = result('তৎ', true)
  speech.onresult({resultIndex:0, results:[first, result('স')]})
  speech.onresult({resultIndex:1, results:[first, result('সবিতুর্বরেণ্যং', true)]})
  assert.equal(heard.at(-1), 'তৎ সবিতুর্বরেণ্যং')
  assert.equal(matchLine(heard.at(-1), gayatri).index, 1)
  speech.onresult({resultIndex:0, results:[result('ভর্গো দেবস্য', true)]})
  assert.equal(matchLine(heard.at(-1), gayatri).index, 2)
  const before = heard.length
  listener.pause()
  speech.onresult({resultIndex:0, results:[result('late')]})
  assert.equal(heard.length, before)
  await listener.start('vakratunda')
  assert.equal(speech.lang, 'hi-IN')
  speech.onresult({resultIndex:0, results:[result('वक्र')]})
  assert.equal(heard.at(-1), 'वक्र')
  listener.stop()
})

test('Gemini bounds the line index by the selected text and forwards only identify transcripts', async t => {
  const stream = {getAudioTracks:() => [], getTracks:() => []}
  const node = {connect() {}, disconnect() {}}
  class AudioContext {
    sampleRate = 16000
    async resume() {}
    async close() {}
    createMediaStreamSource() { return node }
    createScriptProcessor() { return node }
  }
  class FileReader {
    readAsDataURL() { this.result = 'data:audio/wav;base64,YQ=='; this.onload() }
  }
  const replies = [{index:6}, {index:7}, {index:-1}, {transcript:'unexpected'}, {transcript:'  tat savitur  '}]
  mockGlobals(t, {
    window:{AudioContext, addEventListener() {}, removeEventListener() {}},
    navigator:{mediaDevices:{getUserMedia:async () => stream}},
    FileReader, fetch:async () => ({ok:true, json:async () => replies.shift()}),
  })
  const lines = [], texts = []
  const listener = new Listener({onLine:i => lines.push(i), onTranscript:text => texts.push(text)})
  const upload = () => listener.upload(listener.session, {type:'audio/wav'})
  try {
    await listener.start('hymn', 'gemini', 'ta-IN', 7)
    for (let i = 0; i < 4; i++) await upload()
    assert.deepEqual(lines, [6])
    assert.deepEqual(texts, [])
    await listener.start('identify', 'gemini')
    await upload()
    assert.deepEqual(texts, ['tat savitur'])
  } finally { listener.stop() }
})
