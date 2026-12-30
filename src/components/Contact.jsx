import React, { useState } from 'react';
import { CV_DATA } from '../constants';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '', website: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle, sending, sent or failed
  const [failure, setFailure] = useState('');

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }
    
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const result = await response.json().catch(() => ({}));

      if (response.ok && result.ok) {
        setStatus('sent');
        setFormData({ name: '', email: '', message: '', website: '' });
        return;
      }
      if (result.errors) setErrors(result.errors);
      setFailure(`${(result.error || 'Your message could not be sent').replace(/\.$/, '')}.`);
    } catch {
      setFailure('Your message could not be sent. Please check your connection.');
    }
    setStatus('failed');
  };

  const field = (name, label, type, autoComplete) => {
    const props = {
      id: name, name, autoComplete, value: formData[name], onChange: handleChange,
      'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `${name}-error` : undefined,
    };
    return (
      <div className={`field field-${name}`}>
        <label htmlFor={name}>{label}</label>
        {type === 'textarea' ? <textarea rows="5" {...props} /> : <input type={type} {...props} />}
        {errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>}
      </div>
    );
  };

  return (
    <section className="contact" id="contact">
      <div className="wrap contact-grid">
        <div>
          <h2>Let’s talk</h2>
          <p>Have a role, a project or an idea? Write to me here and I’ll reply by email.</p>
          <p className="direct">
            <a href={`mailto:${CV_DATA.email}`}>{CV_DATA.email}</a>
            <a href={`tel:${CV_DATA.phone.replace(/\s/g, '')}`}>{CV_DATA.phone}</a>
            <a href={CV_DATA.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </p>
        </div>
        <form noValidate onSubmit={handleSubmit}>
          {field('name', 'Your name', 'text', 'name')}
          {field('email', 'Your email', 'email', 'email')}
          {field('message', 'Your message', 'textarea', 'off')}
          {/* Hidden from people; only bots fill it in */}
          <input type="text" name="website" value={formData.website} onChange={handleChange} hidden tabIndex={-1} autoComplete="off" />
          <button className="button" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending' : 'Send message'}
          </button>
          {status === 'sent' && <p className="notice" role="status">Message sent. I’ll reply to your email.</p>}
          {status === 'failed' && (
            <p className="notice notice-bad" role="alert">
              {failure} You can also email me at <a href={`mailto:${CV_DATA.email}`}>{CV_DATA.email}</a>.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
