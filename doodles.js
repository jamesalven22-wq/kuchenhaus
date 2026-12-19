// Küchenhaus — ugly hand-drawn product doodles (on purpose)
window.DOODLES = {
  tajine: { label: "Tajine", svg: `<svg viewBox="0 0 200 150" fill="none" stroke="#2b2118" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M28 108 C40 122,160 124,174 106 C176 102,30 98,28 108Z" fill="#d9773f"/>
    <path d="M44 104 C60 70,80 40,98 28 C104 24,108 26,112 34 C126 58,150 86,160 103" fill="#e8955a"/>
    <path d="M92 30 C88 18,108 14,110 26 C111 31,95 34,92 30Z" fill="#c8553d"/>
    <path d="M60 92 l6 -4 M130 60 l4 6" stroke-width="2"/>
    <path d="M150 40 c6 -6 2 -12 8 -18 M164 46 c6 -6 2 -12 8 -18" stroke="#999" stroke-width="2.5"/></svg>` },
  pan: { label: "Poêle", svg: `<svg viewBox="0 0 200 150" fill="none" stroke="#2b2118" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M22 78 C20 52,108 46,112 74 C116 104,26 108,22 78Z" fill="#555"/>
    <path d="M34 78 C34 62,98 58,100 76 C102 94,36 96,34 78Z" fill="#777"/>
    <path d="M110 70 L184 56 C190 55,192 66,186 68 L112 84" fill="#8b5a2b"/>
    <ellipse cx="64" cy="76" rx="15" ry="9" fill="#fff"/>
    <path d="M60 74 C58 68,72 68,70 76 C68 82,60 80,60 74Z" fill="#ffcc33"/></svg>` },
  knife: { label: "Couteau", svg: `<svg viewBox="0 0 200 150" fill="none" stroke="#2b2118" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 112 C18 98,176 92,182 104 C186 118,24 128,20 112Z" fill="#d8a96b"/>
    <path d="M40 112 c20 -4 60 -6 100 -4" stroke="#b7874c" stroke-width="2"/>
    <path d="M44 74 C70 52,130 40,148 46 L150 64 C120 66,80 74,46 82Z" fill="#dfe4ea"/>
    <path d="M148 48 L186 42 C192 42,192 58,186 58 L150 62" fill="#2b2118"/>
    <path d="M70 100 c4 -10 14 -10 16 0 M96 98 c2 -8 10 -8 12 0" fill="#5aa04a"/></svg>` },
  teapot: { label: "Théière", svg: `<svg viewBox="0 0 200 150" fill="none" stroke="#2b2118" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M62 120 C50 104,52 70,74 62 C90 56,116 56,128 64 C148 76,146 108,134 120Z" fill="#c9cdd3"/>
    <path d="M58 122 L140 122 L134 132 L64 132Z" fill="#aeb3ba"/>
    <path d="M80 60 C78 44,118 42,118 58" fill="#c9cdd3"/>
    <path d="M96 44 C92 30,104 26,104 40" fill="#c9cdd3"/>
    <path d="M136 80 C152 72,166 56,176 40 L180 44 C170 66,158 88,140 98" fill="#c9cdd3"/>
    <path d="M60 78 C38 76,36 108,60 106"/>
    <circle cx="90" cy="78" r="3" fill="#2b2118"/><circle cx="112" cy="78" r="3" fill="#2b2118"/>
    <path d="M94 104 C98 110,108 110,110 104"/></svg>` },
  pot: { label: "Marmite", svg: `<svg viewBox="0 0 200 150" fill="none" stroke="#2b2118" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M46 62 C44 96,48 124,62 128 C90 134,128 132,142 126 C154 118,154 90,152 60Z" fill="#4a7fb5"/>
    <path d="M40 60 C60 50,140 48,160 58 C150 66,52 70,40 60Z" fill="#6b9bd1"/>
    <path d="M46 76 C30 74,28 90,46 90 M152 74 C170 70,172 88,152 88"/>
    <path d="M90 50 C88 40,110 40,108 50" fill="#2b2118"/>
    <path d="M70 100 l8 -6 l8 8 l8 -6" stroke="#fff" stroke-width="2.5"/></svg>` },
  cup: { label: "Verre à thé", svg: `<svg viewBox="0 0 200 150" fill="none" stroke="#2b2118" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M70 30 L130 32 L120 128 C110 134,90 134,80 128Z" fill="#cfe8f3"/>
    <path d="M76 70 L124 70 L118 126 C108 132,92 132,82 126Z" fill="#b5651d"/>
    <path d="M78 50 C90 44,110 56,124 48" stroke="#e0a040" stroke-width="5"/>
    <path d="M100 60 c4 -6 14 -4 12 4" fill="#5aa04a"/>
    <path d="M92 20 c4 -6 0 -10 4 -16 M106 22 c4 -6 0 -10 4 -16" stroke="#999" stroke-width="2.5"/></svg>` }
};
window.artHTML = function (art) {
  if (art && /^https?:\/\//.test(art)) return `<img src="${art.replace(/"/g, "")}" alt="" style="width:100%;height:100%;object-fit:cover">`;
  return (window.DOODLES[art] || window.DOODLES.tajine).svg;
};
