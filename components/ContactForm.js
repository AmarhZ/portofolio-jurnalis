"use client";
import { useState } from "react";

export default function ContactForm({ labels }) {
  const [state, setState] = useState({ status: "idle", error: "" });
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ status: "sending", error: "" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || labels.error);
      form.reset();
      setState({ status: "sent", error: "" });
    } catch (err) {
      setState({ status: "idle", error: err.message === "Failed to fetch" ? labels.error : err.message });
    }
  }
  const input = (name, label, props = {}) => (
    <label className="block"><span className="meta">{label}</span><input name={name} className="field" {...props} /></label>
  );
  return (
    <form onSubmit={submit} className="space-y-8">
      <div className="grid gap-8 sm:grid-cols-2">
        {input("name", labels.name, { required: true, maxLength: 100, autoComplete: "name" })}
        {input("email", labels.email, { required: true, type: "email", maxLength: 200, autoComplete: "email" })}
      </div>
      {input("subject", labels.subject, { maxLength: 150 })}
      <label className="block"><span className="meta">{labels.message}</span><textarea name="message" required rows={6} maxLength={5000} className="field resize-y" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
      <button className="btn" disabled={state.status === "sending"}>{state.status === "sending" ? labels.sending : labels.send}</button>
      <p role="status" className="text-sm">{state.error || (state.status === "sent" ? labels.success : "")}</p>
    </form>
  );
}
