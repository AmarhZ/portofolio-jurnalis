"use client";
import { useState } from "react";

export default function ShareButton({ title, label = "Bagikan", done = "Tautan disalin" }) {
  const [message, setMessage] = useState("");
  const say = (text) => { setMessage(text); setTimeout(() => setMessage(""), 2800); };

  async function share() {
    const url = window.location.href;
    try {
      // Di ponsel dan tablet: lembar bagikan bawaan. Di komputer: salin tautan.
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      say(done);
    } catch (e) {
      if (e?.name !== "AbortError") say("Salin tautan dari bilah alamat.");
    }
  }

  return (
    <span className="inline-flex items-center gap-3">
      <button type="button" onClick={share} className="link">{label}</button>
      <span role="status" className="meta">{message}</span>
    </span>
  );
}
