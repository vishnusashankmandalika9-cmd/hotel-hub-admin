// Simple localStorage-backed store for customers + a tiny pub/sub so React re-renders.

export type ServiceEntry = {
  id: string;
  type: "Food Service" | "Room Service";
  note?: string;
  at: number;
};

export type Customer = {
  id: string;
  firstName: string;
  lastName: string;
  room: number;
  checkInAt: number;
  services: ServiceEntry[];
};

const KEY = "hotel.customers.v1";
const AUTH_KEY = "hotel.auth.v1";

const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";

type Listener = () => void;
const listeners = new Set<Listener>();

function read(): Customer[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Customer[]) : [];
  } catch {
    return [];
  }
}

function write(list: Customer[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  listeners.forEach((l) => l());
}

export const hotelStore = {
  subscribe(l: Listener) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  getCustomers(): Customer[] {
    return read();
  },
  getCustomer(id: string): Customer | undefined {
    return read().find((c) => c.id === id);
  },
  addCustomer(input: { firstName: string; lastName: string; room: number }) {
    const list = read();
    if (list.some((c) => c.room === input.room)) {
      throw new Error(`Room ${input.room} is already occupied`);
    }
    const c: Customer = {
      id: crypto.randomUUID(),
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      room: input.room,
      checkInAt: Date.now(),
      services: [],
    };
    write([c, ...list]);
    return c;
  },
  checkout(id: string) {
    write(read().filter((c) => c.id !== id));
  },
  addService(customerId: string, type: ServiceEntry["type"], note?: string) {
    const list = read();
    const idx = list.findIndex((c) => c.id === customerId);
    if (idx === -1) return;
    list[idx] = {
      ...list[idx],
      services: [
        { id: crypto.randomUUID(), type, note: note?.trim() || undefined, at: Date.now() },
        ...list[idx].services,
      ],
    };
    write(list);
  },
  removeService(customerId: string, serviceId: string) {
    const list = read();
    const idx = list.findIndex((c) => c.id === customerId);
    if (idx === -1) return;
    list[idx] = {
      ...list[idx],
      services: list[idx].services.filter((s) => s.id !== serviceId),
    };
    write(list);
  },
};

// All rooms: floors 1..5, rooms F01..F10  -> 101..110, 201..210, ...
export const ALL_ROOMS: number[] = Array.from({ length: 5 }, (_, f) =>
  Array.from({ length: 10 }, (_, r) => (f + 1) * 100 + (r + 1)),
).flat();

export function floorOf(room: number) {
  return Math.floor(room / 100);
}

// --- auth ---
export const auth = {
  isLoggedIn(): boolean {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(AUTH_KEY) === "1";
  },
  login(user: string, pass: string): boolean {
    if (user === ADMIN_USER && pass === ADMIN_PASS) {
      localStorage.setItem(AUTH_KEY, "1");
      return true;
    }
    return false;
  },
  logout() {
    localStorage.removeItem(AUTH_KEY);
  },
};
