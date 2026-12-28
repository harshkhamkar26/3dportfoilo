import React, { useState } from 'react';
import { PROFILE } from '../../data/profile.js';
import { buildMailtoUrl } from '../../utils/device.js';

export function ContactForm({ light = false }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim() || !message.trim()) {
      setStatus('Please complete your name, subject, and message.');
      return;
    }
    const url = buildMailtoUrl({ to: PROFILE.email, name, email, subject, message });
    setStatus('Opening your email app — nothing is sent without your confirmation.');
    window.location.href = url;
  };

  return (
    <form className={`contact-form ${light ? 'light' : ''}`} onSubmit={handleSubmit}>
      <label>
        <span>Your Name *</span>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Priya Sharma"
        />
      </label>
      <label>
        <span>Your Email (optional)</span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
        />
      </label>
      <label>
        <span>Subject *</span>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Internship / Research / Hello"
        />
      </label>
      <label>
        <span>Message *</span>
        <textarea
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Hi Harsh, I explored your Rooftop Studio portfolio…"
        />
      </label>
      {status && <p className="form-note" role="status">{status}</p>}
      <div className="panel-actions">
        <button type="submit" className="btn-primary">Open Email App</button>
        <a href={`mailto:${PROFILE.email}`} className="btn-ghost">{PROFILE.email}</a>
      </div>
    </form>
  );
}
