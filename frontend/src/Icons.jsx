const paths = {
  wallet: <><rect x="3" y="6" width="18" height="15" rx="3"/><path d="M3 9V6a3 3 0 0 1 3-3h12v3m3 7h-6a2 2 0 0 0 0 4h6"/><path d="M16 15h.01"/></>,
  grid: <><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></>,
  list: <><path d="M8 6h13M8 12h13M8 18h13M3 6h1m-1 6h1m-1 6h1"/></>,
  down: <><path d="M17 7 7 17m0-9v9h9"/></>,
  up: <><path d="M7 17 17 7M8 7h9v9"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  pie: <><path d="M11 3a9 9 0 1 0 10 10H11z"/><path d="M14 3v7h7a9 9 0 0 0-7-7z"/></>,
  chart: <><path d="M4 20h16M7 16v-5m5 5V5m5 11V8"/></>,
  filter: <><path d="M3 6h18M6 12h12m-8 6h4"/></>,
  edit: <><path d="m4 20 4-1 12-12-3-3L5 16zM14 7l3 3"/></>,
  trash: <><path d="M4 7h16M9 7V4h6v3m-9 0 1 14h10l1-14M10 11v6m4-6v6"/></>,
  receipt: <><path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8m-8 4h8"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></>,
  moon: <path d="M20.5 15.2A8.7 8.7 0 0 1 8.8 3.5 8.8 8.8 0 1 0 20.5 15.2z"/>,
  palette: <><path d="M12 3a9 9 0 1 0 0 18h1a2.5 2.5 0 0 0 1.5-4.5 1.5 1.5 0 0 1 1-2.7h1A4.5 4.5 0 0 0 21 9.3C20 5.6 16.2 3 12 3z"/><path d="M7.5 10h.01m3-3h.01m4 0h.01m3 3h.01"/></>,
  food: <><path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v18m11 0V3c-4 3-5 8-5 12h5"/></>,
  travel: <><path d="m3 13 7-2 5-8 2 1-3 8 6 3v2l-8-1-4 5-2-1 2-5-5-1z"/></>,
  bills: <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h4"/></>,
  salary: <><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6V4h8v2M3 11h18m-11 0v3h4v-3"/></>,
  freelance: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4m-4-11 2 2-2 2m5 0h3"/></>,
  other: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>
};

export function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
