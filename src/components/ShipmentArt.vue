<template>
  <svg aria-hidden="true" focusable="false" class="shipment" viewBox="0 0 310 214" fill="none">
    <defs>
      <linearGradient id="top" x1="0" x2="1" y1="0" y2="1">
        <stop stop-color="#f8fcff"/><stop offset="1" stop-color="#c1d9ff"/>
      </linearGradient>
      <linearGradient id="front" x1=".7" x2=".2" y1="0" y2="1">
        <stop stop-color="#e4edff"/><stop offset="1" stop-color="#97baf3"/>
      </linearGradient>
      <linearGradient id="side" x1="0" x2=".85" y1="1" y2=".2">
        <stop stop-color="#527fd8"/><stop offset="1" stop-color="#9fc6ff"/>
      </linearGradient>
      <linearGradient id="ink" x1="0" x2="1" y1="0" y2="1">
        <stop stop-color="#689dff"/><stop offset=".6" stop-color="#336cff"/><stop offset="1" stop-color="#1343ce"/>
      </linearGradient>
      <linearGradient id="deep" x1=".25" x2=".75" y1=".1" y2="1">
        <stop stop-color="#427dff"/><stop offset="1" stop-color="#1634ac"/>
      </linearGradient>
      <linearGradient id="lid" x1=".2" x2=".8" y1="0" y2="1">
        <stop stop-color="#aacdff"/><stop offset="1" stop-color="#558aff"/>
      </linearGradient>
      <filter id="shade" x="-60%" y="-70%" width="220%" height="240%">
        <feGaussianBlur stdDeviation="7"/>
      </filter>
      <pattern id="grid" width="72" height="36" patternUnits="userSpaceOnUse">
        <path d="M0 0 72 36M0 36 72 0" stroke="#90b4ff" stroke-width=".75"/>
      </pattern>
      <radialGradient id="fade"><stop stop-color="white"/><stop offset=".55" stop-color="white"/><stop offset="1"/></radialGradient>
      <mask id="mesh"><ellipse cx="153" cy="111" rx="162" ry="110" fill="url(#fade)"/></mask>
      <g id="box" stroke-linejoin="round" stroke-width=".7">
        <path d="m0 22 44-21 44 21-44 21Z" fill="url(#top)" stroke="white"/>
        <path d="M0 22 44 43v49L0 71Z" fill="url(#front)" stroke="#d7eaff"/>
        <path d="m44 43 44-21v49L44 92Z" fill="url(#side)" stroke="#abcbff"/>
        <path d="m17 14 44 21v19l9-4V31L26 10Z" fill="#7098e3" opacity=".8"/>
        <path d="m26 10-9 4 44 21 9-4Z" fill="#b9cff8"/>
        <g transform="matrix(1 .48 0 1 5 35)">
          <rect width="22" height="14" rx="1" fill="#fff"/>
          <path d="M4 3v6m4-6v6m6-6v6m4-6v6" stroke="#5279c9" stroke-width="1.7"/>
          <path d="M6 3v6m5-6v6m5-6v6M3 11h10" stroke="#547cbb"/>
        </g>
      </g>
    </defs>
    <g mask="url(#mesh)">
      <rect x="0" y="12" width="310" height="202" fill="url(#grid)" opacity=".55"/>
    </g>
    <path d="M14 150 232 41l52 24-36 18" stroke="#7eaafa" stroke-width="1.35" stroke-dasharray="4 5"/>
    <g fill="#89adff" stroke="white" stroke-width="2">
      <circle cx="32" cy="141" r="4.5"/><circle cx="282" cy="65" r="4.5"/>
    </g>
    <ellipse cx="153" cy="151" rx="92" ry="33" fill="#3261bc" opacity=".22" filter="url(#shade)"/>
    <g transform="translate(48 7)">
      <path d="m6 132 95 47 103-50v10L101 190 6 143Z" fill="#648bdb"/>
      <path d="m6 132 95 47v11L6 143Z" fill="#99bbf3"/>
      <path d="m6 132 104-50 94 47-103 51Z" fill="url(#top)" stroke="white"/>
      <path d="m17 139 27 13v8l-27-13zm41 20 29 14v8l-29-14zm55 16 32-16v8l-32 16zm47-23 32-16v8l-32 16Z" fill="#406bb4"/>
      <path d="M8 132 100 177l100-49" stroke="white" stroke-width="1.7"/>
      <use href="#box" x="65" y="15"/>
      <use href="#box" x="15" y="39"/>
      <use href="#box" x="108" y="39"/>
      <path d="m18 107 89 43 86-44v16l-84 39-91-43Z" fill="#16418a" opacity=".24" filter="url(#shade)"/>
      <g transform="translate(59 61)">
        <path d="m0 24 48-23 48 23-48 23Z" fill="url(#lid)" stroke="#c3ddff"/>
        <path d="M0 24 48 47v58L0 81Z" fill="url(#ink)"/>
        <path d="m48 47 48-23v57l-48 24Z" fill="url(#deep)"/>
        <path d="M0 24 48 47l48-23M48 47v58" stroke="#c1d8ff" stroke-width=".9"/>
        <path d="m18 15 48 23 12-5-48-23Z" fill="#e1ecff"/>
        <path d="m66 38 12-5v21l-4-1-3 5-5 1Z" fill="#a2c5ff"/>
        <path d="M8 70v9m-3-7 3-2 3 5m5-1v9m-3-7 3-2 3 5M5 80l14 7" stroke="#c7ddff" stroke-width="1.5"/>
        <g transform="matrix(1 .5 0 1 23 60)" fill="white">
          <path d="M0 0h15v3H0zm0 6h12v2H0zm0 5h8v2H0z"/>
        </g>
      </g>
    </g>
    <g transform="translate(214 30) rotate(10)">
      <ellipse cx="4" cy="32" rx="21" ry="13" fill="#2c5fcd" opacity=".36" filter="url(#shade)"/>
      <circle cx="0" cy="9" r="23" fill="#8bb3fa"/>
      <circle cx="-2" cy="7" r="23" fill="url(#top)" stroke="white" stroke-width="1.5"/>
      <circle cx="-2" cy="7" r="18" fill="url(#ink)"/>
      <path d="m-11 7 6 6 11-13" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.6"/>
    </g>
    <path d="M74 24v14m-7-7h14m-27 21v8m-4-4h8m215 63v12m-6-6h12" stroke="#78a7ff" stroke-width="2" stroke-linecap="round"/>
  </svg>
</template>
