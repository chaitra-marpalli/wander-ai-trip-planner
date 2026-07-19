import { useState } from "react";
import Button from "../../components/Button/Button";
import "./Contact.css";

const INITIAL_FORM_DATA = { name: "", email: "", message: "" };

function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // One handler for all 3 fields: the input/textarea's `name` attribute
  // tells us which key in formData to update, via a computed property
  // name ([name]: value) — no need for 3 separate change handlers.
  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previousData) => ({ ...previousData, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    // This project has no backend endpoint for contact messages (per
    // scope — "no backend needed"), so we just acknowledge locally. A
    // real deployment would send `formData` to an email service or
    // backend endpoint here instead of only calling setIsSubmitted.
    setIsSubmitted(true);
  }

  function handleSendAnother() {
    setFormData(INITIAL_FORM_DATA);
    setIsSubmitted(false);
  }

  return (
    <main className="page container">
      <header className="contact__header">
        <h1>Contact Us</h1>
        <p className="contact__subtitle">Questions, feedback, or ideas? We'd love to hear from you.</p>
      </header>

      <div className="contact__form-wrapper">
        {isSubmitted ? (
          <div className="contact-success">
            <span className="contact-success__icon" aria-hidden="true">
              ✅
            </span>
            <h2>Message sent!</h2>
            <p>Thanks for reaching out — we'll get back to you soon.</p>
            <Button variant="secondary" onClick={handleSendAnother}>
              Send Another Message
            </Button>
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-form__field">
              <label htmlFor="contact-name">Name</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Your name"
              />
            </div>

            <div className="contact-form__field">
              <label htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
            </div>

            <div className="contact-form__field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={5}
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell us what's on your mind..."
              />
            </div>

            <Button type="submit" fullWidth>
              Send Message
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}

export default Contact;
