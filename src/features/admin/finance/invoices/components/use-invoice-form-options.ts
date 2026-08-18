"use client";

import * as React from "react";

import { useAccountsList } from "@/shared/hooks/use-accounts";
import { useClients } from "@/shared/hooks/use-clients";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { usePaymentMethodsList } from "@/shared/hooks/use-payment-methods";
import { usePaymentsList } from "@/shared/hooks/use-payment-records";
import { useServicesList } from "@/shared/hooks/use-services";

import {
  formatInvoiceClientOptionLabel,
  getFallbackPaymentMethods,
} from "./invoice-create-schema";

import { getAccountCurrencyCode } from "@/shared/lib/api";

export function useInvoiceFormOptions() {
  const [clientSearch, setClientSearch] = React.useState("");
  const [paymentSearch, setPaymentSearch] = React.useState("");
  const [clientLabelsById, setClientLabelsById] = React.useState<Record<string, string>>({});
  const debouncedClientSearch = useDebouncedValue(clientSearch, 300);
  const debouncedPaymentSearch = useDebouncedValue(paymentSearch, 300);

  const { data: servicesData } = useServicesList({ per_page: 9999 });
  const {
    data: clientsData,
    isLoading: isClientsLoading,
    isFetching: isClientsFetching,
  } = useClients({
    per_page: 20,
    search: debouncedClientSearch.trim() || undefined,
  });
  const { data: accountsData } = useAccountsList({ per_page: 100 });
  const { data: paymentMethodsData } = usePaymentMethodsList({ per_page: 100 });
  const { data: paymentsData, isLoading: isPaymentsLoading } = usePaymentsList({
    per_page: 10,
    search: debouncedPaymentSearch.trim() || undefined,
  });

  const services = Array.isArray(servicesData) ? servicesData : servicesData?.data ?? [];

  const clients = React.useMemo(() => {
    const raw = Array.isArray(clientsData) ? clientsData : clientsData?.data ?? [];
    return raw.map((client) => ({
      id: client.id,
      name:
        client.name ??
        [client.name, client.second_name, client.last_name, client.second_last_name]
          .filter(Boolean)
          .join(" "),
      email: client.email,
    }));
  }, [clientsData]);

  React.useEffect(() => {
    if (clients.length === 0) {
      return;
    }

    setClientLabelsById((current) => {
      const next = { ...current };

      for (const client of clients) {
        next[String(client.id)] = formatInvoiceClientOptionLabel(client);
      }

      return next;
    });
  }, [clients]);

  const accounts = React.useMemo(() => {
    const raw = Array.isArray(accountsData) ? accountsData : accountsData?.data ?? [];
    return raw.map((account) => ({
      id: account.id,
      name: account.name,
      nro_account: account.nro_account,
      currency: getAccountCurrencyCode(account),
      balance: account.balance,
    }));
  }, [accountsData]);

  const paymentMethods = React.useMemo(() => {
    const raw = Array.isArray(paymentMethodsData)
      ? paymentMethodsData
      : paymentMethodsData?.data ?? [];

    if (raw.length > 0) {
      return raw.map((method) => ({
        id: method.id,
        name: method.name,
        has_igtf: method.has_igtf,
      }));
    }

    return getFallbackPaymentMethods();
  }, [paymentMethodsData]);

  const existingPayments = React.useMemo(() => {
    const raw = Array.isArray(paymentsData) ? paymentsData : paymentsData?.data ?? [];
    return raw.map((payment) => ({
      id: payment.id,
      reference: payment.reference,
      date_payment: payment.date_payment,
      amount: Number(payment.amount) || 0,
      account: payment.account,
      payment_method: payment.payment_method,
      description: payment.description,
    }));
  }, [paymentsData]);

  return {
    services,
    clients,
    clientLabelsById,
    clientSearch,
    setClientSearch,
    isClientsLoading: isClientsLoading || isClientsFetching,
    accounts,
    paymentMethods,
    existingPayments,
    paymentSearch,
    setPaymentSearch,
    isPaymentsLoading,
  };
}