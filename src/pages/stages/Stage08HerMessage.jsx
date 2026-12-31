import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy, ExternalLink, Heart, Send, Share2 } from 'lucide-react';
import { surpriseConfig } from '../../config/surpriseConfig';
import { buildReplyShareUrl, savePersonalMessage } from '../../services/api';
import { audioEngine } from '../../services/audioEngine';
import FireworksCanvas from '../../components/FireworksCanvas';

const MAX_CHARS = 2000;

export default function Stage08HerMessage() {
  const { herMessage, names } = surpriseConfig;
  const fireworksRef = useRef(null);
  const copyTimerRef = useRef(null);
  const [message, setMessage] = useState('');
  const [senderName, setSenderName] = useState(names.partner);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(null); // { responseId, shareUrl, storageMode }
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    audioEngine.unlock();

    const trimmed = message.trim();
    if (!trimmed) {
      setError('Please write a few words from your heart before sealing the letter.');
      audioEngine.playError();
      return;
    }
    if (trimmed.length > MAX_CHARS) {
      setError(`Please keep your message under ${MAX_CHARS.toLocaleString()} characters.`);
      audioEngine.playError();
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await savePersonalMessage({
        message: trimmed,
        senderName: senderName.trim() || names.partner,
        recipientName: names.sender,
      });
      const shareUrl = buildReplyShareUrl(res.responseId);
      setSaved({ ...res, shareUrl });
      audioEngine.playSuccessChord();
      audioEngine.playSparkle(1.1);
      fireworksRef.current?.celebrateVolley();
    } catch (err) {
      setError(err.message || 'Could not save your letter right now. Please try again.');
      audioEngine.playError();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!saved?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(saved.shareUrl);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = saved.shareUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    audioEngine.playSparkle(1.15);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2600);
  };

  const whatsappUrl = saved?.shareUrl
    ? `https://wa.me/?text=${encodeURIComponent(`${herMessage.whatsappPrefix}${saved.shareUrl}`)}`
    : '#';

  return (
    <>
      <FireworksCanvas ref={fireworksRef} />
      <section className="message-stage" aria-label="Stage 8: Her Personal Message">
        <span className="eyebrow">{herMessage.eyebrow}</span>
        <h2 className="display-title gold-text" style={{ fontSize: 'clamp(1.75rem, 4.6vw, 2.65rem)' }}>
          {herMessage.title}
        </h2>
        <p style={{ color: 'var(--muted-ivory)', maxWidth: 500, margin: 0, lineHeight: 1.6 }}>
          {saved ? herMessage.successSubtitle : herMessage.subtitle}
        </p>

        <AnimatePresence mode="wait">
          {!saved ? (
            <motion.form
              key="compose"
              className="glass-panel message-card"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.5 }}
            >
              <div>
                <label
                  htmlFor="sender-name"
                  className="eyebrow"
                  style={{ display: 'block', fontSize: '0.62rem', marginBottom: '0.45rem' }}
                >
                  Signed By
                </label>
                <input
                  id="sender-name"
                  type="text"
                  className="luxury-input"
                  style={{ padding: '0.78rem 1.15rem', borderRadius: 14, letterSpacing: '0.03em' }}
                  maxLength={60}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.45rem',
                  }}
                >
                  <label htmlFor="priti-message" className="eyebrow" style={{ fontSize: '0.62rem' }}>
                    Your Secret Letter to {names.sender}
                  </label>
                  <span style={{ fontSize: '0.76rem', color: 'var(--dim-ivory)' }}>
                    {message.length} / {MAX_CHARS}
                  </span>
                </div>
                <textarea
                  id="priti-message"
                  className="luxury-textarea"
                  placeholder={herMessage.placeholder}
                  value={message}
                  maxLength={MAX_CHARS}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError('');
                  }}
                  disabled={submitting}
                />
              </div>

              {error && (
                <p role="alert" className="password-error-text" style={{ textAlign: 'center' }}>
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="btn-gold"
                disabled={submitting}
                style={{ width: '100%' }}
              >
                <Send size={15} />
                <span>{submitting ? herMessage.sendingCta : herMessage.sendCta}</span>
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="saved"
              className="glass-panel message-card"
              style={{ alignItems: 'center', textAlign: 'center' }}
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="vault-emblem unlocked">
                <Heart size={30} fill="#1b0e13" />
              </div>

              <h3 className="editorial-title gold-text" style={{ fontSize: '2.05rem' }}>
                {herMessage.successTitle}
              </h3>

              <div className="share-link-box" data-testid="share-link-box">
                {saved.shareUrl}
              </div>

              {import.meta.env.DEV && saved.storageMode === 'local-dev' && (
                <div className="dev-storage-badge">
                  Local preview storage active — connect Supabase env vars for live share links.
                </div>
              )}

              <div className="share-actions-row">
                <button type="button" className="btn-gold" onClick={handleCopy}>
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  <span>{copied ? 'Copied Link!' : 'Copy Link'}</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost"
                  onClick={() => audioEngine.playSparkle(1.05)}
                >
                  <Share2 size={16} />
                  <span>WhatsApp Share</span>
                </a>
              </div>

              <Link
                to={`/reply/${encodeURIComponent(saved.responseId)}`}
                className="btn-ghost"
                style={{ fontSize: '0.8rem', borderColor: 'rgba(212,175,55,0.22)' }}
              >
                <ExternalLink size={14} />
                <span>Open Sourav’s Envelope</span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </>
  );
}
