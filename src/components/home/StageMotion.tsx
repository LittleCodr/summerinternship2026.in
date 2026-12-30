"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { stage } from "./FilmMap";
import s from "./Stage.module.css";

/** How long the film runs, on the timeline where the opening zoom takes 0.24 */
const FILM = 1.25;

/** Loads GSAP after the page is interactive and drives the scene from scroll position. */
export default function StageMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let undo = () => {};
    let gone = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      await document.fonts.ready;
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
      const $ = <T extends Element = HTMLElement>(q: string) => el.querySelector<T>(q)!;
      const film = $(`.${s.film}`);
      const play = { p: 0 };
      const small = innerWidth < 760;

      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.5 } });
        // Hero zoom: near layers grow fastest, so the camera seems to fly over the trees
        const zoom = [1.12, 1.3, 1.75, 2.7, 4.4];
        el.querySelectorAll<HTMLElement>("[data-layer]").forEach((layer, i) => {
          tl.to(layer, { scale: zoom[i], yPercent: [0, 2, 9, 26, 52][i], ease: "power1.in", duration: 0.24 }, 0);
        });
        tl.to(`.${s.head}`, { yPercent: small ? 10 : 26, scale: 0.96, transformOrigin: "0 0", duration: 0.2 }, 0)
          .to(`.${s.head}`, { opacity: 0, duration: 0.05 }, 0.14)
          .to(`.${s.dock}`, { yPercent: 60, autoAlpha: 0, duration: 0.06 }, 0.025)
          .to("[data-road]", { attr: { startOffset: "-34%" }, duration: 0.24 }, 0)
          .to(`.${s.sun}`, { scale: 1.5, duration: 0.24, ease: "power1.in" }, 0)
          .fromTo(film, { "--reveal": "0%" }, { "--reveal": "125%", duration: 0.17, ease: "power2.in" }, 0.09)
          .to(play, { p: 1, duration: FILM }, 0.2)
          .to(`.${s.skip}`, { autoAlpha: 1, duration: 0.03 }, 0.25);
        const caps = gsap.utils.toArray<HTMLElement>("[data-cap]").sort((a, b) => +a.dataset.cap! - +b.dataset.cap!);
        const cues = [[0.25, 0.37], [0.57, 1.1], [1.26, 2]];
        caps.forEach((c, i) => {
          tl.fromTo(c.querySelectorAll(".rise > span"), { yPercent: 112 }, { yPercent: 0, duration: 0.045, stagger: 0.012, ease: "power3.out" }, cues[i][0])
            .fromTo(c, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, cues[i][0]);
          if (cues[i][1] < 2) tl.to(c, { autoAlpha: 0, y: -30, duration: 0.03 }, cues[i][1]);
        });
        tl.to({}, { duration: 0.02 }, 0.2 + FILM);
      }, el);

      // Only paint while the film can be seen
      let seen = false;
      const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
      io.observe(el);
      const paint = (time: number) => {
        if (!seen || (play.p <= 0 && el.getBoundingClientRect().top >= 0)) return;
        stage.film?.draw(play.p, time, play.p * 1.4);
      };
      gsap.ticker.add(paint);

      // Layers lean a little with the pointer
      const layers = [...el.querySelectorAll<HTMLElement>("[data-layer] > svg")].map((l) => gsap.quickTo(l, "x", { duration: 0.9, ease: "power3" }));
      const lean = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || !seen || play.p > 0) return;
        const x = e.clientX / innerWidth - 0.5;
        layers.forEach((q, i) => q(-x * [4, 9, 18, 30, 46][i]));
      };
      addEventListener("pointermove", lean, { passive: true });
      let lastW = innerWidth;
      const ro = new ResizeObserver(() => { if (innerWidth !== lastW || !small) { lastW = innerWidth; stage.film?.layout(); } });
      ro.observe(film);
      undo = () => { ctx.revert(); io.disconnect(); ro.disconnect(); gsap.ticker.remove(paint); removeEventListener("pointermove", lean); };
    })();
    return () => { gone = true; undo(); };
  }, []);
  return <section ref={root} className={s.stage} aria-label="Introduction">{children}</section>;
}
