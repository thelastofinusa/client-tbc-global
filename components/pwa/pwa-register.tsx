"use client";

import * as React from "react";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

export function PwaRegister() {
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    const isLocalhost = LOCAL_HOSTS.has(window.location.hostname);
    const shouldEnable = process.env.NODE_ENV === "production" && !isLocalhost;

    if (!shouldEnable) {
      void navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          void registration.unregister();
        }
      });

      if ("caches" in window) {
        void caches.keys().then((keys) => {
          for (const key of keys) {
            if (key.startsWith("tbcg-pwa-")) {
              void caches.delete(key);
            }
          }
        });
      }
      return;
    }

    const register = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Ignore registration errors in unsupported/restricted contexts
      });
    };

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}
