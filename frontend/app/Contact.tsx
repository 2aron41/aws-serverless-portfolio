
"use client";

import {
  useState,
  useRef,
  useEffect,
  type FormEvent
} from "react";

import styles from "./Contact.module.css";

export default function Contact() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  const pending = useRef(false);
  const cooldown = useRef(0);

  useEffect(() => setReady(true), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;

    if (pending.current || !form.reportValidity()) return;

    const data = new FormData(form);

    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (
      name.length < 2 ||
      name.length > 100 ||
      email.length < 3 ||
      email.length > 254 ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
      message.length < 10 ||
      message.length > 2000
    ) {
      setStatus("Please complete all fields correctly.");
      return;
    }

    if (Date.now() < cooldown.current) {
      setStatus("Please wait 30 seconds between messages.");
      return;
    }

    pending.current = true;
    setBusy(true);
    setStatus("Sending message…");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch("https://2v4ijd6eta.execute-api.us-east-1.amazonaws.com/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, message }),
        signal: controller.signal
      });

      if (response.status !== 202) {
        throw new Error("Submission failed");
      }

      cooldown.current = Date.now() + 30000;
      form.reset();

      setStatus("Message received. Thank you for reaching out.");
    } catch {
      setStatus("Could not confirm delivery. Please try again later.");
    } finally {
      clearTimeout(timer);
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <section id="contact" className={styles.contact}>
      <h2>Get in touch.</h2>

      <form id="inquiry-form" method="post" onSubmit={submit}>
        <fieldset disabled={!ready || busy}>
          <label>
            Name
            <input
              name="name"
              id="inquiry-name"
              autoComplete="name"
              minLength={2}
              maxLength={100}
              required
            />
          </label>

          <label>
            Email
            <input
              name="email"
              id="inquiry-email"
              type="email"
              autoComplete="email"
              minLength={3}
              maxLength={254}
              required
            />
          </label>

          <label>
            Message
            <textarea
              name="message"
              id="inquiry-message"
              minLength={10}
              maxLength={2000}
              rows={5}
              required
            />
          </label>

          <button id="inquiry-submit" type="submit">
            {busy ? "Sending…" : "Send message"}
          </button>
        </fieldset>

        <div id="inquiry-status" role="status">
          {status}
        </div>

        <noscript>Enable JavaScript to send a message.</noscript>
      </form>
    </section>
  );
}
