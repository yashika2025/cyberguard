import React, { useState, useRef, useEffect } from 'react'
import { useRegion } from '../context/RegionContext'
import { sendChatMessage } from '../utils/api'
import { Send, Bot, User, ExternalLink, RotateCcw, Shield, Zap } from 'lucide-react'

const SESSION_ID = Math.random().toString(36).slice(2)

const QUICK = [
  "I was scammed online, what do I do?",
  "How do I report a phishing email?",
  "My account was hacked",
  "What is ransomware and how do I recover?",
  "Someone is cyberbullying me",
  "My personal data was leaked",
]

function Bubble({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div style={{ display:'flex', gap:12, marginBottom:20, flexDirection: isUser ? 'row-reverse' : 'row', animation:'fadeUp 0.3s ease both' }}>
      {/* Avatar */}
      <div style={{ width:34, height:34, borderRadius:10, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center',
        background: isUser ? 'rgba(0,212,255,0.15)' : 'linear-gradient(135deg,#7c3aed,#4f46e5)',
        border: isUser ? '1px solid rgba(0,212,255,0.3)' : 'none',
        boxShadow: isUser ? 'none' : '0 0 16px rgba(124,58,237,0.3)',
      }}>
        {isUser
          ? <User size={15} color="#00d4ff" />
          : <span style={{ fontSize:16 }}>🦙</span>
        }
      </div>

      <div style={{ maxWidth:'78%' }}>
        {/* Sender label */}
        <div style={{ fontSize:10, color:'#4a5568', fontFamily:'JetBrains Mono', marginBottom:5, paddingLeft:4, letterSpacing:'0.08em' }}>
          {isUser ? 'YOU' : 'CYBERGUIDE (LLAMA 3.3)'}
        </div>
        <div className={isUser ? 'bubble-user' : 'bubble-bot'}>
          {msg.content.split('\n').map((line, i) => {
            if (!line.trim()) return <div key={i} style={{ height:6 }} />
            const formatted = line.replace(/\*\*(.*?)\*\*/g, '<strong style="color:#e8edf5">$1</strong>')
            return <p key={i} style={{ fontSize:13.5, color: isUser ? '#c8d4e0' : '#b0bfd0', lineHeight:1.65, margin:'2px 0' }} dangerouslySetInnerHTML={{ __html:formatted }} />
          })}
        </div>

        {/* Portal suggestions */}
        {msg.portals?.length > 0 && (
          <div style={{ marginTop:10 }}>
            <p style={{ fontSize:10, color:'#4a5568', fontFamily:'JetBrains Mono', marginBottom:6, letterSpacing:'0.08em' }}>SUGGESTED PORTALS:</p>
            {msg.portals.map((p,i) => (
              <a key={i} href={p.url} target="_blank" rel="noopener noreferrer"
                style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 12px', marginBottom:5, borderRadius:8, background:'rgba(0,212,255,0.06)', border:'1px solid rgba(0,212,255,0.15)', color:'#00d4ff', fontSize:12, textDecoration:'none', transition:'all 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.12)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,212,255,0.06)'}
              >
                <span>🔗 {p.name}</span>
                <ExternalLink size={11} />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function TypingDots() {
  return (
    <div style={{ display:'flex', gap:12, marginBottom:20 }}>
      <div style={{ width:34, height:34, borderRadius:10, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#7c3aed,#4f46e5)', boxShadow:'0 0 16px rgba(124,58,237,0.3)' }}>
        <span style={{ fontSize:16 }}>🦙</span>
      </div>
      <div>
        <div style={{ fontSize:10, color:'#4a5568', fontFamily:'JetBrains Mono', marginBottom:5, paddingLeft:4, letterSpacing:'0.08em' }}>CYBERGUIDE (LLAMA 3.3)</div>
        <div className="bubble-bot" style={{ display:'inline-block' }}>
          <div style={{ display:'flex', gap:4, alignItems:'center', padding:'4px 4px' }}>
            {[0,0.2,0.4].map((d,i) => (
              <div key={i} style={{ width:7, height:7, borderRadius:'50%', background:'#00d4ff', animation:`bounce 1s ${d}s ease-in-out infinite`, opacity:0.7 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Chatbot() {
  const { region } = useRegion()
  const [msgs, setMsgs] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  const welcome = `Hello! I'm CyberGuide, powered by **Meta Llama 3.3 70B** 🦙

I'm here to help you navigate cybercrime resources for **${region.name} ${region.flag}**. I can:

**🚨 Victim support** — guide you step-by-step on what to do
**📞 Helplines** — connect you to emergency or support lines  
**🔗 Portals** — find the exact reporting portal for your case
**🛡️ Advice** — explain threats and how to protect yourself

What happened? Describe your situation and I'll help immediately.`

  useEffect(() => {
    setMsgs([{ role:'assistant', content: welcome }])
  }, [region.code])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' })
  }, [msgs, loading])

  const send = async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setInput('')
    setMsgs(p => [...p, { role:'user', content:msg }])
    setLoading(true)
    const history = msgs.slice(1).map(m => ({ role:m.role, content:m.content }))
    try {
      const res = await sendChatMessage({ message:msg, session_id:SESSION_ID, region_code:region.code, conversation_history:history })
      setMsgs(p => [...p, { role:'assistant', content:res.data.response, portals:res.data.suggested_portals||[] }])
    } catch {
      setMsgs(p => [...p, { role:'assistant', content:"I'm having trouble connecting. Please try again in a moment, or use the Helplines page to contact support directly." }])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const reset = () => setMsgs([{ role:'assistant', content:`Chat reset. How can I help with cybercrime resources for ${region.name} ${region.flag}?` }])

  return (
    <div style={{ height:'calc(100vh - 56px)', display:'flex', flexDirection:'column', maxWidth:900, margin:'0 auto', padding:'24px 24px 0', animation:'fadeUp 0.4s ease both' }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:44, height:44, borderRadius:13, background:'linear-gradient(135deg,#7c3aed,#4f46e5)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 24px rgba(124,58,237,0.35)', fontSize:22 }}>
            🦙
          </div>
          <div>
            <h1 style={{ fontFamily:'Bebas Neue', fontSize:26, color:'#e8edf5', letterSpacing:'0.06em', lineHeight:1 }}>CYBERGUIDE AI</h1>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:3 }}>
              <span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'#4a5568' }}>{region.flag} {region.name}</span>
              <span style={{ fontSize:10, color:'#7c3aed', background:'rgba(124,58,237,0.1)', border:'1px solid rgba(124,58,237,0.2)', borderRadius:100, padding:'1px 8px', fontFamily:'JetBrains Mono' }}>Llama 3.3 70B · Groq</span>
            </div>
          </div>
        </div>
        <button onClick={reset} style={{ display:'flex', alignItems:'center', gap:6, padding:'7px 12px', borderRadius:8, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'#4a5568', fontSize:12, cursor:'pointer', fontFamily:'JetBrains Mono' }}>
          <RotateCcw size={11} /> New chat
        </button>
      </div>

      {/* Privacy badge */}
      <div style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 14px', borderRadius:10, background:'rgba(0,229,160,0.05)', border:'1px solid rgba(0,229,160,0.15)', marginBottom:16 }}>
        <Shield size={12} color="#00e5a0" />
        <span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'rgba(0,229,160,0.7)', letterSpacing:'0.06em' }}>
          ANONYMOUS SESSION · NO PII STORED · GDPR COMPLIANT
        </span>
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:'auto', paddingRight:4 }}>
        {msgs.map((m,i) => <Bubble key={i} msg={m} />)}
        {loading && <TypingDots />}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts — only show at start */}
      {msgs.length <= 1 && (
        <div style={{ marginBottom:12 }}>
          <p style={{ fontSize:10, color:'#4a5568', fontFamily:'JetBrains Mono', marginBottom:8, letterSpacing:'0.08em' }}>QUICK START:</p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
            {QUICK.map(q => (
              <button key={q} onClick={() => send(q)} style={{ fontSize:12, padding:'6px 13px', borderRadius:8, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'#4a5568', cursor:'pointer', fontFamily:'Outfit,sans-serif', transition:'all 0.15s' }}
                onMouseEnter={e => { e.target.style.color='#e8edf5'; e.target.style.borderColor='rgba(124,58,237,0.3)' }}
                onMouseLeave={e => { e.target.style.color='#4a5568'; e.target.style.borderColor='rgba(255,255,255,0.08)' }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input row */}
      <div style={{ display:'flex', gap:10, paddingBottom:24 }}>
        <input
          ref={inputRef} value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Describe your situation... (Llama AI will respond)"
          className="glass-input" disabled={loading}
          style={{ flex:1 }}
        />
        <button onClick={() => send()} disabled={!input.trim() || loading} className="btn-primary"
          style={{ padding:'12px 18px', borderRadius:12, flexShrink:0, background:'linear-gradient(135deg,#7c3aed,#4f46e5)', boxShadow: input.trim() ? '0 4px 20px rgba(124,58,237,0.35)' : 'none' }}>
          <Send size={16} />
        </button>
      </div>

      <style>{`
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
        @media(min-width:1025px){
          div[style*="calc(100vh - 56px)"] { height:100vh !important; }
        }
      `}</style>
    </div>
  )
}
