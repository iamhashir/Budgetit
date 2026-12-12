// Opaque bases prevent ambient light from bleeding through the interactive plane.
// Translucent highlights provide the glass appearance without backdrop sampling.
export const glassMaterials={
  light:{
    backdrop:['#F6EFF9','#F0E5F5','#F7E9F2'] as const,
    ambientPurple:['rgba(152,71,177,0.13)','rgba(152,71,177,0.04)','rgba(152,71,177,0)'] as const,
    ambientPink:['rgba(230,87,157,0.11)','rgba(230,87,157,0.03)','rgba(230,87,157,0)'] as const,
    base:'#FFF9FF',
    raised:['#FFFFFF','#FFF9FF','#F5E8F6'] as const,
    selected:['#F9E3F6','#F3DFF3','#F2DAF2'] as const,
    edge:'#AC8BB4',
    divider:'#D9C3DE',
    highlight:'rgba(255,255,255,0.85)',
    actionHighlight:'rgba(255,255,255,0.12)',
    shadow:'#71417F',
    nav:['#FFFFFF','#FFF7FF','#F2E3F3'] as const,
    progress:'#C6ADCC',
  },
  dark:{
    backdrop:['#120B17','#170D1D','#1B101F'] as const,
    ambientPurple:['rgba(159,73,196,0.15)','rgba(159,73,196,0.04)','rgba(159,73,196,0)'] as const,
    ambientPink:['rgba(230,77,150,0.12)','rgba(230,77,150,0.03)','rgba(230,77,150,0)'] as const,
    base:'#35213D',
    raised:['#503354','#38233F','#2D1B35'] as const,
    selected:['#63406A','#512C55','#402442'] as const,
    edge:'#93649D',
    divider:'#67486E',
    highlight:'rgba(255,225,252,0.23)',
    actionHighlight:'rgba(255,225,252,0.12)',
    shadow:'#09050D',
    nav:['#43294D','#302039','#382039'] as const,
    progress:'#60436A',
  },
} as const;
export type GlassMaterial=(typeof glassMaterials)[keyof typeof glassMaterials];
