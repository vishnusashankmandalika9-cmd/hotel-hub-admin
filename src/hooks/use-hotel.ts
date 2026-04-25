import { useSyncExternalStore } from "react";
import { hotelStore, type Customer } from "@/lib/hotel-store";

export function useCustomers(): Customer[] {
  return useSyncExternalStore(
    hotelStore.subscribe,
    () => hotelStore.getCustomers(),
    () => [],
  );
}

export function useCustomer(id: string): Customer | undefined {
  return useSyncExternalStore(
    hotelStore.subscribe,
    () => hotelStore.getCustomer(id),
    () => undefined,
  );
}
