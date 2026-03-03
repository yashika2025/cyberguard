import React from 'react'
import { Shield, Lock, Eye, Database, Mail } from 'lucide-react'

export default function Privacy() {
  return (
    <div style={{ padding: '32px 32px 64px', maxWidth: 800, margin: '0 auto', animation: 'fadeUp 0.4s ease both' }}>
      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Lock size={22} color="#00d4ff" />
          </div>
          <div>
            <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 36, color: '#e8edf5', letterSpacing: '0.06em', lineHeight: 1 }}>PRIVACY POLICY</h1>
            <p style={{ fontSize: 12, color: '#4a5568', fontFamily: 'JetBrains Mono', marginTop: 4 }}>Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
        <div style={{ background: 'rgba(0,229,160,0.06)', border: '1px solid rgba(0,229,160,0.15)', borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Shield size={16} color="#00e5a0" />
          <p style={{ fontSize: 13, color: '#00e5a0', fontFamily: 'JetBrains Mono', letterSpacing: '0.04em' }}>
            GDPR COMPLIANT · ZERO PERSONAL DATA COLLECTED · ANONYMOUS BY DESIGN
          </p>
        </div>
      </div>

      <div className="privacy-section glass-flat" style={{ padding: '32px 36px' }}>

        <h2>1. Who We Are</h2>
        <p>CyberGuard Intelligence Platform is an academic capstone project providing cybercrime intelligence and victim support resources for France and Luxembourg. This platform is for informational and educational purposes only.</p>

        <h2>2. What Data We Collect</h2>
        <p><strong style={{ color: '#e8edf5' }}>We collect no personal data.</strong> Specifically:</p>
        <ul>
          <li>No name, email address, or contact information</li>
          <li>No IP addresses are logged or stored</li>
          <li>No cookies are set on your device</li>
          <li>No browser fingerprinting</li>
          <li>No analytics or tracking scripts (no Google Analytics, Hotjar, etc.)</li>
        </ul>

        <h2>3. AI Chatbot (Llama 3.3)</h2>
        <p>The AI chatbot is powered by Meta's Llama 3.3 70B model via the Groq API. Regarding your conversations:</p>
        <ul>
          <li>Chat messages are processed in real-time and <strong style={{ color: '#e8edf5' }}>never stored</strong> in our database</li>
          <li>We log only: an anonymised SHA-256 hash of each message, the region selected, and the detected intent category — never the message content itself</li>
          <li>Sessions are identified by a random string generated in your browser — it cannot identify you</li>
          <li>Groq's own privacy policy applies to their API processing — see groq.com/privacy</li>
        </ul>

        <h2>4. Local Storage</h2>
        <p>We store one item in your browser's localStorage: your selected region (FR or LU). This never leaves your device and can be cleared by clearing your browser data.</p>

        <h2>5. Third-Party Services</h2>
        <ul>
          <li><strong style={{ color: '#e8edf5' }}>Unsplash</strong> — Images are loaded from Unsplash CDN. Their CDN may log your IP as part of standard CDN operation.</li>
          <li><strong style={{ color: '#e8edf5' }}>Groq API</strong> — AI responses are processed via Groq. No personal data is sent — only your chat message and region context.</li>
          <li><strong style={{ color: '#e8edf5' }}>Google Fonts</strong> — Typography is loaded from Google Fonts CDN, which may log requests per Google's privacy policy.</li>
        </ul>

        <h2>6. Data Sources</h2>
        <p>Cybersecurity advisories are sourced from official public feeds:</p>
        <ul>
          <li>ANSSI / CERT-FR (France) — ssi.gouv.fr</li>
          <li>Cybermalveillance.gouv.fr (France)</li>
          <li>CIRCL Luxembourg — circl.lu</li>
          <li>BEE SECURE (Luxembourg) — bee-secure.lu</li>
          <li>ENISA (EU) — enisa.europa.eu</li>
        </ul>

        <h2>7. Your Rights Under GDPR</h2>
        <p>Since we collect no personal data, there is nothing to access, correct, or delete. However, if you have any privacy concerns, you may contact your national data protection authority:</p>
        <ul>
          <li><strong style={{ color: '#e8edf5' }}>France:</strong> CNIL — cnil.fr</li>
          <li><strong style={{ color: '#e8edf5' }}>Luxembourg:</strong> CNPD — cnpd.public.lu</li>
        </ul>

        <h2>8. Security</h2>
        <p>The platform runs locally on your machine during the capstone demonstration. In a production scenario, all API communications would use HTTPS/TLS encryption.</p>

        <h2>9. Disclaimer</h2>
        <p>This platform provides informational guidance only. It is not a substitute for professional legal, medical, or law enforcement advice. In emergencies, always contact local authorities directly (Police: 17 in France, 113 in Luxembourg, or 112 pan-EU).</p>

      </div>
    </div>
  )
}
