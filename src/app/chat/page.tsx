'use client';

import { useState } from 'react';

interface ChatEvent {
  id: string;
  title: string;
  category: string;
  location: string;
  startDate: string;
  price: number;
  availableSlots: number;
}

interface ChatMessage {
  role: 'user' | 'bot';
  text: string;
  events?: ChatEvent[];
}

export default function ChatPage() {
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState<ChatMessage[]>([]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const token = localStorage.getItem('token');
    const userMessage = message;

    const newChat: ChatMessage[] = [...chat, { role: 'user', text: userMessage }];
    setChat(newChat);
    setMessage('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await res.json();

      setChat([
        ...newChat,
        {
          role: 'bot',
          text: data.reply || data.error || 'No response',
          events: Array.isArray(data.events) ? data.events : []
        },
      ]);
    } catch (error) {
      setChat([
        ...newChat,
        { role: 'bot', text: 'Chat service is currently unavailable.' },
      ]);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex justify-center items-center p-6">
      
      {/* Chat Card */}
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg flex flex-col h-[80vh]">

        {/* Header */}
        <div className="bg-[#253B5B] text-white p-4 rounded-t-2xl flex items-center justify-between">
          <h2 className="text-lg font-semibold">AI Assistant 🤖</h2>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {chat.map((msg, index) => (
            <div key={index} className="space-y-2">
              <div
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`px-4 py-2 rounded-xl max-w-xs text-sm whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>

              {msg.role === 'bot' && !!msg.events?.length && (
                <div className="flex justify-start">
                  <div className="w-full max-w-md space-y-2">
                    {msg.events.map((event) => (
                      <div key={event.id} className="rounded-xl border bg-white p-3 text-sm shadow-sm">
                        <div className="font-semibold text-gray-900">{event.title}</div>
                        <div className="text-gray-600">{event.category} | {event.location}</div>
                        <div className="text-gray-600">
                          {new Date(event.startDate).toLocaleString()} | {event.price === 0 ? 'Free' : `Rs ${event.price}`}
                        </div>
                        <div className="text-gray-500">{event.availableSlots} slots left</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-4 border-t flex gap-2">
          <input
            type="text"
            className="flex-1 border rounded-lg px-3 py-2 focus:outline-none"
            placeholder="Ask about events, clubs..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <button
            onClick={sendMessage}
            className="bg-[#253B5B] text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
