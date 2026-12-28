'use client';

import { FormEvent, useState } from 'react';
import './nexa-assistant.css';

type Role = 'customer' | 'vendor';
type Message = { role: 'assistant' | 'user'; text: string };

export default function NexaAssistant({ role }: { role: Role }) {
  const customer = role === 'customer';
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{
    role: 'assistant',
    text: customer
      ? 'Hello! I can help you find products, understand marketplace features and navigate your customer account.'
      : 'Hello! I can help you navigate seller tools and understand product, inventory and order workflows.',
  }]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || busy) return;
    setDraft('');
    setMessages(current => [...current, { role: 'user', text: message }]);
    setBusy(true);
    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: messages.slice(1).slice(-8).map(item => ({ role: item.role === 'assistant' ? 'model' : 'user', text: item.text })) }),
      });
      const responseText = await response.text();
      let data: { reply?: unknown; message?: string | string[] };
      try {
        data = JSON.parse(responseText) as { reply?: unknown; message?: string | string[] };
      } catch {
        throw new Error('Nexa Assist received an invalid response. Please try again.');
      }
      if (!response.ok) {
        const messageText = Array.isArray(data.message) ? data.message.join(', ') : data.message;
        throw new Error(messageText || 'Nexa Assist is temporarily unavailable.');
      }
      if (typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('Nexa Assist could not generate a text answer. Please try again.');
      }
      setMessages(current => [...current, { role: 'assistant', text: data.reply as string }]);
    } catch (error) {
      setMessages(current => [...current, { role: 'assistant', text: error instanceof Error ? error.message : 'Nexa Assist is temporarily unavailable.' }]);
    } finally {
      setBusy(false);
    }
  }

  const prompts = customer
    ? ['Help me find a product', 'How do I track an order?', 'How do returns work?']
    : ['How do I add a product?', 'How do I update stock?', 'How do I process an order?'];

  return <div className="nexa-assistant">
    {open && <section className="nexa-assistant-panel" aria-label="Nexa Assist chat">
      <header className="nexa-assistant-heading">
        <span className="nexa-assistant-mark">N</span>
        <div><strong>Nexa Assist</strong><small>{customer ? 'Customer shopping assistant' : 'Seller workspace assistant'}</small></div>
        <button type="button" aria-label="Close Nexa Assist" onClick={() => setOpen(false)}>×</button>
      </header>
      <div className="nexa-assistant-messages" aria-live="polite">
        {messages.map((item, index) => <div key={index} className={'nexa-assistant-message ' + item.role}>{item.text}</div>)}
        {busy && <div className="nexa-assistant-message assistant">Thinking…</div>}
      </div>
      {messages.length === 1 && <div className="nexa-assistant-prompts">{prompts.map(prompt => <button type="button" key={prompt} onClick={() => setDraft(prompt)}>{prompt}</button>)}</div>}
      <form className="nexa-assistant-form" onSubmit={sendMessage}>
        <input value={draft} onChange={event => setDraft(event.target.value)} placeholder={customer ? 'Ask about products or your account…' : 'Ask about your seller workspace…'} maxLength={1200} aria-label="Message Nexa Assist" />
        <button type="submit" disabled={busy || draft.trim().length < 2} aria-label="Send message">↑</button>
      </form>
      <p className="nexa-assistant-footnote">Messages are processed by Cloudflare Workers AI. Standard inference is zero-retention and not used to train models. Do not share passwords, OTPs, card details or private delivery information.</p>
    </section>}
    <button type="button" className="nexa-assistant-launcher" aria-expanded={open} onClick={() => setOpen(value => !value)}>
      <span className="nexa-assistant-launcher-icon">✦</span><span>{open ? 'Close assistant' : 'Nexa Assist'}</span>
    </button>
  </div>;
}
