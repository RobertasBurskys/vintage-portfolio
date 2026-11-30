"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
export function AdminLogin() {
  const [email,setEmail] = useState(""); const [password,setPassword] = useState("");
  const [error,setError] = useState(""); const [busy,setBusy] = useState(false);
  const router = useRouter();
  async function submit(e:React.FormEvent) { e.preventDefault(); setBusy(true); setError("");
    const {error} = await createClient().auth.signInWithPassword({email,password});
    if (error) {setError(error.message);setBusy(false);} else {router.refresh();}
  }
  return <form className="admin-form" onSubmit={submit}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
    <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>
    {error && <p className="form-error">{error}</p>}<button className="button-dark" disabled={busy}>{busy?"Signing in…":"Sign in ↗"}</button></form>;
}
