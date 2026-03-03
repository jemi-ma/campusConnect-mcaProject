import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

export default function ChatbotPage({ apiBase }) {
  const { token } = useAuth();
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Hi! Ask me how to grow your skills, which tasks to pick next, or anything about CampusConnect.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  const send = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { from: 'you', text }]);
    setSending(true);
    try {
      const res = await axios.post(
        `${apiBase}/ai/chat`,
        { message: text },
        { headers },
      );
      setMessages((prev) => [
        ...prev,
        { from: 'bot', text: res.data.response || '...' },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { from: 'bot', text: 'Sorry, something went wrong. Please try again.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="campus-hero"
      >
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>🤖 Campus Coach</h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>
            Chat with an AI helper about skills, tasks, and your learning path.
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: 'min(520px, 70vh)',
        }}
      >
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '8px 2px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {messages.map((m, idx) => (
            <div
              key={idx}
              style={{
                alignSelf: m.from === 'you' ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                padding: 10,
                borderRadius: 12,
                background:
                  m.from === 'you' ? '#2563eb' : 'rgba(248, 250, 252, 0.95)',
                color: m.from === 'you' ? '#fff' : '#0f172a',
                fontSize: 14,
              }}
            >
              {m.text}
            </div>
          ))}
        </div>
        <form
          onSubmit={send}
          style={{ display: 'flex', gap: 8, marginTop: 8 }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about skills to learn, tasks to do next, etc."
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 999,
              border: '1px solid #e2e8f0',
              fontSize: 14,
            }}
          />
          <button
            className="btn btn-primary"
            type="submit"
            disabled={sending}
            style={{ borderRadius: 999 }}
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}






