import { STATS_API_URL } from "@/consts.ts";

export type StatsTarget = { locale: string; slug: string };
type StatsEvent = "view" | "play" | "complete";

const isAutomated = () =>
  navigator.webdriver ||
  /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent);

export function countEvent(event: StatsEvent, target: StatsTarget) {
  if (isAutomated()) return;
  fetch(`${STATS_API_URL}/api/beortho/${event}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(target),
    keepalive: true,
  }).catch(() => undefined);
}

export function trackAudio(
  audio: HTMLAudioElement,
  currentTarget: () => StatsTarget | undefined,
) {
  const counted = new Set<string>();
  const once = (event: StatsEvent) => {
    const target = currentTarget();
    if (!target) return;
    const key = `${event}:${target.locale}/${target.slug}`;
    if (counted.has(key)) return;
    counted.add(key);
    countEvent(event, target);
  };
  audio.addEventListener("play", () => once("play"));
  audio.addEventListener("ended", () => once("complete"));
}
