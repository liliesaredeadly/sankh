import { useCallback, useEffect, useRef, useState } from 'react'
import { useApp } from '../shared'
import type { Prayer } from './library'

function findVoice() {
  if (!('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window)) return
  const voices = window.speechSynthesis.getVoices()
  return voices.find(voice => /^sa($|[-_])/i.test(voice.lang)) ??
    voices.find(voice => /^hi($|[-_])/i.test(voice.lang))
}

export function useReadingVoice(prayer: Prayer) {
  const { t, toast } = useApp()
  const [voice, setVoice] = useState(findVoice)
  const [active, setActive] = useState<number | null>(null)
  const current = useRef<SpeechSynthesisUtterance | null>(null)
  const stop = useCallback(() => {
    if (current.current) {
      current.current = null
      window.speechSynthesis.cancel()
    }
    setActive(null)
  }, [])
  useEffect(() => {
    const update = () => setVoice(findVoice())
    update()
    window.speechSynthesis?.addEventListener('voiceschanged', update)
    return () => {
      window.speechSynthesis?.removeEventListener('voiceschanged', update)
      stop()
    }
  }, [stop, prayer.id])

  function speak(index: number) {
    stop()
    if (!voice || index === active) return
    const text = (index === -1 ? prayer.lines : [prayer.lines[index]])
      .map(line => line.sa.replace(/ॐ/g, 'ओम्').replace(/[।॥०-९]/g, '').trim())
      .join('। ')
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.voice = voice
    utterance.lang = voice.lang
    utterance.rate = 0.78
    utterance.onend = () => {
      if (current.current === utterance) {
        current.current = null
        setActive(null)
      }
    }
    utterance.onerror = () => {
      if (current.current !== utterance) return
      stop()
      toast(t('Audio failed. Try again or use the pronunciation notes.', 'आवाज़ नहीं चली। फिर प्रयास करें या उच्चारण के निर्देश देखें।', 'অডিও চালানো যায়নি। আবার চেষ্টা করুন বা উচ্চারণের নির্দেশ পড়ুন।'))
    }
    current.current = utterance
    setActive(index)
    window.speechSynthesis.speak(utterance)
  }

  return { voice, active, speak, stop }
}
