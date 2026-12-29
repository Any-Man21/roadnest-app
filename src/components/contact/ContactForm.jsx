"use client";

import { useState } from "react";
import { EMAIL, WA_NUMBER } from "./info";

const fieldClass =
  "w-full rounded-xl border border-line bg-field px-4 text-sm text-ink placeholder:text-faint outline-none transition focus:border-sign focus:ring-2 focus:ring-sign/25";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", subject: "", message: "" });
  const [error, setError] = useState("");

  const set = (key) => (e) => {
    setError("");
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const name = form.name.trim();
  const message = form.message.trim();
  const subject = form.subject.trim() || "Message from RoadNest";

  const emailBody = () =>
    `${message}${name ? `\n\n- ${name}` : ""}`.replace(/\n/g, "\r\n");

  function valid() {
    if (!message) {
      setError("Please write a message first.");
      return false;
    }
    return true;
  }

  // opens the visitor's email app with everything filled in
  function sendEmail(e) {
    e?.preventDefault();
    if (!valid()) return;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(emailBody())}`;
  }

  // opens Gmail in the browser with everything filled in
  function openGmail() {
    if (!valid()) return;
    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${encodeURIComponent(
        subject,
      )}&body=${encodeURIComponent(emailBody())}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  // opens WhatsApp chat with the message ready to send
  function sendWhatsApp() {
    if (!valid()) return;
    const text = `${name ? `Hi, I’m ${name}. ` : "Hi! "}${message}`;
    window.open(
      `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <form onSubmit={sendEmail} noValidate className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">
            Your name
          </span>
          <input
            type="text"
            value={form.name}
            onChange={set("name")}
            placeholder="John Doe"
            autoComplete="name"
            className={`${fieldClass} h-12`}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">
            Subject
          </span>
          <input
            type="text"
            value={form.subject}
            onChange={set("subject")}
            placeholder="Booking help"
            className={`${fieldClass} h-12`}
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink">
          Message
        </span>
        <textarea
          value={form.message}
          onChange={set("message")}
          rows={5}
          maxLength={1000}
          placeholder="How can we help?"
          className={`${fieldClass} py-3`}
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-brake">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          className="btn btn-paint sm:flex-1"
        >
          Send by email
        </button>

        <button
          type="button"
          onClick={sendWhatsApp}
          className="btn bg-sign-fill text-white hover:brightness-110 sm:flex-1"
        >
          Send on WhatsApp
        </button>
      </div>

      <p className="text-sm text-soft">
        No email app on this device?{" "}
        <button
          type="button"
          onClick={openGmail}
          className="link cursor-pointer"
        >
          Open in Gmail instead
        </button>
        .
      </p>
    </form>
  );
}
