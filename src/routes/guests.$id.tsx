import { createFileRoute, redirect, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, BedDouble, Calendar, Coffee, ConciergeBell, LogOut as Checkout, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { auth, floorOf, hotelStore, type ServiceEntry } from "@/lib/hotel-store";
import { useCustomer } from "@/hooks/use-hotel";

export const Route = createFileRoute("/guests/$id")({
  head: () => ({
    meta: [
      { title: "Guest details — Aurora Grand Admin" },
      { name: "description", content: "Guest profile and opted services." },
    ],
  }),
  beforeLoad: () => {
    if (typeof window !== "undefined" && !auth.isLoggedIn()) {
      throw redirect({ to: "/login" });
    }
  },
  component: GuestDetail,
  notFoundComponent: () => (
    <div className="min-h-screen grid place-items-center">
      <div className="text-center">
        <p className="text-muted-foreground">Guest not found.</p>
        <Button asChild className="mt-4"><Link to="/dashboard">Back to dashboard</Link></Button>
      </div>
    </div>
  ),
});

function fmt(ts: number) {
  return new Date(ts).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function GuestDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const customer = useCustomer(id);

  if (!customer) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-6 py-16 text-center">
          <p className="text-muted-foreground">This guest has checked out or doesn't exist.</p>
          <Button asChild className="mt-4"><Link to="/dashboard">Back to dashboard</Link></Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-6 py-10 space-y-8">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/dashboard"><ArrowLeft className="h-4 w-4 mr-2" /> Back to front desk</Link>
        </Button>

        <section
          className="rounded-2xl p-8 text-primary-foreground"
          style={{ background: "var(--gradient-hero)", boxShadow: "var(--shadow-elegant)" }}
        >
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full grid place-items-center text-primary" style={{ background: "var(--gradient-gold)" }}>
                <User className="h-7 w-7" />
              </div>
              <div>
                <h1 className="font-serif text-3xl">{customer.firstName} {customer.lastName}</h1>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-2 text-sm text-primary-foreground/80">
                  <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4" /> Room <span className="font-mono">{customer.room}</span> · Floor {floorOf(customer.room)}</span>
                  <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Checked in {fmt(customer.checkInAt)}</span>
                </div>
              </div>
            </div>
            <Button
              variant="secondary"
              onClick={async () => {
                try {
                  await hotelStore.checkout(customer.id);
                  toast.success(`Room ${customer.room} checked out`);
                  navigate({ to: "/dashboard" });
                } catch (e) {
                  toast.error((e as Error).message);
                }
              }}
            >
              <Checkout className="h-4 w-4 mr-2" /> Checkout
            </Button>
          </div>
        </section>

        <ServicesSection customerId={customer.id} services={customer.services} />
      </main>
    </div>
  );
}

function ServicesSection({ customerId, services }: { customerId: string; services: ServiceEntry[] }) {
  const [tab, setTab] = useState<ServiceEntry["type"]>("Food Service");
  const [note, setNote] = useState("");

  async function add() {
    try {
      await hotelStore.addService(customerId, tab, note);
      setNote("");
      toast.success(`${tab} logged`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <section className="rounded-2xl border bg-card p-6" style={{ boxShadow: "var(--shadow-card)" }}>
      <div className="flex items-center gap-2 mb-5">
        <ConciergeBell className="h-5 w-5 text-accent" />
        <h2 className="font-serif text-xl">Services</h2>
        <Badge variant="secondary" className="ml-auto">{services.length} total</Badge>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as ServiceEntry["type"])}>
        <TabsList className="grid w-full grid-cols-2 max-w-sm">
          <TabsTrigger value="Food Service"><Coffee className="h-4 w-4 mr-1.5" /> Food</TabsTrigger>
          <TabsTrigger value="Room Service"><ConciergeBell className="h-4 w-4 mr-1.5" /> Room</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="note" className="text-xs text-muted-foreground">Note (optional)</Label>
              <Input
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={tab === "Food Service" ? "e.g. Continental breakfast for 2" : "e.g. Extra towels & turndown"}
                onKeyDown={(e) => e.key === "Enter" && add()}
              />
            </div>
            <Button onClick={add} className="sm:self-end">Log {tab.split(" ")[0]}</Button>
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-6 space-y-2">
        {services.length === 0 && (
          <p className="text-sm text-muted-foreground py-8 text-center">No services logged yet.</p>
        )}
        {services.map((s) => (
          <div key={s.id} className="flex items-center gap-3 rounded-lg border bg-background/50 p-3">
            <div className={"h-9 w-9 rounded-md grid place-items-center " + (s.type === "Food Service" ? "bg-accent/30 text-accent-foreground" : "bg-secondary text-secondary-foreground")}>
              {s.type === "Food Service" ? <Coffee className="h-4 w-4" /> : <ConciergeBell className="h-4 w-4" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium">{s.type}</div>
              {s.note && <div className="text-sm text-muted-foreground truncate">{s.note}</div>}
            </div>
            <div className="text-xs text-muted-foreground whitespace-nowrap">{fmt(s.at)}</div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => { void hotelStore.removeService(customerId, s.id); }}
              aria-label="Remove service"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
