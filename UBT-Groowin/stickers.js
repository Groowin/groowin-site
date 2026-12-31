/*
  Стикерлер: ертегі заттары, бәрі осы жерде қолдан салынған SVG. Ақ қиындысын сүзгі (#cut) жасайды.
    UBT.sticker('tulpar')        → <svg class="stk">…</svg>
    UBT.STICKERS[id] = { name, art }
  at жазылмағандары аялдамаларға тиесілі, қалғаны меңгерілген есеп санына беріледі (at).
*/
(function () {
  const g = (id, a, b, v = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <filter id="cut" x="-15%" y="-15%" width="130%" height="135%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="m"/><feGaussianBlur in="m" stdDeviation="1.6"/><feComponentTransfer result="o"><feFuncA type="linear" slope="9" intercept="-2.6"/></feComponentTransfer><feFlood flood-color="#FFFDF6"/><feComposite in2="o" operator="in" result="w"/><feDropShadow in="w" dx="0" dy="2.5" stdDeviation="2" flood-color="#0B0626" flood-opacity=".45" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    ${g('gGold', '#FFE588', '#F39A1F')}${g('gGold2', '#FFC94A', '#C8640F')}${g('gRed', '#FF7A5C', '#C41E4A')}${g('gBlue', '#5FE0E6', '#1470A8')}${g('gSea', '#3FC4D8', '#0E4E86')}${g('gNight', '#5B4FC0', '#241A66')}${g('gHorse', '#FFFFFF', '#C9B8F2')}${g('gMane', '#FF9C5E', '#D42E6A')}${g('gFelt', '#FFF6E2', '#E3CBA6')}${g('gLeaf', '#8BE58F', '#1E8E62')}${g('gWood', '#D98B4E', '#7E3A24')}${g('gPink', '#FFB2D0', '#E0447F')}${g('gMoon', '#FFF6D0', '#F2C46C')}${g('gBird', '#FF8E5A', '#A61C5C')}${g('gWing', '#FFD15C', '#F0603C')}
  </defs></svg>`;
  // Қошқар мүйіз: ою, көп жерде қайталанады
  const horn = (x, y, k, c, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"><path d="M0 9V-2C0-9-9-10-9-4-9 0-4 0-4.5-3.5M0-2C0-9 9-10 9-4 9 0 4 0 4.5-3.5"/></g>`;
  const star = (x, y, r, c) => `<path transform="translate(${x} ${y}) scale(${r})" d="M0-1C.12-.25.25-.12 1 0 .25.12.12.25 0 1-.12.25-.25.12-1 0-.25-.12-.12-.25 0-1z" fill="${c}"/>`;

  const S = {
    kaiyq: { name: 'Қайық', art: `
      <path d="M58 14v66" stroke="#7E3A24" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M63 17C90 28 98 52 95 72H63z" fill="url(#gRed)"/><path d="M53 27C36 40 28 56 27 72h26z" fill="url(#gGold)"/>
      <path d="M63 50c14-3 26-3 33 0M63 34c10-2 18-1 24 2" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" fill="none"/>${horn(77, 60, .8, '#FFE588')}
      <path d="M58 14l15 4-15 6z" fill="#5FE0E6"/>
      <path d="M12 76c10 4 22 5 48 5s38-2 48-7c-3 16-13 25-26 25H36C24 99 15 90 12 76z" fill="url(#gWood)"/><path d="M15 84c12 3 26 4 45 4s34-1 45-5" stroke="#FFD68A" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M8 97c8-7 14-7 21 0s14 7 21 0 14-7 21 0 14 7 21 0 14-7 20-1v7c-6 7-14 8-22 8H28c-10 0-19-4-20-14z" fill="url(#gSea)"/><path d="M14 100c6-4 10-3 15 1M57 101c6-5 11-4 15 0" stroke="#CFF7FF" stroke-width="2.5" fill="none" stroke-linecap="round"/>` },
    zhelaiaq: { name: 'Желаяқтың етігі', art: `
      <path d="M40 22C24 12 12 14 7 22c9 0 14 3 17 8-8-1-14 2-16 8 9-2 15 1 19 6-6 1-10 4-10 10 10-5 20-3 27 2z" fill="url(#gHorse)" stroke="#9C86DA" stroke-width="1.5"/>
      <path d="M44 14h38c3 0 5 2 4.5 5L82 62c0 6 4 10 12 13 11 4 19 7 19 15 0 3-2 4-5 4H46c-5 0-7-3-7-8z" fill="url(#gRed)"/>
      <path d="M113 90c3-8-1-15-8-18 6-1 11 5 12 11 0 4-1 6-4 7z" fill="#C41E4A"/>
      <path d="M43 14h40c4 0 5 12 1 12H43c-4 0-4-12 0-12z" fill="url(#gGold)"/>
      <path d="M40 94h70c0 7-3 10-8 10H66l-3-4-3 4H46c-5 0-7-4-6-10z" fill="#4A1534"/>
      ${horn(62, 48, 1.25, '#FFE588')}<path d="M52 72c10-6 20-4 27 4 5 6 12 8 20 9" stroke="#FFE588" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M4 66h18M8 78h22M4 90h20" stroke="#5FE0E6" stroke-width="4" stroke-linecap="round"/>` },
    tulpar: { name: 'Тұлпар', art: `
      <path d="M46 112c-3-18 2-28 8-38L38 78c-6 1-9-1-11-5l-6-9c-2-4-1-7 2-9l22-18c2-7 6-12 13-15l3-13 10 11c18 5 30 22 32 46 1 18-2 32-6 46z" fill="url(#gHorse)"/>
      <path d="M70 20c22 2 40 20 43 46 2 17-1 32-7 46H84c10-18 9-36 2-50-5-12-13-22-24-27z" fill="url(#gMane)"/>
      <path d="M72 23c14 9 22 22 25 40M86 27c12 10 18 24 19 40M100 84c0 10-2 19-5 27" stroke="#FFD15C" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M61 9l10 11-11 6z" fill="#E9DDFF"/><path d="M58 22c5-6 12-6 17-3-3 8-8 13-17 15 3-4 2-8 0-12z" fill="url(#gMane)"/>
      <path d="M49 43c4-3 8-3 11 0-3 3-7 4-11 0z" fill="#241A66"/><circle cx="55.5" cy="42.5" r="1.3" fill="#fff"/><path d="M27 60c2-2 4-2 5 0M25 70c5 1 9 0 12-3" stroke="#7C64C4" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M42 38c0 14 4 26 14 35M37 63c10-1 20-5 28-13" stroke="#C8640F" stroke-width="3.5" fill="none"/><circle cx="46" cy="60" r="4" fill="url(#gGold)" stroke="#C8640F" stroke-width="1.5"/>
      <path d="M57 112c-1-16 3-26 10-36" stroke="#A792DE" stroke-width="2.5" fill="none" stroke-linecap="round"/>${star(24, 28, 9, '#FFD15C')}${star(12, 44, 5, '#5FE0E6')}` },
    alma: { name: 'Алтын алма', art: `
      <path d="M60 38C48 26 20 28 17 58c-3 26 16 52 32 52 5 0 7-2 11-2s6 2 11 2c16 0 35-26 32-52-3-30-31-32-43-20z" fill="url(#gGold)"/>
      <path d="M103 58c3 26-16 52-32 52-5 0-7-2-11-2 24-2 38-26 32-61 6 2 10 6 11 11z" fill="#D9720F" opacity=".55"/>
      <path d="M30 56c2-10 9-15 17-15" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="29" cy="68" r="3.5" fill="#fff" opacity=".8"/>
      <path d="M60 40c0-10 3-20 11-27" stroke="#7E3A24" stroke-width="5.5" fill="none" stroke-linecap="round"/>
      <path d="M66 28c4-14 20-20 38-16-3 16-20 25-38 16z" fill="url(#gLeaf)"/><path d="M70 26c9-3 18-7 27-11" stroke="#DFFFE0" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${horn(61, 76, 1.5, '#A85208')}<path d="M10 20v16M22 8v20M106 34v12" stroke="#C3A6FF" stroke-width="4" stroke-linecap="round"/>` },
    saqa: { name: 'Алтын сақа', art: `
      <path d="M8 104C22 60 44 34 66 26" stroke="#7CF0B0" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round" fill="none"/>
      <g transform="rotate(18 70 58)"><path d="M46 24c6-8 16-6 20 1 3 4 7 4 10 0 5-8 17-8 21 2 3 8-1 13-3 19-3 9-2 17 2 26 4 10 0 20-9 21-8 1-11-6-17-6s-9 8-17 7c-10-1-14-11-9-22 4-9 5-16 1-25-3-7-4-16 1-23z" fill="url(#gGold)"/>
      <path d="M96 72c4 10 0 20-9 21-8 1-11-6-17-6s-9 8-17 7c22-2 32-22 26-46-2-10 0-20 6-28 5 0 10 2 12 7 3 8-1 13-3 19-3 9-2 17 2 26z" fill="#C8640F" opacity=".45"/>
      <path d="M54 50c-2 8-2 14 0 21M88 48c-3 8-3 15 0 23" stroke="#C8640F" stroke-width="2.5" fill="none" stroke-linecap="round"/>${horn(71, 60, 1.35, '#A85208')}<path d="M51 31c2-3 5-4 8-3M50 84c0-3 1-5 2-7M80 27c2-1 4-1 5 0" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".9"/></g>
      ${star(26, 30, 10, '#FFE588')}${star(104, 98, 7, '#7CF0B0')}` },
    urshyq: { name: 'Ұршық', art: `
      <path d="M60 6v108" stroke="url(#gWood)" stroke-width="7" stroke-linecap="round"/><path d="M60 6v108" stroke="#7E3A24" stroke-width="6" stroke-linecap="round"/><path d="M58 10v30M58 98v12" stroke="#E9A56A" stroke-width="2" stroke-linecap="round"/>
      <path d="M42 66c-6-16 2-36 18-42 16 6 24 26 18 42z" fill="url(#gPink)"/><path d="M44 42c10 6 22 6 32 0M41 52c12 7 26 7 38 0M42 62c12 6 24 6 36 0M50 32c7 4 13 4 20 0" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" fill="none"/>
      <path d="M77 50c14-2 20 8 14 16s-2 14 10 12" stroke="#FF9CCB" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M18 80c0-9 19-15 42-15s42 6 42 15c0 10-19 19-42 19s-42-9-42-19z" fill="url(#gWood)"/><ellipse cx="60" cy="78" rx="42" ry="13" fill="url(#gGold2)"/><ellipse cx="60" cy="78" rx="30" ry="8.5" fill="none" stroke="#7E3A24" stroke-width="2.5" stroke-dasharray="7 5"/><ellipse cx="60" cy="77" rx="9" ry="3.5" fill="#7E3A24"/>` },
    orda: { name: 'Алтын орда', art: `
      <path d="M60 4v20" stroke="#7E3A24" stroke-width="3.5" stroke-linecap="round"/><path d="M61 5c8-3 12 4 22 0-3 5-3 8 0 12-9 4-14-2-22 1z" fill="#3FC4D8"/>
      <path d="M14 66C22 42 40 26 60 24c20 2 38 18 46 42z" fill="url(#gGold)"/><path d="M60 24c20 2 38 18 46 42H78C76 48 70 34 60 24z" fill="#C8640F" opacity=".35"/>
      <ellipse cx="60" cy="27" rx="12" ry="5" fill="#C41E4A"/><path d="M60 24v6M52 26l16 3M68 26l-16 3" stroke="#FFE588" stroke-width="1.8"/>
      <path d="M12 64h96v42c0 4-3 6-6 6H18c-3 0-6-2-6-6z" fill="url(#gFelt)"/><path d="M10 62h100v13H10z" fill="url(#gRed)"/>
      <path d="M10 68.5l8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 4-2.5" stroke="#FFE588" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
      <path d="M46 112V86c0-9 6-14 14-14s14 5 14 14v26z" fill="url(#gBlue)"/><path d="M60 73v39" stroke="#0E4E86" stroke-width="2.5"/><path d="M53 86v18M67 86v18" stroke="#CFF7FF" stroke-width="2.5" stroke-linecap="round"/>
      ${horn(29, 95, 1.25, '#C41E4A')}${horn(91, 95, 1.25, '#C41E4A')}${star(16, 28, 7, '#FFE588')}${star(104, 34, 5, '#FF9CCB')}` },

    qalqan: { name: 'Қалқан', art: `
      <circle cx="60" cy="60" r="52" fill="url(#gGold2)"/><circle cx="60" cy="60" r="52" fill="none" stroke="#FFE588" stroke-width="3"/><g fill="#7E3A24"><circle cx="105.5" cy="60.0" r="3.2"/><circle cx="99.4" cy="82.8" r="3.2"/><circle cx="82.8" cy="99.4" r="3.2"/><circle cx="60.0" cy="105.5" r="3.2"/><circle cx="37.3" cy="99.4" r="3.2"/><circle cx="20.6" cy="82.8" r="3.2"/><circle cx="14.5" cy="60.0" r="3.2"/><circle cx="20.6" cy="37.3" r="3.2"/><circle cx="37.2" cy="20.6" r="3.2"/><circle cx="60.0" cy="14.5" r="3.2"/><circle cx="82.8" cy="20.6" r="3.2"/><circle cx="99.4" cy="37.2" r="3.2"/></g>
      <circle cx="60" cy="60" r="38.5" fill="url(#gRed)"/><path d="M60 21.5a38.5 38.5 0 0 1 0 77z" fill="#7A1238" opacity=".28"/><circle cx="60" cy="60" r="33" fill="none" stroke="#FFE588" stroke-width="2.5" stroke-dasharray="7 5"/>
      ${horn(60, 38, 1.15, '#FFE588')}<g transform="rotate(120 60 60)">${horn(60, 38, 1.15, '#FFE588')}</g><g transform="rotate(240 60 60)">${horn(60, 38, 1.15, '#FFE588')}</g>
      <circle cx="60" cy="60" r="14" fill="url(#gGold)"/><circle cx="60" cy="60" r="14" fill="none" stroke="#C8640F" stroke-width="2.5"/><circle cx="56" cy="55" r="4.5" fill="#FFF6E2" opacity=".85"/>${star(108, 14, 6, '#FF9CCB')}${star(12, 104, 6, '#FFE588')}` },

    sadaq: { name: 'Садақ', art: `
      <path d="M30 6C74 16 96 46 92 60s-20 44-62 54c18-18 34-38 34-54S48 24 30 6z" fill="url(#gWood)"/><path d="M36 13c34 12 52 34 50 47-2 15-20 36-50 47" stroke="#F0B67A" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M31 7L14 60l17 53" stroke="#FFF6E2" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M14 60h88" stroke="#7E3A24" stroke-width="6" stroke-linecap="round"/><path d="M96 46l22 14-22 14 6-14z" fill="url(#gBlue)"/>
      <path d="M16 60L2 48h13l12 12-12 12H2z" fill="url(#gRed)"/><path d="M66 45c6 9 6 21 0 30l18 2c6-10 6-24 0-34z" fill="url(#gGold)"/><path d="M71 52c3 5 3 11 0 16M78 52c3 5 3 11 0 16" stroke="#C8640F" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <circle cx="33" cy="10" r="6" fill="url(#gGold)"/><circle cx="33" cy="110" r="6" fill="url(#gGold)"/>${star(104, 22, 8, '#FFE588')}${star(108, 100, 6, '#FF9CCB')}` },
    altybaqan: { name: 'Алтыбақан', art: `
      <path d="M8 112L34 10M34 10l22 102M64 112L86 10M86 10l26 102M21 112L34 10M99 112L86 10" stroke="#7E3A24" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M14 112L34 14M106 112L86 14" stroke="#D98B4E" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M24 16h72" stroke="url(#gRed)" stroke-width="10" stroke-linecap="round"/><path d="M24 16h72" stroke="#C41E4A" stroke-width="9" stroke-linecap="round"/><path d="M34 16h6M50 16h6M66 16h6M82 16h6" stroke="#FFE588" stroke-width="4" stroke-linecap="round"/>
      <path d="M46 20L40 82M74 20l6 62" stroke="#FFF6E2" stroke-width="3.5" fill="none"/><path d="M32 80h56c2 8-2 14-8 14H40c-6 0-10-6-8-14z" fill="url(#gBlue)"/><path d="M36 86h48" stroke="#FFE588" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round"/>
      <path d="M52 80c0-14 3-22 8-22s8 8 8 22z" fill="url(#gPink)"/><circle cx="60" cy="49" r="9" fill="#FFE1BD"/><path d="M50 47c1-9 5-13 10-13s9 4 10 13c-6-3-14-3-20 0z" fill="url(#gRed)"/><path d="M60 34v-7" stroke="#FFE588" stroke-width="3" stroke-linecap="round"/><path d="M53 64l-9-6M67 64l9-6" stroke="#FFE1BD" stroke-width="4.5" stroke-linecap="round"/>${star(12, 34, 7, '#FFE588')}${star(110, 44, 6, '#FF9CCB')}` },
    balyq: { at: 10, name: 'Алтын балық', art: `
      <path d="M82 60c12-20 24-26 32-24-5 10-6 16-5 24-1 8 0 14 5 24-8 2-20-4-32-24z" fill="url(#gWing)"/><path d="M44 36c10-16 26-18 38-14-3 8-8 14-16 18z" fill="url(#gWing)"/><path d="M50 84c6 12 16 16 28 14-1-7-4-12-10-17z" fill="url(#gWing)"/>
      <path d="M8 62c10-22 28-30 46-28 18 1 30 14 36 26-7 14-20 26-38 27-18 0-35-8-44-25z" fill="url(#gGold)"/>
      <path d="M38 40c8 12 8 30-1 45" stroke="#C8640F" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M50 48c5 4 5 8 0 12M50 62c5 4 5 8 0 12M62 46c5 4 5 8 0 12M62 60c5 4 5 8 0 12M73 53c4 4 4 9 0 13" stroke="#E07A16" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <circle cx="25" cy="56" r="6.5" fill="#fff"/><circle cx="24" cy="56" r="3.5" fill="#241A66"/><path d="M12 67c4 1 7 0 9-3" stroke="#C8640F" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="12" cy="32" r="5" fill="none" stroke="#5FE0E6" stroke-width="3"/><circle cx="24" cy="18" r="3.5" fill="none" stroke="#5FE0E6" stroke-width="2.5"/>` },
    qyzgaldaq: { at: 40, name: 'Қызғалдақ', art: `
      <path d="M60 60c1 18 0 36-3 52" stroke="#1E8E62" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M57 108C38 104 26 88 24 66c18 6 30 20 33 42z" fill="url(#gLeaf)"/><path d="M58 104c4-18 16-30 34-34 0 20-14 34-34 34z" fill="url(#gLeaf)"/>
      <path d="M32 18c8 4 13 8 16 14 3-9 7-16 12-22 5 6 9 13 12 22 3-6 8-10 16-14 6 28-4 50-28 52-24-2-34-24-28-52z" fill="url(#gRed)"/><path d="M60 10c10 14 14 38 0 60-14-22-10-46 0-60z" fill="#FF9C6E"/><path d="M60 30v26M42 38c1 9 4 16 9 22M78 38c-1 9-4 16-9 22" stroke="#FFE588" stroke-width="2.8" fill="none" stroke-linecap="round"/>` },
    ai: { at: 90, name: 'Ай', art: `
      <path d="M76 10C44 6 14 28 14 62s30 54 60 48C52 102 40 84 41 60 42 36 56 18 76 10z" fill="url(#gMoon)"/><path d="M30 40c-5 8-7 16-6 26M34 84c4 7 9 12 16 16" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><circle cx="27" cy="77" r="4" fill="#E0A848"/><circle cx="35" cy="56" r="3" fill="#E0A848"/>
      ${star(84, 44, 20, '#FFE588')}${star(102, 76, 10, '#C3A6FF')}${star(70, 82, 8, '#5FE0E6')}` },
    samuryq: { at: 150, name: 'Самұрық', art: `
      <path d="M58 58C46 30 22 16 4 18c2 8 6 12 12 15-6 0-9 1-11 3 4 7 10 10 17 11-5 1-8 3-9 6 12 9 30 14 45 5z" fill="url(#gWing)"/><path d="M62 58C74 30 98 16 116 18c-2 8-6 12-12 15 6 0 9 1 11 3-4 7-10 10-17 11 5 1 8 3 9 6-12 9-30 14-45 5z" fill="url(#gWing)"/>
      <path d="M22 26c14 5 24 14 31 28M98 26c-14 5-24 14-31 28" stroke="#fff" stroke-width="2.5" stroke-opacity=".7" fill="none" stroke-linecap="round"/>
      <path d="M60 78c-4 16-16 24-26 34 14-1 20-6 24-12-1 8-3 12-5 17 8-3 11-8 12-15 4 6 12 10 25 10-10-10-22-18-26-34z" fill="url(#gBird)"/><circle cx="35" cy="110" r="3.5" fill="#5FE0E6"/><circle cx="89" cy="110" r="3.5" fill="#5FE0E6"/>
      <path d="M60 30c12 8 16 24 12 38-2 9-7 14-12 16-5-2-10-7-12-16-4-14 0-30 12-38z" fill="url(#gBird)"/>${horn(60, 62, 1, '#FFD15C')}
      <path d="M60 12c8 0 13 6 13 13s-6 13-13 13-13-6-13-13 5-13 13-13z" fill="url(#gBird)"/><path d="M52 14l-4-9 8 5 4-9 4 9 8-5-4 9z" fill="url(#gGold)"/><path d="M56 27h8l-4 9z" fill="#FFD15C"/><circle cx="54.5" cy="23" r="2.6" fill="#fff"/><circle cx="65.5" cy="23" r="2.6" fill="#fff"/><circle cx="54.5" cy="23" r="1.3" fill="#241A66"/><circle cx="65.5" cy="23" r="1.3" fill="#241A66"/>` },
    baiterek: { at: 220, name: 'Бәйтерек', art: `
      <path d="M54 62c0 22-3 34-20 46h20l6-8 6 8h20C69 96 66 84 66 62z" fill="url(#gWood)"/><path d="M58 70c0 12 0 20-4 30" stroke="#E9A56A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M60 6c14 0 22 7 25 15 13 0 22 9 22 20 0 8-4 14-10 17-2 9-11 14-20 11-4 5-10 7-17 7s-13-2-17-7c-9 3-18-2-20-11-6-3-10-9-10-17 0-11 9-20 22-20C38 13 46 6 60 6z" fill="url(#gLeaf)"/>
      <path d="M36 30c6-6 13-7 19-4M72 22c6 1 10 4 12 9M26 48c4 5 9 7 15 6M84 56c5-1 9-4 11-9" stroke="#DFFFE0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M44 48c3 9 9 13 16 13s13-4 16-13" stroke="#7E3A24" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="41" rx="12" ry="15" fill="url(#gGold)"/><path d="M54 37c1-4 3-6 6-7" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="32" cy="42" r="4.5" fill="#FF7A5C"/><circle cx="88" cy="38" r="4.5" fill="#FF7A5C"/><circle cx="78" cy="62" r="4" fill="#FF7A5C"/>` },
  };
  window.UBT.STICKERS = S;
  window.UBT.sticker = (id, cls = '') => `<svg viewBox="-6 -6 132 132" class="stk ${cls}" aria-hidden="true"><g filter="url(#cut)">${S[id].art}</g></svg>`;
  window.UBT.stickerDefs = DEFS;
})();
