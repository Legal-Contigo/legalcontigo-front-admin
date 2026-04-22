"use client";

import * as React from "react";

import { useApiLawyerOptions } from "@/shared/hooks/use-api-lawyer-options";
import { useCasesList } from "@/shared/hooks/use-cases";
import { useClients } from "@/shared/hooks/use-clients";
import { useServicesList } from "@/shared/hooks/use-services";
import { useSubjectsList } from "@/shared/hooks/use-subjects";

export function useEstimateFormOptions() {
  const { lawyers: lawyerOptions } = useApiLawyerOptions();
  const { data: clientsData } = useClients({ per_page: 100 });
  const { data: subjectsData } = useSubjectsList({ remove_pagination: 1 });
  const { data: casesData } = useCasesList({ per_page: 100 });
  const { data: servicesData } = useServicesList({ per_page: 100 });

  const lawyers = React.useMemo(
    () => lawyerOptions.map((lawyer) => ({ id: lawyer.id, name: lawyer.name })),
    [lawyerOptions],
  );

  const clients = React.useMemo(() => {
    const raw = Array.isArray(clientsData) ? clientsData : clientsData?.data ?? [];
    return raw.map((client) => ({
      id: client.id,
      name:
        client.name ??
        [client.name, client.second_name, client.last_name, client.second_last_name]
          .filter(Boolean)
          .join(" "),
    }));
  }, [clientsData]);

  const subjects = Array.isArray(subjectsData) ? subjectsData : subjectsData?.data ?? [];

  const cases = React.useMemo(() => {
    const raw = Array.isArray(casesData) ? casesData : casesData?.data ?? [];
    return raw
      .filter((item) => item.code != null)
      .map((item) => ({ id: item.id, code: item.code as string }));
  }, [casesData]);

  const services = Array.isArray(servicesData) ? servicesData : servicesData?.data ?? [];

  return {
    lawyers,
    clients,
    subjects,
    cases,
    services,
  };
}