/** What grounds each mascot where it stands: its glow's colour (its sign's element; spring for Lumi) and where its feet are in the picture. */
const TINTS = { fire: '236 125 91', earth: '196 154 58', air: '142 155 232', water: '87 167 210', lumi: '158 228 147' };

const LOOKS = {
    aries: ['fire', 95],
    taurus: ['earth', 95],
    gemini: ['air', 95],
    cancer: ['water', 87],
    leo: ['fire', 95],
    virgo: ['earth', 95],
    libra: ['air', 86],
    scorpio: ['water', 90],
    sagittarius: ['fire', 89],
    capricorn: ['earth', 95],
    aquarius: ['air', 86],
    pisces: ['water', 91],
};

/** CSS variables for one mascot or Lumi pose. */
export function mascotLook(name) {
    const [tint, feet] = LOOKS[name] ?? ['lumi', 87];
    return { '--tint': TINTS[tint], '--feet': `${feet}%`, '--drop': (feet - 100) / 100 };
}
