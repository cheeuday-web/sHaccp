import { useEffect, useRef, useState } from 'react'
import apiClient from '../../api/apiClient'
import styles from './ChatWidget.module.css'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface ChatWidgetProps {
  actions?: Record<string, (payload: Record<string, unknown>) => void>
}

interface SpeechRecognitionResultLike {
  [index: number]: { transcript: string }
}
interface SpeechRecognitionEventLike extends Event {
  resultIndex: number
  results: { length: number; [index: number]: SpeechRecognitionResultLike }
}
interface SpeechRecognitionLike extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
}

export default function ChatWidget({ actions }: ChatWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [open, setOpen] = useState(true)
  const [listening, setListening] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, sending])

  useEffect(() => () => { recognitionRef.current?.stop() }, [])

  const handleSend = async () => {
    const text = input.trim()
    if (!text || sending) return
    const next = [...messages, { role: 'user', content: text } as ChatMessage]
    setMessages(next)
    setInput('')
    setSending(true)
    try {
      const res = await apiClient.post('/chat/send', { messages: next }, { timeout: 120000 })
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.content }])
      const action = res.data.action as string | null
      if (action && actions?.[action]) actions[action](res.data.params ?? {})
    } catch (e) {
      console.error('채팅 오류', e)
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
      setMessages(prev => [...prev, { role: 'assistant', content: msg || '오류가 발생했습니다. 잠시 후 다시 시도해주세요.' }])
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleMicClick = () => {
    if (listening) {
      recognitionRef.current?.stop()
      return
    }
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Ctor) {
      alert('이 브라우저는 음성 인식을 지원하지 않습니다. Chrome을 사용해주세요.')
      return
    }
    const recognition = new Ctor()
    recognition.lang = 'ko-KR'
    recognition.continuous = false
    recognition.interimResults = true
    recognition.onresult = (event) => {
      let text = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript
      }
      setInput(text)
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)
    recognitionRef.current = recognition
    recognition.start()
    setListening(true)
  }

  if (!open) {
    return (
      <button className={styles.launcherBtn} onClick={() => setOpen(true)} title="AI 어시스턴트 열기">
        &#128172;
      </button>
    )
  }

  return (
    <div className={styles.chatWrap}>
      <div className={styles.chatHeader}>
        <span>AI 어시스턴트</span>
        <button className={styles.hideBtn} onClick={() => setOpen(false)} title="숨기기">&#10005;</button>
      </div>
      <div className={styles.chatMessages} ref={listRef}>
        {messages.length === 0 && <div className={styles.chatEmpty}>무엇을 도와드릴까요?</div>}
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? styles.chatBubbleUser : styles.chatBubbleAssistant}>
            {m.content}
          </div>
        ))}
        {listening && <div className={styles.chatBubbleAssistant}>&#127908; 듣고 있어요...</div>}
        {sending && <div className={styles.chatBubbleAssistant}>입력 중...</div>}
      </div>
      <div className={styles.chatInputRow}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
          placeholder={listening ? '말씀해주세요...' : '메시지를 입력하세요...'}
          className={styles.chatInput} disabled={sending} />
        <button onClick={handleMicClick} disabled={sending}
          className={listening ? styles.chatMicBtnActive : styles.chatMicBtn}
          title={listening ? '음성 인식 중지' : '음성으로 입력'}>
          &#127908;
        </button>
        <button onClick={handleSend} disabled={sending || !input.trim()} className={styles.chatSendBtn}>전송</button>
      </div>
    </div>
  )
}
