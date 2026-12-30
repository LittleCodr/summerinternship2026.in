/** Queues analytics until the browser is idle, so Firebase never competes with first paint. */
type Entry = [string, Record<string, unknown> | undefined];
let queue: Entry[] = [];
let send: ((name: string, params?: Record<string, unknown>) => void) | null = null;
let started = false;

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  const load = () =>
    import("./firebase")
      .then((m) => {
        send = (n, p) => void m.logFirebaseEvent(n, p);
        queue.forEach(([n, p]) => send!(n, p));
        queue = [];
      })
      .catch(() => {});
  const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(load, { timeout: 4000 }) : setTimeout(load, 1500));
  if (document.readyState === "complete") setTimeout(idle, 1200);
  else window.addEventListener("load", () => setTimeout(idle, 1200), { once: true });
}

export function track(name: string, params?: Record<string, unknown>) {
  if (send) return send(name, params);
  queue.push([name, params]);
  start();
}
