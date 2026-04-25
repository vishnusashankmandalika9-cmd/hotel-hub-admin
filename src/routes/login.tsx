import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Hotel } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth } from "@/lib/hotel-store";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Admin Login — Aurora Grand Hotel" },
      { name: "description", content: "Sign in to the Aurora Grand hotel admin portal." },
    ],
  }),
  beforeLoad: () => {
    if (typeof window !== "undefined" && auth.isLoggedIn()) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (auth.login(user, pass)) {
      navigate({ to: "/dashboard" });
    } else {
      setErr("Invalid credentials. Try admin / admin123");
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 text-primary-foreground" style={{ background: "var(--gradient-hero)" }}>
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 rounded-lg grid place-items-center" style={{ background: "var(--gradient-gold)" }}>
            <Hotel className="h-5 w-5 text-primary" />
          </span>
          <div className="font-serif text-xl">Aurora Grand</div>
        </div>
        <div>
          <h1 className="font-serif text-5xl leading-tight">Welcome back.</h1>
          <p className="mt-4 text-primary-foreground/75 max-w-md">
            Manage check-ins, room availability and guest services with a single elegant dashboard.
          </p>
        </div>
        <div className="text-xs text-primary-foreground/60">© Aurora Grand Hospitality</div>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={onSubmit} className="w-full max-w-sm space-y-6 rounded-2xl border bg-card p-8" style={{ boxShadow: "var(--shadow-elegant)" }}>
          <div>
            <h2 className="font-serif text-2xl">Admin sign in</h2>
            <p className="text-sm text-muted-foreground mt-1">Enter your credentials to continue.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="user">Username</Label>
            <Input id="user" value={user} onChange={(e) => setUser(e.target.value)} placeholder="admin" autoFocus />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pass">Password</Label>
            <Input id="pass" type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••••" />
          </div>

          {err && <p className="text-sm text-destructive">{err}</p>}

          <Button type="submit" className="w-full">Sign in</Button>
          <p className="text-xs text-muted-foreground text-center">
            Demo credentials: <span className="font-mono">admin</span> / <span className="font-mono">admin123</span>
          </p>
        </form>
      </div>
    </div>
  );
}
