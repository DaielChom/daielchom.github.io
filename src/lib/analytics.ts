/**
 * Visit counting with GoatCounter (free, no cookies, no personal data).
 *
 * To turn it on, create a site at https://www.goatcounter.com and put its code
 * here: for https://daniel-cv.goatcounter.com the code is "daniel-cv".
 * While the code is empty, nothing is loaded and nothing is counted.
 */
export const GOATCOUNTER_CODE = 'daielchom';

interface GoatCounter {
  count: (vars: { path: string; title?: string; event?: boolean }) => void;
}

declare global {
  interface Window {
    goatcounter?: GoatCounter;
  }
}

/** Loads the counter (not on localhost) and counts each CV download as an event. */
export function startAnalytics() {
  if (!GOATCOUNTER_CODE || ['localhost', '127.0.0.1'].includes(window.location.hostname)) return;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
  document.head.appendChild(script);

  // One listener for every download link, wherever it is on the page.
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest?.('a[download]');
    if (!(link instanceof HTMLAnchorElement)) return;
    const file = link.pathname.split('/').pop() ?? 'cv';
    window.goatcounter?.count({ path: `descarga/${file}`, title: `CV descargado: ${file}`, event: true });
  });
}
