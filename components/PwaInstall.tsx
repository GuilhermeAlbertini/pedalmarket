"use client";

import { useEffect, useState } from "react";

const CONSENT_KEY = "pm_cookie_consent"; // must match CookieConsent.tsx
const INSTALL_DISMISSED_KEY = "pwa-install-dismissed";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
  prompt(): Promise<void>;
}

function hasConsent(): boolean {
  try {
    const val = localStorage.getItem(CONSENT_KEY);
    return val !== null; // any recorded choice (accept or decline) means the user interacted
  } catch { return false; }
}

function isInstallDismissed(): boolean {
  try {
    const val = localStorage.getItem(INSTALL_DISMISSED_KEY);
    if (!val) return false;
    const { ts } = JSON.parse(val) as { ts: number };
    return Date.now() - ts < 7 * 24 * 60 * 60 * 1000; // 7 days
  } catch { return false; }
}

function dismissInstall() {
  try {
    localStorage.setItem(INSTALL_DISMISSED_KEY, JSON.stringify({ ts: Date.now() }));
  } catch { /* ignore */ }
}

export default function PwaInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // SSR guard — none of the APIs below exist on the server
    if (typeof window === "undefined") return;
    // Never register service worker in development (would break HMR)
    if (process.env.NODE_ENV === "development") return;

    function registerSW() {
      if ("serviceWorker" in navigator) {
        const swUrl = `/sw.js?v=${process.env.NEXT_PUBLIC_BUILD_ID || 'local'}`;
        navigator.serviceWorker.register(swUrl).catch((err) => {
          console.warn("[PwaInstall] SW registration failed:", err);
        });
      }
    }

    // Register service worker only after consent has been given
    if (!hasConsent()) {
      // Poll every 500ms until consent is given (max 60s)
      let tries = 0;
      const interval = setInterval(() => {
        tries++;
        if (hasConsent() || tries > 120) {
          clearInterval(interval);
          if (hasConsent()) registerSW();
        }
      }, 500);
      return () => clearInterval(interval);
    }
    registerSW();
  }, []);

  useEffect(() => {
    // SSR guard
    if (typeof window === "undefined") return;

    // Don't show the banner if the user already dismissed it recently
    if (isInstallDismissed()) return;

    const handler = (e: Event) => {
      e.preventDefault();
      // Don't show install banner until cookie consent has been given
      if (!hasConsent()) return;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  function handleInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    setDeferredPrompt(null);
    setVisible(false);
  }

  function handleDismiss() {
    dismissInstall();
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="banner"
      aria-label="Instalar aplicativo"
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between gap-3 px-4 py-3 text-white"
      style={{
        background: "#1E3A5F",
        paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <p className="text-sm font-medium leading-tight flex-1 min-w-0">
        Instale o PedalMarket no seu celular
      </p>
      <button
        onClick={handleInstall}
        className="shrink-0 rounded-md bg-[#F97316] px-4 py-1.5 text-sm font-semibold text-white hover:bg-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 transition-colors"
      >
        Instalar
      </button>
      <button
        onClick={handleDismiss}
        aria-label="Fechar"
        className="shrink-0 p-1 rounded text-white/70 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
      >
        ✕
      </button>
    </div>
  );
}
