'use client';

import { useEffect, useRef, useState } from 'react';

interface ChatEvent {
  id: string;
  title: string;
  category: string;
  location: string;
  startDate: string;
  price: number;
  clubName?: string | null;
  availableSlots: number;
}

interface ChatMessage {
  role: 'user' | 'bot';
  text: string;
  events?: ChatEvent[];
  suggestions?: string[];
}

export default function ChatWidgetInteractive() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'bot',
      text: 'Hi! Ask me about upcoming events, tech events, clubs, or recommendations.',
      suggestions: ['Upcoming events', 'Tech events this week', 'Free workshops']
    }
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const sendMessage = async (presetMessage?: string) => {
    const outgoingMessage = (presetMessage ?? input).trim();

    if (!outgoingMessage || isSending) return;

    const token = localStorage.getItem('token');
    const userMessage: ChatMessage = { role: 'user', text: outgoingMessage };
    const newMessages: ChatMessage[] = [...messages, userMessage];

    setMessages(newMessages);
    setInput('');
    setIsSending(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message: outgoingMessage }),
      });

      const data = await res.json();
      const botMessage: ChatMessage = {
        role: 'bot',
        text: data.reply || data.error || 'Unable to get a response right now.',
        events: Array.isArray(data.events) ? data.events : [],
        suggestions: Array.isArray(data.suggestions) ? data.suggestions : []
      };

      setMessages([...newMessages, botMessage]);
    } catch {
      const fallbackMessage: ChatMessage = {
        role: 'bot',
        text: 'Chat service is currently unavailable.'
      };

      setMessages([...newMessages, fallbackMessage]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <div
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 99999
        }}
      >
        <button
          onClick={() => setOpen(!open)}
          style={{
            backgroundColor: '#253B5B',
            color: 'white',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            fontSize: '16px',
            fontWeight: 700,
            cursor: 'pointer',
            border: 'none'
          }}
          aria-label="Open AI assistant"
        >
          AI
        </button>
      </div>

      {open && (
        <div
          style={{
            position: 'fixed',
            bottom: '90px',
            right: '20px',
            width: '340px',
            height: '460px',
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 16px 40px rgba(0,0,0,0.2)',
            zIndex: 99999,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              background: '#253B5B',
              color: 'white',
              padding: '14px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>CampusConnect AI</div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>
                Ask for events, clubs, and suggestions
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: 'transparent',
                color: 'white',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer'
              }}
            >
              x
            </button>
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '12px',
              background: '#f6f8fc',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                <div
                  style={{
                    maxWidth: '82%',
                    padding: '10px 12px',
                    borderRadius: '14px',
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.45,
                    background: msg.role === 'user' ? '#2f5aa8' : '#ffffff',
                    color: msg.role === 'user' ? '#ffffff' : '#1e293b',
                    boxShadow:
                      msg.role === 'user'
                        ? 'none'
                        : '0 2px 8px rgba(15, 23, 42, 0.08)'
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {messages.map((msg, i) =>
              msg.role === 'bot' && ((msg.events && msg.events.length > 0) || (msg.suggestions && msg.suggestions.length > 0)) ? (
                <div key={`meta-${i}`} style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '-4px' }}>
                  <div style={{ width: '82%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {msg.events?.map((event) => (
                      <div
                        key={event.id}
                        style={{
                          background: '#ffffff',
                          borderRadius: '12px',
                          padding: '10px 12px',
                          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)',
                          border: '1px solid #e2e8f0'
                        }}
                      >
                        <div style={{ fontWeight: 700, color: '#1e293b' }}>{event.title}</div>
                        <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                          {event.category} | {event.location}
                        </div>
                        <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                          {new Date(event.startDate).toLocaleString()} | {event.price === 0 ? 'Free' : `Rs ${event.price}`}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                          {event.clubName ? `${event.clubName} | ` : ''}{event.availableSlots} slots left
                        </div>
                      </div>
                    ))}

                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {msg.suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            onClick={() => {
                              void sendMessage(suggestion);
                            }}
                            style={{
                              border: '1px solid #cbd5e1',
                              background: '#ffffff',
                              color: '#334155',
                              borderRadius: '999px',
                              padding: '6px 10px',
                              fontSize: '12px',
                              cursor: 'pointer'
                            }}
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : null
            )}

            {isSending && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '14px',
                    background: '#ffffff',
                    color: '#64748b',
                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)'
                  }}
                >
                  Typing...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div
            style={{
              display: 'flex',
              gap: '8px',
              borderTop: '1px solid #e2e8f0',
              padding: '10px',
              background: '#ffffff'
            }}
          >
            <input
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                outline: 'none'
              }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              placeholder="Ask something..."
            />
            <button
              onClick={() => {
                void sendMessage();
              }}
              disabled={isSending || !input.trim()}
              style={{
                background: isSending || !input.trim() ? '#94a3b8' : '#253B5B',
                color: 'white',
                padding: '10px 14px',
                borderRadius: '10px',
                border: 'none',
                cursor: isSending || !input.trim() ? 'not-allowed' : 'pointer',
                fontWeight: 600
              }}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
