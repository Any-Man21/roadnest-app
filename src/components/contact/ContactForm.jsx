"use client";

import { useState } from "react";
import { EMAIL, WA_NUMBER } from "./info";

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-[#0e1b30] px-4 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30";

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
          <span className="mb-1.5 block text-sm font-medium text-slate-200">
            Your name
          </span>
          <input
            type="text"
            value={form.name}
            onChange={set("name")}
            placeholder="John Doe"
            autoComplete="name"
            className={`${fieldClass} h-11`}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-200">
            Subject
          </span>
          <input
            type="text"
            value={form.subject}
            onChange={set("subject")}
            placeholder="Booking help"
            className={`${fieldClass} h-11`}
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-200">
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
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 px-6 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:-translate-y-0.5 hover:shadow-blue-500/50 active:scale-[0.98]"
        >
          Send by email
        </button>

        <button
          type="button"
          onClick={sendWhatsApp}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 px-6 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:-translate-y-0.5 hover:shadow-emerald-500/45 active:scale-[0.98]"
        >
          Send on WhatsApp
        </button>
      </div>

      <p className="text-xs text-slate-500">
        No email app on this device?{" "}
        <button
          type="button"
          onClick={openGmail}
          className="font-semibold text-blue-400 underline-offset-2 hover:underline"
        >
          Open in Gmail instead
        </button>
        .
      </p>
    </form>
  );
}
