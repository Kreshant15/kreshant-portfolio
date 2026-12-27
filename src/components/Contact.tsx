// Contact.tsx
// The easiest ways to reach Kreshant: email (with a copy button), the existing
// Formspree form, social profiles, and the resume. Pixel Kreshant peeks up
// from the bottom edge.

import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "motion/react";
import { ArrowUpRight, Check, Copy, Download, Send } from "lucide-react";
import { FaBehance, FaDribbble, FaInstagram, FaLinkedin, FaXTwitter } from "react-icons/fa6";
import { SectionHeading } from "./home/SectionHeading";
import { MiniMe } from "./home/MiniMe";
import { Scenery } from "./home/Scenery";

const EMAIL = "kreshant2002@gmail.com";

const socials = [
  { Icon: FaInstagram, href: "https://instagram.com/kreshrts", label: "Instagram" },
  { Icon: FaLinkedin, href: "https://www.linkedin.com/in/kreshant-kumar", label: "LinkedIn" },
  { Icon: FaBehance, href: "https://www.behance.net/kreshantkumar", label: "Behance" },
  { Icon: FaDribbble, href: "https://dribbble.com/Kresh_15", label: "Dribbble" },
  { Icon: FaXTwitter, href: "https://x.com/kreshrts", label: "X (Twitter)" },
];

export const Contact = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const peekUp = useInView(sectionRef, { once: true, amount: 0.35 });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    setIsSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("https://formspree.io/f/xpqorqgw", {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setStatus({ type: "success", message: "Message sent. I'll get back to you soon." });
        form.reset();
      } else {
        setStatus({ type: "error", message: `The message didn't go through. Please email me at ${EMAIL}.` });
      }
    } catch {
      setStatus({ type: "error", message: `Couldn't reach the form service. Please email me at ${EMAIL}.` });
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section ref={sectionRef} id="contact" aria-labelledby="contact-title" className="nt-section nt-contact">
      <div className="nt-wrap nt-contact-grid">
        <div>
          <SectionHeading id="contact-title">Let's work together</SectionHeading>
          <p className="nt-lead">
            Have a poster, a brand or an interface in mind? Write to me, or send a message with the form.
          </p>

          <div className="nt-email">
            <a href={`mailto:${EMAIL}`} className="font-serif-display">{EMAIL}</a>
            <button type="button" className="nt-iconbtn" onClick={copyEmail} aria-label="Copy email address">
              {copied ? <Check className="h-5 w-5" aria-hidden /> : <Copy className="h-5 w-5" aria-hidden />}
            </button>
            <span className="sr-only" aria-live="polite">{copied ? "Email address copied" : ""}</span>
          </div>

          <ul className="nt-socials">
            {socials.map(({ Icon, href, label }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <Icon aria-hidden />
                  {label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="nt-contact-links">
            <a href="/doc/Kreshant_Fresher_Designer_CV.pdf" download className="nt-btn nt-btn-ghost">
              <Download className="h-4 w-4" aria-hidden /> Download resume
            </a>
            <Link to="/sketchbook" className="nt-textlink">
              Peek into my sketchbook <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>

        <form className="nt-form" onSubmit={handleSubmit} noValidate aria-describedby="form-note">
          <p id="form-note" className="nt-form-note">All fields are required.</p>
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" type="text" autoComplete="name" required />
          <label htmlFor="contact-email">Your email</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows={5} required />
          <button type="submit" className="nt-btn nt-btn-primary" disabled={isSubmitting}>
            <Send className="h-4 w-4" aria-hidden />
            {isSubmitting ? "Sending…" : "Send message"}
          </button>
          <p className={`nt-form-status ${status?.type ?? ""}`} role="status" aria-live="polite">
            {status?.message}
          </p>
        </form>
      </div>

      <motion.div
        className="nt-peek"
        initial={false}
        animate={{ y: peekUp ? "18%" : "75%" }}
        transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.3 }}
        aria-hidden
      >
        <MiniMe scale={3} variant="bust" mood={peekUp ? "happy" : "idle"} />
      </motion.div>
      <Scenery kind="ridge" className="nt-ridge" />
    </section>
  );
};

export default Contact;
