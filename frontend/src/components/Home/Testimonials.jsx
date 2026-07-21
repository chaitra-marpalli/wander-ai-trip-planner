import { TESTIMONIALS } from "../../data/testimonials";
import "./Testimonials.css";

/*
  Testimonials.jsx — illustrative placeholder reviews. Each avatar is a
  plain gradient-circle initials badge (no stock photos of real people
  paired with invented names/quotes) — see data/testimonials.js.
*/
function Testimonials() {
  return (
    <div className="testimonials-section">
      <div className="ott-landing__section-head">
        <h2 className="ott-landing__section-title">What Travelers Say</h2>
      </div>

      <div className="testimonials-grid">
        {TESTIMONIALS.map((testimonial) => (
          <article key={testimonial.id} className="testimonial-card">
            <p className="testimonial-card__quote">“{testimonial.quote}”</p>
            <div className="testimonial-card__author">
              <span className="testimonial-card__avatar" aria-hidden="true">
                {testimonial.initials}
              </span>
              <div>
                <div className="testimonial-card__name">{testimonial.name}</div>
                <div className="testimonial-card__location">{testimonial.location}</div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default Testimonials;
