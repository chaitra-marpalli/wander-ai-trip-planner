import { useEffect, useState } from "react";
import { getDestinationImage } from "../../services/imageService";
import "./Contact.css";

const INITIAL_FORM_DATA = { name: "", email: "", subject: "", message: "" };

/* ---------- Small inline line icons (no icon library dependency) ---------- */

function ChatIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 12c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8c-1.1 0-2.2-.2-3.1-.6L4 21l1.3-4.4C4.5 15.3 4 13.7 4 12z"
      />
    </svg>
  );
}

function UserIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <circle cx="12" cy="8" r="3.5" />
      <path strokeLinecap="round" d="M4.5 20v-.5A5.5 5.5 0 0 1 10 14h4a5.5 5.5 0 0 1 5.5 5.5v.5" />
    </svg>
  );
}

function EnvelopeIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5l8 6 8-6" />
    </svg>
  );
}

function TagIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 4h9l5 8-5 8H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
      />
    </svg>
  );
}

function PlaneIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  );
}

/*
  Contact.jsx — a full-bleed dark hero (same left-to-right scrim +
  getDestinationImage idiom as About's hero, just with a generic
  "sunset coastline" search query) with the form as a floating glass
  card on the right instead of a centered card below a header.

  Still no backend endpoint for contact messages (same as before this
  redesign) — submitting only acknowledges locally.
*/
function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [image, setImage] = useState(null);
  const [isPhotoVisible, setIsPhotoVisible] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    getDestinationImage("sunset coastline cliffs ocean").then((result) => {
      if (!isCancelled) setImage(result);
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  const isLoadingImage = image === null;

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previousData) => ({ ...previousData, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitted(true);
  }

  function handleSendAnother() {
    setFormData(INITIAL_FORM_DATA);
    setIsSubmitted(false);
  }

  return (
    <main className="ott-landing contact-page">
      <div
        className={`contact-hero__gradient-bg ${
          isLoadingImage ? "contact-hero__gradient-bg--shimmer" : ""
        }`}
      />
      {image?.url && (
        <img
          src={image.url}
          alt=""
          className={`contact-hero__photo ${isPhotoVisible ? "contact-hero__photo--visible" : ""}`}
          decoding="async"
          onLoad={() => setIsPhotoVisible(true)}
        />
      )}
      <div className="contact-hero__scrim" />

      <div className="contact-hero__content container">
        <div className="contact-hero__text">
          <span className="contact-hero__eyebrow">
            <ChatIcon /> Contact Us
          </span>

          <h1 className="contact-hero__heading">
            We'd love to <span className="contact-hero__heading-accent">hear</span> from you!
          </h1>

          <p className="contact-hero__subtitle">
            Have questions, feedback, or just want to say hi? Drop us a message, and we'll get
            back to you soon.
          </p>
        </div>

        <div className="contact-card">
          {isSubmitted ? (
            <div className="contact-success">
              <span className="contact-success__icon" aria-hidden="true">
                ✅
              </span>
              <h2>Message sent!</h2>
              <p>Thanks for reaching out — we'll get back to you soon.</p>
              <button
                type="button"
                className="contact-form__submit contact-form__submit--secondary"
                onClick={handleSendAnother}
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <>
              <h2 className="contact-card__title">Send us a message</h2>
              <p className="contact-card__subtitle">
                Our team will get back to you as soon as possible.
              </p>

              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="contact-form__row">
                  <label className="contact-form__field">
                    <UserIcon className="contact-form__icon" />
                    <input
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your Name"
                      aria-label="Your Name"
                    />
                  </label>

                  <label className="contact-form__field">
                    <EnvelopeIcon className="contact-form__icon" />
                    <input
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Your Email"
                      aria-label="Your Email"
                    />
                  </label>
                </div>

                <label className="contact-form__field">
                  <TagIcon className="contact-form__icon" />
                  <input
                    name="subject"
                    type="text"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Subject"
                    aria-label="Subject"
                  />
                </label>

                <label className="contact-form__field contact-form__field--textarea">
                  <ChatIcon className="contact-form__icon contact-form__icon--top" />
                  <textarea
                    name="message"
                    required
                    rows={6}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Your Message"
                    aria-label="Your Message"
                  />
                </label>

                <button type="submit" className="contact-form__submit">
                  Send Message <PlaneIcon />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default Contact;
