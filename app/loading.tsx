import React from 'react';

export default function GlobalLoading() {
  // SitePreloader (z-[100] in root layout) already renders the single animated cat overlay
  // across the entire route transition, so loading.tsx provides a clean backdrop underneath
  // without causing a duplicate loader flash when the route mounts.
  return <div className="min-h-screen bg-[#F6F7F9]" aria-busy="true" />;
}
