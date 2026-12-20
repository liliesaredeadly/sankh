// The selected engine owns one session. Every callback is scoped to its
// session, so a late permission grant or network reply cannot resume a pause.
const noop = () => {}
const rate = 16000
const clipSeconds = s => s.prayerId === 'discover' ? 5 : 3

// Average the input samples in each output interval. Using a full clip keeps
// the sample boundaries aligned even at fractional ratios such as 44100/16000.
function wavClip(input, seconds) {
  const count = rate * seconds
  const ratio = input.length / count
  const wav = new DataView(new ArrayBuffer(44 + count * 2))
  const tag = (pos, name) => {
    for (let i = 0; i < name.length; i++) wav.setUint8(pos + i, name.charCodeAt(i))
  }
  tag(0, 'RIFF')
  wav.setUint32(4, wav.byteLength - 8, true)
  tag(8, 'WAVEfmt ')
  wav.setUint32(16, 16, true)
  wav.setUint16(20, 1, true) // PCM
  wav.setUint16(22, 1, true) // mono
  wav.setUint32(24, rate, true)
  wav.setUint32(28, rate * 2, true)
  wav.setUint16(32, 2, true)
  wav.setUint16(34, 16, true)
  tag(36, 'data')
  wav.setUint32(40, count * 2, true)
  let energy = 0
  let activeFrames = 0
  const frame = rate / 50 // 20 ms
  for (let i = 0; i < count; i++) {
    const begin = Math.floor(i * ratio)
    const end = Math.max(begin + 1, Math.floor((i + 1) * ratio))
    let sum = 0
    for (let k = begin; k < end; k++) sum += input[k]
    const value = Math.min(1, Math.max(-1, sum / (end - begin)))
    wav.setInt16(44 + 2 * i, Math.round(value * (value < 0 ? 32768 : 32767)), true)
    energy += value * value
    if ((i + 1) % frame === 0) {
      if (energy > frame * 0.003 ** 2) activeFrames++
      energy = 0
    }
  }
  // Ignore silence and very brief clicks. Require 100 ms above the floor.
  return activeFrames >= 5 ? new Blob([wav], {type:'audio/wav'}) : null
}

export class Listener {
  constructor({onTranscript = noop, onLevel = noop, onState = noop, onError = noop, onLine = noop,
    onNotice = noop, onDiscovery = noop, getLanguage = () => 'en'} = {}) {
    this.emit = {onTranscript, onLevel, onState, onError, onLine, onNotice, onDiscovery}
    this.getLanguage = getLanguage
    this.session = null
  }

  async start(prayerId, engine = 'browser', locale = 'hi-IN', lineCount = 4) {
    if (this.session) this.stop()
    const s = {prayerId, engine, locale, lineCount, misses:0, previous:[]}
    this.session = s
    this.emit.onState('starting')
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!navigator.mediaDevices?.getUserMedia) {
      return this.fail(s, 'Open the HTTPS link in your phone browser to use the microphone.')
    }
    if (engine !== 'gemini' && !Speech) {
      return this.fail(s, 'Speech recognition is unavailable here. Try Chrome or use manual controls.')
    }

    s.leave = () => { if (this.session === s) this.pause() }
    window.addEventListener('pagehide', s.leave)
    // Web Speech owns its microphone. A second capture can block it on phones.
    if (engine === 'browser') {
      try { this.recognize(s, Speech) }
      catch { this.fail(s, 'Speech recognition could not start. Try Gemini or use the arrows.') }
      return
    }
    try {
      const Audio = window.AudioContext || window.webkitAudioContext
      s.context = new Audio()
      s.context.resume().catch(noop)
    } catch { /* A missing level meter does not prevent recognition. */ }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {channelCount: 1, noiseSuppression: true, echoCancellation: true}
      })
      if (s !== this.session) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      s.stream = stream
      stream.getAudioTracks().forEach(track => {
        track.onended = () => this.fail(s, 'Microphone disconnected. Reconnect and start again.')
      })
      if (!s.context?.createScriptProcessor) {
        return this.fail(s, 'Audio clips are unavailable here. Try browser recognition or manual controls.')
      }
      this.record(s)
      this.emit.onState('listening')
    } catch (error) {
      const denied = ['NotAllowedError', 'SecurityError'].includes(error.name)
      this.fail(s, denied ? 'Allow microphone access in your browser and try again.'
        : 'Could not start recording. Check your microphone or use the line controls.')
    }
  }

  recognize(s, Speech) {
    const speech = new Speech()
    s.speech = speech
    speech.lang = s.locale
    speech.continuous = true
    speech.interimResults = true
    speech.onstart = () => {
      if (this.session === s) this.emit.onState('listening')
    }
    speech.onsoundstart = () => { if (this.session === s) this.emit.onLevel(.6) }
    speech.onsoundend = () => { if (this.session === s) this.emit.onLevel(0) }
    // Results before resultIndex are unchanged. Rebuild the suffix from that
    // list, so interim corrections replace speech instead of echoing it.
    let carry = '', latest = '', lastResult = 0, first = 0, finalized = false
    speech.onresult = event => {
      if (this.session !== s) return
      const now = Date.now()
      const start = event.resultIndex ?? 0
      if (lastResult && now - lastResult > 8000) {
        carry = ''
        first = start
      } else if (start === 0 && finalized && event.results.length === 1) {
        // Some mobile recognizers start a fresh list after each final result.
        carry = latest
      }
      lastResult = now
      finalized = event.results[event.results.length - 1]?.isFinal === true
      first = Math.min(first, start)
      let prefix = ''
      for (let i = start - 1; i >= first && prefix.length < 512; i--) {
        prefix = (event.results[i]?.[0]?.transcript || '') + ' ' + prefix
      }
      latest = (carry + ' ' + prefix).trim().slice(-512)
      for (let i = start; i < event.results.length && this.session === s; i++) {
        const text = event.results[i]?.[0]?.transcript?.trim()
        if (!text) continue
        latest = (latest + ' ' + text).trim().slice(-512)
        this.emit.onTranscript(latest)
      }
    }
    speech.onerror = event => {
      if (event.error === 'no-speech') return
      const reasons = {
        'network': 'Speech service offline. Check your connection or use manual controls.',
        'audio-capture': 'Microphone busy. Close other recording apps and try again.',
        'not-allowed': 'Allow microphone and speech recognition access, then try again.',
        'service-not-allowed': 'Speech recognition is blocked in this browser. Try Chrome.',
        'language-not-supported': 'This speech language is unavailable here. Choose another language or use manual controls.'
      }
      this.fail(s, reasons[event.error] || 'Speech recognition stopped. Tap the mic to try again.')
    }
    const begin = () => {
      if (this.session !== s) return
      s.started = Date.now()
      try { speech.start() }
      catch { this.fail(s, 'Speech recognition could not start. Tap the mic to retry.') }
    }
    // Mobile browsers may finish a recognition session after a short silence.
    speech.onend = () => {
      if (this.session !== s) return
      carry = latest
      finalized = false
      first = 0
      s.restarts = Date.now() - s.started < 750 ? (s.restarts || 0) + 1 : 0
      if (s.restarts >= 3) return this.fail(s, 'Speech recognition interrupted. Tap the mic to retry.')
      s.timer = setTimeout(begin, 220)
    }
    begin()
  }

  record(s) {
    const ctx = s.context
    s.input = ctx.createMediaStreamSource(s.stream)
    s.processor = ctx.createScriptProcessor(2048, 1, 1)
    const samples = new Float32Array(clipSeconds(s) * ctx.sampleRate)
    let offset = 0
    const watch = () => {
      clearTimeout(s.timer)
      s.timer = setTimeout(() => this.fail(s, 'Microphone interrupted. Tap the mic to restart.'), 6000)
    }
    s.processor.onaudioprocess = event => {
      if (s !== this.session) return
      watch()
      try {
        // The output stays silent. Never play the microphone back to the user.
        const block = event.inputBuffer.getChannelData(0)
        let sum = 0
        for (const sample of block) sum += sample * sample
        this.emit.onLevel(Math.min(1, Math.sqrt(sum / block.length) * 6))
        if (s !== this.session) return
        let pos = 0
        while (pos < block.length) {
          const seconds = clipSeconds(s)
          const length = Math.floor(seconds * ctx.sampleRate)
          if (offset < length) {
            const n = Math.min(block.length - pos, length - offset)
            samples.set(block.subarray(pos, pos + n), offset)
            pos += n
            offset += n
          }
          if (offset >= length) {
            const clip = wavClip(samples.subarray(0, length), seconds)
            // Switching to shorter clips can leave part of a phrase buffered.
            offset -= length
            if (offset) samples.copyWithin(0, length, length + offset)
            if (clip) this.upload(s, clip)
            else if (s.prayerId === 'discover') {
              s.previous = []
              s.queued = null
            }
          }
        }
      } catch { this.fail(s, 'Audio capture failed. Try browser recognition.') }
    }
    s.input.connect(s.processor)
    s.processor.connect(ctx.destination)
    watch()
  }

  // Keep the same stream and audio graph once the reader has a local match.
  followSelected() {
    const s = this.session
    if (s?.prayerId !== 'discover' || s.engine !== 'gemini') return
    s.prayerId = 'identify'
    s.previous = []
    s.misses = 0
    s.controller?.abort()
  }

  async upload(s, clip) {
    // Keep only the newest waiting clip if the service falls behind.
    if (s.controller) { s.queued = clip; return }
    const controller = new AbortController()
    s.controller = controller
    const {prayerId, previous} = s
    const discover = prayerId === 'discover'
    const stale = () => s !== this.session || prayerId !== s.prayerId
    const timer = setTimeout(() => controller.abort(), discover ? 20000 : 13000)
    try {
      const audio = await new Promise((resolve,reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result.split(',')[1])
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(clip)
      })
      if (stale()) return
      this.emit.onNotice('Listening · Matching audio…')
      const body = {audio, mimeType:clip.type, prayerId}
      if (discover) {
        body.lang = this.getLanguage()
        if (previous.length) body.previous = previous.join(' ').slice(-480)
      }
      const response = await fetch('/api/listen', {
        method:'POST', headers:{'Content-Type':'application/json'}, signal:controller.signal,
        body:JSON.stringify(body)
      })
      if (stale()) return
      if (!response.ok) {
        if (response.status >= 500 && ++s.misses < 3) {
          this.emit.onNotice('Missed a clip · Listening for the next line…')
          return
        }
        const reason = response.status === 429 ? 'Gemini is busy. Try browser recognition.'
          : response.status === 401 ? 'Sign in to use Gemini or try browser recognition.'
          : 'Gemini is unavailable. Try browser recognition or manual controls.'
        return this.fail(s, reason)
      }
      const result = await response.json()
      if (stale()) return
      const {index, transcript} = result
      if (discover) {
        if (!['identified','uncertain','none'].includes(result.status) ||
            !['transcript','title','explanation','tradition','language'].every(key => typeof result[key] === 'string')) {
          throw Error('Invalid discovery response')
        }
        s.misses = 0
        // A silent clip replaces previous, so a slow reply cannot carry old
        // words over a gap. Only heard words may become context for a clip.
        if (previous === s.previous) {
          if (result.status === 'none' || !transcript.trim()) s.previous = []
          else s.previous = [...previous.slice(-1), transcript.trim().slice(-480)]
        }
        this.emit.onDiscovery(result)
        return
      }
      s.misses = 0
      if (s.prayerId === 'identify' && typeof transcript === 'string' && transcript.trim()) {
        this.emit.onTranscript(transcript.trim().slice(-512))
      } else if (Number.isInteger(index) && index >= 0 && index < s.lineCount) {
        this.emit.onLine(index)
      } else {
        this.emit.onNotice('Listening · No clear match yet')
      }
    } catch {
      if (stale()) return
      if (++s.misses < 3) return this.emit.onNotice('Connection interrupted · Trying the next clip…')
      this.fail(s, 'Audio could not be matched. Check your connection or try browser recognition.')
    } finally {
      clearTimeout(timer)
      s.controller = null
      if (this.session === s && s.queued) {
        const next = s.queued
        s.queued = null
        this.upload(s, next)
      }
    }
  }

  fail(s, message) {
    if (s !== this.session) return
    this.stop()
    this.emit.onError(message)
  }

  pause() { this.release('paused') }
  stop() { this.release('idle') }

  release(state) {
    const s = this.session
    this.session = null
    if (s) {
      window.removeEventListener('pagehide', s.leave)
      clearTimeout(s.timer)

      s.controller?.abort()
      s.queued = null
      s.previous = []
      try { s.speech?.abort() } catch {}
      if (s.processor) {
        s.processor.onaudioprocess = null
        s.processor.disconnect()
      }
      s.stream?.getTracks().forEach(track => { track.onended = null; track.stop() })
      s.input?.disconnect()
      s.context?.close().catch(noop)
    }
    this.emit.onLevel(0)
    this.emit.onState(state)
  }
}
