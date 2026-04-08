'use client';
import { useState } from 'react';

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');

  const sendMessage = async () => {
    if (!input.trim()) return;

    const token = localStorage.getItem('token');
    const userMessage = input;

    const newMessages = [...messages, { role: 'user', text: userMessage }];
    setMessages(newMessages);
    setInput('');

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ message: userMessage }),
        }
      );

      const data = await res.json();

      setMessages([
        ...newMessages,
        { role: 'bot', text: data.reply || data.error || 'Unable to get a response right now.' }
      ]);
    } catch (error) {
      setMessages([
        ...newMessages,
        { role: 'bot', text: 'Chat service is currently unavailable.' }
      ]);
    }
  };

    return (
  <>
    {/* 🔥 Floating Button */}
    <div style={{
      position: "fixed",
      bottom: "20px",
      right: "20px",
      zIndex: 99999
    }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          backgroundColor: "#253B5B",
          color: "white",
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          fontSize: "24px",
          cursor: "pointer"
        }}
      >
        🤖
      </button>
    </div>

    {/* 🔥 Chat Box */}
    {open && (
      <div style={{
        position: "fixed",
        bottom: "90px",
        right: "20px",
        width: "300px",
        background: "white",
        borderRadius: "10px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        zIndex: 99999,
        display: "flex",
        flexDirection: "column"
      }}>
        
        {/* Header */}
        <div style={{
          background: "#253B5B",
          color: "white",
          padding: "10px",
          borderTopLeftRadius: "10px",
          borderTopRightRadius: "10px",
          display: "flex",
          justifyContent: "space-between"
        }}>
          <span>AI Assistant 🤖</span>
          <button onClick={() => setOpen(false)}>✖</button>
        </div>

        {/* Messages */}
        <div style={{
          height: "200px",
          overflowY: "auto",
          padding: "10px"
        }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              textAlign: msg.role === "user" ? "right" : "left",
              color: msg.role === "user" ? "blue" : "black",
              marginBottom: "6px"
            }}>
              {msg.text}
            </div>
          ))}
        </div>

        {/* Input */}
        <div style={{
          display: "flex",
          borderTop: "1px solid #ddd",
          padding: "8px"
        }}>
          <input
            style={{
              flex: 1,
              padding: "5px"
            }}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask something..."
          />
          <button
            onClick={sendMessage}
            style={{
              marginLeft: "5px",
              background: "#253B5B",
              color: "white",
              padding: "5px 10px"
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
