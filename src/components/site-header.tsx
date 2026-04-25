import { Link, useNavigate } from "@tanstack/react-router";
import { Hotel, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/hotel-store";

export function SiteHeader() {
  const navigate = useNavigate();
  return (
    <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-30">
      <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <span className="h-9 w-9 rounded-lg grid place-items-center text-primary-foreground" style={{ background: "var(--gradient-gold)" }}>
            <Hotel className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="font-serif text-lg font-semibold tracking-tight">Aurora Grand</div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Admin Portal</div>
          </div>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            auth.logout();
            navigate({ to: "/login" });
          }}
        >
          <LogOut className="h-4 w-4 mr-2" /> Logout
        </Button>
      </div>
    </header>
  );
}
