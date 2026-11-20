"use client";

import { useState, type FormEvent } from "react";
import { services } from "./services";

const fields = [
  ["name", "Full Name"], ["email", "Email Address"], ["company", "Company Name"],
  ["service", "Service Interested In"], ["budget", "Project Budget"], ["description", "Project Description"],
] as const;
type Inquiry = Record<(typeof fields)[number][0], string>;

function downloadInquiry(inquiry: Inquiry) {
  const text = ["NH8LABS — Project Inquiry", ...fields.filter(([key]) => inquiry[key]).map(([key, label]) => label + "\n" + inquiry[key])].join("\n\n");
  const url = URL.createObjectURL(new Blob([text + "\n"], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url; link.download = "NH8LABS-project-inquiry.txt";
  document.body.append(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function Inquiry() {
  const [message, setMessage] = useState("");
  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const inquiry = Object.fromEntries(fields.map(([key]) => [key, String(data.get(key) ?? "").trim()])) as Inquiry;
    for (const key of ["name", "description"] as const) {
      if (!inquiry[key]) {
        const field = form.elements.namedItem(key) as HTMLInputElement | HTMLTextAreaElement;
        field.setCustomValidity("Please enter a value."); field.reportValidity(); return;
      }
    }
    downloadInquiry(inquiry);
    setMessage("Your project inquiry is ready. Check your downloads for the text file.");
  }
  return <form className="inquiry" onSubmit={prepare} onInput={e => {
    const el = e.target as HTMLInputElement; el.setCustomValidity(""); setMessage("");
  }}>
    <label>Full Name<input name="name" autoComplete="name" required maxLength={150}/></label>
    <label>Email Address<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
    <label>Company Name <small>(optional)</small><input name="company" autoComplete="organization" maxLength={200}/></label>
    <label>Service Interested In<select name="service" defaultValue="" required>
      <option value="" disabled>Select a service</option>{services.map(s => <option key={s.name}>{s.name}</option>)}<option>Multiple services / still exploring</option>
    </select></label>
    <label className="wide">Project Budget <small>(optional)</small><input name="budget" maxLength={150} placeholder="Amount or range, including currency"/></label>
    <label className="wide">Project Description<textarea name="description" rows={5} required maxLength={12000} placeholder="What would you like to build?"/></label>
    <p className="form-note wide">Prepare a text copy of your inquiry. Your details stay in this browser and the download is yours to keep.</p>
    <button className="action" type="submit">Download inquiry <span aria-hidden="true">↓</span></button>
    <p className="wide form-status" role="status">{message}</p>
  </form>;
}
