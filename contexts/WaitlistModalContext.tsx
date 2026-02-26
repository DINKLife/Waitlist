"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@heroui/modal";
import { Button } from "@heroui/button";

import { BRAND_COLORS } from "@/constants/brand";
import { FOUNDERS_TIERS } from "@/constants/founders-tiers";

type WaitlistModalContextValue = {
  openWaitlistModal: () => void;
  closeWaitlistModal: () => void;
};

const WaitlistModalContext = createContext<WaitlistModalContextValue | null>(
  null,
);

const ModalRoot = Modal as unknown as React.ComponentType<any>;

export function useWaitlistModal() {
  const ctx = useContext(WaitlistModalContext);

  if (!ctx)
    throw new Error(
      "useWaitlistModal must be used within WaitlistModalProvider",
    );

  return ctx;
}

export function WaitlistModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [error, setError] = useState<string | null>(null);
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const openWaitlistModal = useCallback(() => {
    setError(null);
    setLoadingTier(null);
    onOpen();
    // #region agent log
    fetch("http://127.0.0.1:7242/ingest/ce7c4f5c-37e4-4479-ae77-cd285fcb84b1", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "45aa29",
      },
      body: JSON.stringify({
        sessionId: "45aa29",
        runId: "post-fix",
        hypothesisId: "H9",
        location: "contexts/WaitlistModalContext.tsx:55",
        message: "Stripe modal opened",
        data: { tierCount: FOUNDERS_TIERS.length },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion agent log
  }, []);

  const closeWaitlistModal = useCallback(() => {
    onOpenChange();
  }, [onOpenChange]);

  const handleCheckout = async (tierId: string) => {
    setError(null);
    setLoadingTier(tierId);
    try {
      // #region agent log
      fetch(
        "http://127.0.0.1:7242/ingest/ce7c4f5c-37e4-4479-ae77-cd285fcb84b1",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Debug-Session-Id": "45aa29",
          },
          body: JSON.stringify({
            sessionId: "45aa29",
            runId: "post-fix",
            hypothesisId: "H10",
            location: "contexts/WaitlistModalContext.tsx:78",
            message: "Stripe checkout requested",
            data: { tierId },
            timestamp: Date.now(),
          }),
        },
      ).catch(() => {});
      // #endregion agent log

      const res = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tierId }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setLoadingTier(null);

        return;
      }

      if (data?.url) {
        // #region agent log
        fetch(
          "http://127.0.0.1:7242/ingest/ce7c4f5c-37e4-4479-ae77-cd285fcb84b1",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Debug-Session-Id": "45aa29",
            },
            body: JSON.stringify({
              sessionId: "45aa29",
              runId: "post-fix",
              hypothesisId: "H11",
              location: "contexts/WaitlistModalContext.tsx:109",
              message: "Stripe checkout redirecting",
              data: { tierId },
              timestamp: Date.now(),
            }),
          },
        ).catch(() => {});
        // #endregion agent log

        window.location.href = data.url;
        return;
      }

      setError("Stripe session did not return a redirect URL.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoadingTier(null);
    }
  };

  const value: WaitlistModalContextValue = {
    openWaitlistModal,
    closeWaitlistModal,
  };

  return (
    <WaitlistModalContext.Provider value={value}>
      {children}
      <ModalRoot
        isOpen={isOpen}
        placement="center"
        size="md"
        onOpenChange={(open: boolean) => {
          if (!open) closeWaitlistModal();
        }}
        classNames={{
          base: "border border-gray-200",
          header: "border-b border-gray-100",
          footer: "border-t border-gray-100",
        }}
      >
        <ModalContent>
          <div className="rounded-2xl overflow-hidden bg-white">
            <ModalHeader className="flex flex-col gap-1">
              <h2
                className="text-xl font-bold"
                style={{ color: BRAND_COLORS.primary.dark }}
              >
                Founders Club
              </h2>
              <p className="text-sm font-normal text-gray-600">
                Choose a founders tier to unlock early access and support the
                build. You'll be redirected to Stripe checkout.
              </p>
            </ModalHeader>
            <ModalBody>
              <div className="flex flex-col gap-3">
                {error && (
                  <p className="text-sm text-red-600" role="alert">
                    {error}
                  </p>
                )}
                <div className="grid gap-3 sm:grid-cols-3">
                  {FOUNDERS_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => handleCheckout(tier.id)}
                      className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-left shadow-sm transition hover:border-blue-200 hover:shadow-md"
                      aria-label={`Choose ${tier.name}`}
                      disabled={Boolean(loadingTier)}
                    >
                      <div className="text-sm font-semibold text-gray-900">
                        {tier.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {tier.priceLabel}
                      </div>
                      {loadingTier === tier.id && (
                        <div className="mt-2 text-xs text-blue-600">
                          Redirecting...
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button type="button" variant="light" onPress={closeWaitlistModal}>
                Close
              </Button>
            </ModalFooter>
          </div>
        </ModalContent>
      </ModalRoot>
    </WaitlistModalContext.Provider>
  );
}
