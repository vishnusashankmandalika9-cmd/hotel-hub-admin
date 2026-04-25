// Firestore-backed store for customers + a tiny pub/sub via onSnapshot.
import {
  collection, doc, addDoc, deleteDoc, updateDoc, onSnapshot,
  query, orderBy, serverTimestamp, getDocs, where,
} from "firebase/firestore";
import { db } from "./firebase";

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

const AUTH_KEY = "hotel.auth.v1";
const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";
const CUSTOMERS = "customers";

type Listener = () => void;
const listeners = new Set<Listener>();
let cache: Customer[] = [];
let unsubscribe: (() => void) | null = null;
let started = false;

function notify() {
  listeners.forEach((l) => l());
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  const q = query(collection(db, CUSTOMERS), orderBy("checkInAt", "desc"));
  unsubscribe = onSnapshot(
    q,
    (snap) => {
      cache = snap.docs.map((d) => {
        const data = d.data() as Omit<Customer, "id">;
        return { id: d.id, ...data, services: data.services ?? [] };
      });
      notify();
    },
    (err) => {
      console.error("Firestore listen error:", err);
    },
  );
}

export const hotelStore = {
  subscribe(l: Listener) {
    start();
    listeners.add(l);
    return () => {
      listeners.delete(l);
      if (listeners.size === 0 && unsubscribe) {
        unsubscribe();
        unsubscribe = null;
        started = false;
      }
    };
  },
  getCustomers(): Customer[] {
    return cache;
  },
  getCustomer(id: string): Customer | undefined {
    return cache.find((c) => c.id === id);
  },
  async addCustomer(input: { firstName: string; lastName: string; room: number }) {
    // Guard against double-booking (cache check + server check).
    if (cache.some((c) => c.room === input.room)) {
      throw new Error(`Room ${input.room} is already occupied`);
    }
    const existing = await getDocs(
      query(collection(db, CUSTOMERS), where("room", "==", input.room)),
    );
    if (!existing.empty) {
      throw new Error(`Room ${input.room} is already occupied`);
    }
    await addDoc(collection(db, CUSTOMERS), {
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      room: input.room,
      checkInAt: Date.now(),
      services: [],
      createdAt: serverTimestamp(),
    });
  },
  async checkout(id: string) {
    await deleteDoc(doc(db, CUSTOMERS, id));
  },
  async addService(customerId: string, type: ServiceEntry["type"], note?: string) {
    const c = cache.find((x) => x.id === customerId);
    if (!c) return;
    const entry: ServiceEntry = {
      id: crypto.randomUUID(),
      type,
      note: note?.trim() || undefined,
      at: Date.now(),
    };
    await updateDoc(doc(db, CUSTOMERS, customerId), {
      services: [entry, ...(c.services ?? [])],
    });
  },
  async removeService(customerId: string, serviceId: string) {
    const c = cache.find((x) => x.id === customerId);
    if (!c) return;
    await updateDoc(doc(db, CUSTOMERS, customerId), {
      services: (c.services ?? []).filter((s) => s.id !== serviceId),
    });
  },
};

export const ALL_ROOMS: number[] = Array.from({ length: 5 }, (_, f) =>
  Array.from({ length: 10 }, (_, r) => (f + 1) * 100 + (r + 1)),
).flat();

export function floorOf(room: number) {
  return Math.floor(room / 100);
}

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
