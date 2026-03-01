"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // No refetch en window focus para evitar llamadas excesivas
        refetchOnWindowFocus: false,
        // Reintentar una vez en caso de error
        retry: 1,
        // Datos se consideran frescos por 30 segundos
        staleTime: 30 * 1000,
        // Cache se mantiene 5 minutos después de que el componente desmonta
        gcTime: 5 * 60 * 1000,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient() {
  if (typeof window === "undefined") {
    // Server: siempre crear un nuevo query client
    return makeQueryClient();
  }
  // Browser: reutilizar el mismo query client
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}

interface QueryProviderProps {
  children: React.ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
