"use client";

import { useEffect } from "react";

/**
 * Fades/slides in every [data-reveal] element as it scrolls into view.
 * Elements are only hidden after this runs (it adds .js-reveal to <html>),
 * so without JS — or before hydration — content is simply visible.
 * Mark elements with `{...reveal(delayMs)}` from "@/lib/reveal".
 *
 * The portfolio sections stream in behind <Suspense> after this mounts, so
 * a MutationObserver picks up [data-reveal] elements added later too —
 * otherwise they'd stay hidden under .js-reveal forever.
 */
export default function ScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const root = document.documentElement;
    const seen = new WeakSet<Element>();

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    function track(el: HTMLElement, initial: boolean) {
      if (seen.has(el)) return;
      seen.add(el);
      // On first load, anything already on screen is shown immediately (no
      // flash). Later arrivals animate in, even if they land in view.
      if (initial && el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add("is-visible");
      } else {
        io.observe(el);
      }
    }

    function scan(node: ParentNode, initial: boolean) {
      if (node instanceof HTMLElement && node.hasAttribute("data-reveal")) {
        track(node, initial);
      }
      node
        .querySelectorAll<HTMLElement>("[data-reveal]")
        .forEach((el) => track(el, initial));
    }

    scan(document, true);
    root.classList.add("js-reveal");

    const mo = new MutationObserver((mutations) => {
      mutations.forEach((m) =>
        m.addedNodes.forEach((n) => {
          if (n instanceof HTMLElement) scan(n, false);
        })
      );
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  return null;
}
