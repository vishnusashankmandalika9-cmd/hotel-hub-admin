import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BedDouble, Plus, LogOut as Checkout, Eye, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { ALL_ROOMS, auth, floorOf, hotelStore } from "@/lib/hotel-store";
import { useCustomers } from "@/hooks/use-hotel";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Aurora Grand Admin" },
      { name: "description", content: "Manage guests, room availability and check-outs." },
    ],
  }),
  beforeLoad: () => {
    if (typeof window !== "undefined" && !auth.isLoggedIn()) {
      throw redirect({ to: "/login" });
    }
  },
  component: Dashboard,
});

function fmtDate(ts: number) {
  return new Date(ts).toLocaleString(undefined, {
    dateStyle: "medium", timeStyle: "short",
  });
}

function Dashboard() {
  const customers = useCustomers();
  const occupied = useMemo(() => new Set(customers.map((c) => c.room)), [customers]);
  const available = ALL_ROOMS.filter((r) => !occupied.has(r));

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-6 py-10 space-y-10">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl tracking-tight">Front Desk</h1>
            <p className="text-muted-foreground mt-1">
              {customers.length} guest{customers.length === 1 ? "" : "s"} in-house · {available.length} of {ALL_ROOMS.length} rooms available
            </p>
          </div>
          <AddCustomerDialog availableRooms={available} />
        </section>

        <RoomGrid occupied={occupied} />

        <section>
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-serif text-xl">Current Guests</h2>
          </div>

          <div className="rounded-2xl border bg-card overflow-hidden" style={{ boxShadow: "var(--shadow-card)" }}>
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary/60 hover:bg-secondary/60">
                  <TableHead>Guest</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Floor</TableHead>
                  <TableHead>Checked in</TableHead>
                  <TableHead>Services</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                      No guests yet. Click <span className="font-medium text-foreground">Add Guest</span> to check one in.
                    </TableCell>
                  </TableRow>
                )}
                {customers.map((c) => (
                  <TableRow key={c.id} className="group">
                    <TableCell className="font-medium">
                      <Link to="/guests/$id" params={{ id: c.id }} className="hover:underline underline-offset-4">
                        {c.firstName} {c.lastName}
                      </Link>
                    </TableCell>
                    <TableCell><Badge variant="secondary" className="font-mono">{c.room}</Badge></TableCell>
                    <TableCell>Floor {floorOf(c.room)}</TableCell>
                    <TableCell className="text-muted-foreground">{fmtDate(c.checkInAt)}</TableCell>
                    <TableCell>{c.services.length}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link to="/guests/$id" params={{ id: c.id }}>
                            <Eye className="h-4 w-4 mr-1.5" /> Details
                          </Link>
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={async () => {
                            try {
                              await hotelStore.checkout(c.id);
                              toast.success(`Room ${c.room} checked out`);
                            } catch (e) {
                              toast.error((e as Error).message);
                            }
                          }}
                        >
                          <Checkout className="h-4 w-4 mr-1.5" /> Checkout
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </main>
    </div>
  );
}

function RoomGrid({ occupied }: { occupied: Set<number> }) {
  return (
    <section>
      <div className="flex items-center gap-2 mb-4">
        <BedDouble className="h-4 w-4 text-muted-foreground" />
        <h2 className="font-serif text-xl">Room Availability</h2>
        <div className="ml-auto flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-accent" />Available</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-primary" />Occupied</span>
        </div>
      </div>

      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((floor) => (
          <div key={floor} className="rounded-xl border bg-card p-4 flex items-center gap-4" style={{ boxShadow: "var(--shadow-card)" }}>
            <div className="w-20 shrink-0">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Floor</div>
              <div className="font-serif text-2xl">{floor}</div>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 flex-1">
              {Array.from({ length: 10 }, (_, i) => floor * 100 + i + 1).map((room) => {
                const taken = occupied.has(room);
                return (
                  <div
                    key={room}
                    className={
                      "h-10 rounded-md grid place-items-center text-sm font-mono border transition-colors " +
                      (taken
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-accent/20 text-foreground border-accent/40")
                    }
                    title={taken ? "Occupied" : "Available"}
                  >
                    {room}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function AddCustomerDialog({ availableRooms }: { availableRooms: number[] }) {
  const [open, setOpen] = useState(false);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [room, setRoom] = useState<string>("");

  function reset() { setFirst(""); setLast(""); setRoom(""); }

  async function submit() {
    if (!first.trim() || !last.trim() || !room) {
      toast.error("Please fill all fields");
      return;
    }
    try {
      await hotelStore.addCustomer({ firstName: first, lastName: last, room: Number(room) });
      toast.success(`${first} ${last} checked in to room ${room}`);
      reset();
      setOpen(false);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>
        <Button size="lg" disabled={availableRooms.length === 0}>
          <Plus className="h-4 w-4 mr-2" /> Add Guest
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif">Check in a new guest</DialogTitle>
          <DialogDescription>Only available rooms are shown.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="fn">First name</Label>
              <Input id="fn" value={first} onChange={(e) => setFirst(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ln">Last name</Label>
              <Input id="ln" value={last} onChange={(e) => setLast(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Room</Label>
            <Select value={room} onValueChange={setRoom}>
              <SelectTrigger><SelectValue placeholder="Select a room" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {[1, 2, 3, 4, 5].map((floor) => {
                  const rooms = availableRooms.filter((r) => floorOf(r) === floor);
                  if (rooms.length === 0) return null;
                  return (
                    <div key={floor}>
                      <div className="px-2 py-1.5 text-xs uppercase tracking-wider text-muted-foreground">Floor {floor}</div>
                      {rooms.map((r) => (
                        <SelectItem key={r} value={String(r)} className="font-mono">{r}</SelectItem>
                      ))}
                    </div>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit}>Check in</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
