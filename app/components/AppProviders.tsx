"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createStore, useStore } from "zustand";

export const emptyJobFilters = { search: "", category: "", type: "" };
type JobFilters = typeof emptyJobFilters;
type JobFilterState = {
  filters: JobFilters;
  source: string | null;
  update: (filters: JobFilters, source: string | null) => void;
};

const createJobFilterStore = () => createStore<JobFilterState>((set) => ({
  filters: emptyJobFilters,
  source: null,
  update: (filters, source) => set({ filters, source }),
}));
const JobFilterContext = createContext<ReturnType<typeof createJobFilterStore> | null>(null);

export function useJobFilters<T>(selector: (state: JobFilterState) => T) {
  const store = useContext(JobFilterContext);
  if (!store) throw new Error("Job filters need AppProviders.");
  return useStore(store, selector);
}

export default function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: false, refetchOnWindowFocus: false } },
  }));
  const [filterStore] = useState(createJobFilterStore);

  return (
    <QueryClientProvider client={queryClient}>
      <JobFilterContext.Provider value={filterStore}>{children}</JobFilterContext.Provider>
    </QueryClientProvider>
  );
}
