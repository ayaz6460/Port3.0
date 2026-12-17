import Chapter from './Chapter';
import { useState, type FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useSite } from './Site';

const {
  VITE_EMAILJS_SERVICE_ID: service,
  VITE_EMAILJS_TEMPLATE_ID: template,
  VITE_EMAILJS_PUBLIC_KEY: key,
} = import.meta.env;
const configured = Boolean(service && template && key);

export default function Contact() {
  const copy = useSite();
  const [status, setStatus] = useState('');
  const email = copy.social_email || copy.contact_email_href.replace(/^mailto:/, '');
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get('website')) return;
    const from_name = String(data.get('user_name')).trim();
    const from_email = String(data.get('user_email')).trim();
    const message = String(data.get('message')).trim();
    if (from_name.length < 2 || message.length < 10) {
      setStatus('Enter your name and at least ten characters for the message.');
      return;
    }
    if (!configured) {
      setStatus('Finish sending this draft in your email app, or email ' + email + ' directly.');
      window.location.href =
        'mailto:' +
        email +
        '?subject=' +
        encodeURIComponent('Project inquiry from ' + from_name) +
        '&body=' +
        encodeURIComponent(message + '\n\n' + from_name + '\n' + from_email);
      return;
    }
    setStatus('Sending…');
    try {
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(
        service,
        template,
        { from_name, from_email, message, to_email: email, sent_at: new Date().toLocaleString() },
        key,
      );
      form.reset();
      setStatus('Message sent. Thank you for getting in touch!');
    } catch {
      setStatus('Delivery failed. Please email ' + email + ' directly.');
    }
  }
  return (
    <Chapter id="contact" title="Let’s talk">
      <div className="contact">
        <div>
          <h3>
            {copy.hero_cta_text}
            <span className="period">.</span>
          </h3>
          <p>{copy.contact_description}</p>
          <a className="line-link" href={'mailto:' + email}>
            {email} <ArrowUpRight size={17} />
          </a>
        </div>
        <form onSubmit={send}>
          <input type="hidden" name="website" />
          <label>
            Your name
            <input name="user_name" autoComplete="name" required minLength={2} />
          </label>
          <label>
            Email address
            <input name="user_email" type="email" autoComplete="email" required />
          </label>
          <label>
            Message
            <textarea name="message" rows={4} required minLength={10} />
          </label>
          <button className="pill" disabled={status === 'Sending…'}>
            {configured ? 'Send message' : 'Open email draft'} <ArrowUpRight size={18} />
          </button>
          <p role="status">{status}</p>
        </form>
      </div>
    </Chapter>
  );
}
