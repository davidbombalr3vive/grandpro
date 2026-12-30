'use client'

import { useEffect, useRef, useState } from 'react'

type Voice = { name: string; voiceURI: string; rate: number; pitch: number }
type Project = { name: string; text: string }

const STYLES = [
  { label: 'Neutral', rate: 1, pitch: 1 },
  { label: 'Cheerful', rate: 1.1, pitch: 1.3 },
  { label: 'Calm', rate: 0.85, pitch: 0.9 },
  { label: 'Serious', rate: 0.95, pitch: 0.75 },
]

const field = 'rounded-lg border border-input bg-background px-3 py-2 text-base'
const button = 'rounded-lg border bg-card px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50'
const primary = 'rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50'

function useStored<T>(key: string) {
  const [items, setItems] = useState<T[]>([])
  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem(key) ?? '[]'))
    } catch {}
  }, [key])
  function save(next: T[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setItems(next)
      return true
    } catch {
      return false
    }
  }
  return [items, save] as const
}

function Saved<T extends { name: string }>({ title, items, onOpen, onDelete }: {
  title: string
  items: T[]
  onOpen: (item: T) => void
  onDelete: (name: string) => void
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      {items.length === 0 && <p className="text-sm text-muted-foreground">Nothing saved yet.</p>}
      {items.map((item) => (
        <div key={item.name} className="flex gap-2">
          <button className={`${button} flex-1 text-left`} onClick={() => onOpen(item)}>{item.name}</button>
          <button className={button} aria-label={`Delete ${item.name}`} onClick={() => onDelete(item.name)}>Delete</button>
        </div>
      ))}
    </section>
  )
}

export function Studio({ userId }: { userId: number }) {
  const [text, setText] = useState('')
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [voiceURI, setVoiceURI] = useState('')
  const [rate, setRate] = useState(1)
  const [pitch, setPitch] = useState(1)
  const [name, setName] = useState('')
  const [listening, setListening] = useState(false)
  const [notice, setNotice] = useState('')
  const recognition = useRef<any>(null)
  const [myVoices, saveVoices] = useStored<Voice>(`grandpro:${userId}:voices`)
  const [projects, saveProjects] = useStored<Project>(`grandpro:${userId}:projects`)

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setNotice('This browser cannot read text aloud.')
      return
    }
    const load = () => setVoices(window.speechSynthesis.getVoices())
    load()
    window.speechSynthesis.addEventListener('voiceschanged', load)
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', load)
      window.speechSynthesis.cancel()
      recognition.current?.abort()
    }
  }, [])

  function speak() {
    if (!('speechSynthesis' in window)) return
    const speech = new SpeechSynthesisUtterance(text)
    const voice = voices.find((v) => v.voiceURI === voiceURI)
    if (voice) {
      speech.voice = voice
      speech.lang = voice.lang
    }
    speech.rate = rate
    speech.pitch = pitch
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(speech)
  }

  function toggleListening() {
    if (listening) return recognition.current?.stop()
    const Recognition = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
    if (!Recognition) return setNotice('Transcription is not supported in this browser. Try Chrome.')
    const session = new Recognition()
    session.continuous = true
    session.onresult = (event: any) => {
      let heard = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) heard += event.results[i][0].transcript
      }
      if (heard) setText((current) => `${current} ${heard.trim()}`.trim())
    }
    session.onerror = () => setNotice('Transcription stopped. Check microphone permission.')
    session.onend = () => setListening(false)
    recognition.current = session
    setNotice('')
    session.start()
    setListening(true)
  }

  const report = (ok: boolean) => setNotice(ok ? 'Saved on this device.' : 'Could not save on this device.')

  return (
    <div className="flex flex-col gap-6">
      <textarea aria-label="Script" className={`${field} min-h-40`} placeholder="Type your script, or tap Transcribe and speak" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <button className={primary} onClick={speak} disabled={!text.trim()}>Play</button>
        <button className={button} onClick={() => window.speechSynthesis?.cancel()}>Stop</button>
        <button className={button} onClick={toggleListening}>{listening ? 'Stop transcribing' : 'Transcribe'}</button>
      </div>
      <select aria-label="Voice" className={field} value={voiceURI} onChange={(e) => setVoiceURI(e.target.value)}>
        <option value="">Default voice</option>
        {voices.map((v, i) => (
          <option key={`${v.voiceURI}-${i}`} value={v.voiceURI}>{v.name} ({v.lang})</option>
        ))}
      </select>
      <div className="flex flex-wrap gap-2">
        {STYLES.map((s) => (
          <button key={s.label} className={rate === s.rate && pitch === s.pitch ? primary : button} onClick={() => { setRate(s.rate); setPitch(s.pitch) }}>{s.label}</button>
        ))}
      </div>
      <label className="flex flex-col gap-1 text-sm">Speed {rate}
        <input type="range" min="0.5" max="1.5" step="0.05" value={rate} onChange={(e) => setRate(Number(e.target.value))} />
      </label>
      <label className="flex flex-col gap-1 text-sm">Pitch {pitch}
        <input type="range" min="0.5" max="1.5" step="0.05" value={pitch} onChange={(e) => setPitch(Number(e.target.value))} />
      </label>
      <div className="flex flex-wrap gap-2">
        <input aria-label="Name" className={`${field} flex-1`} placeholder="Name this voice or project" value={name} onChange={(e) => setName(e.target.value)} />
        <button className={button} disabled={!name.trim()} onClick={() => report(saveVoices([...myVoices.filter((v) => v.name !== name), { name, voiceURI, rate, pitch }]))}>Save voice</button>
        <button className={button} disabled={!name.trim() || !text.trim()} onClick={() => report(saveProjects([...projects.filter((p) => p.name !== name), { name, text }]))}>Save project</button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">{notice}</p>
      <Saved title="My voices" items={myVoices} onOpen={(v) => { setVoiceURI(v.voiceURI); setRate(v.rate); setPitch(v.pitch); setName(v.name) }} onDelete={(n) => saveVoices(myVoices.filter((v) => v.name !== n))} />
      <Saved title="Projects" items={projects} onOpen={(p) => { setText(p.text); setName(p.name) }} onDelete={(n) => saveProjects(projects.filter((p) => p.name !== n))} />
    </div>
  )
}
