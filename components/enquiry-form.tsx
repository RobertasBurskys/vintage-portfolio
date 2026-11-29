"use client";
import { useState } from "react";
export function EnquiryForm() {
  const [sent,setSent] = useState(false);
  return <form className="enquiry-form" action="mailto:hello@liustra.ru" method="post" encType="text/plain" onSubmit={()=>setSent(true)}>
    <label>Your name<input name="name" required placeholder="Name"/></label>
    <label>Email address<input name="email" type="email" required placeholder="you@example.com"/></label>
    <label>Message<textarea name="message" rows={5} required placeholder="Tell us what you would like to know..."/></label>
    <button className="button-dark" type="submit">Send enquiry ↗</button>
    {sent && <small>Your email application should open to send this enquiry.</small>}
    <small>For now, this form opens your email application. A server-backed enquiry inbox can be added in the next iteration.</small>
  </form>;
}
