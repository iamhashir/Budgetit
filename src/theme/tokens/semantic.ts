// Neutral glass surfaces with a single restrained lavender accent.
export const semanticColors = {
  light: {
    background:'#F2F3F8', backgroundGradient:['#F8F8FB','#F0EFF6','#E8EAF3'] as const,
    surface:'#F9F9FC', surfaceGlass:'rgba(255,255,255,0.52)', surfaceGlassStrong:'rgba(255,255,255,0.74)',
    text:'#201E2A', mutedText:'#625F70', primary:'#6244A5', secondary:'#A43358', primarySoft:'#E8E1F6',
    activeText:'#FFFFFF', border:'rgba(56,47,82,0.12)', glassBorder:'rgba(255,255,255,0.94)',
    glowPurple:'rgba(136,113,206,0.09)', glowPink:'rgba(189,137,180,0.06)',
    bubbleGradient:['#7056AF','#59428F'] as const, bubbleHighlight:'rgba(255,255,255,0.40)',
    navRimGradient:['#FFFFFF','#D9D4E8','#CDC8DF','#F9F9FC'] as const,
    navInnerGradient:['rgba(255,255,255,0.90)','rgba(240,239,247,0.80)','rgba(247,246,251,0.90)'] as const,
    navShadow:'rgba(30,25,52,0.18)', bubbleShadow:'rgba(100,76,160,0.25)',
    trailGradient:['rgba(111,83,174,0.17)','rgba(111,83,174,0.02)'] as const,
    activeDot:'#FFFFFF', transparent:'transparent',
  },
  dark: {
    background:'#101116', backgroundGradient:['#171820','#111218','#0D0F14'] as const,
    surface:'#1C1E27', surfaceGlass:'rgba(35,37,47,0.52)', surfaceGlassStrong:'rgba(39,41,53,0.73)',
    text:'#F6F5FA', mutedText:'#ACAEBE', primary:'#C9B8F5', secondary:'#FF9BAE', primarySoft:'#343044',
    activeText:'#211B30', border:'rgba(218,221,241,0.13)', glassBorder:'rgba(227,229,248,0.22)',
    glowPurple:'rgba(151,124,218,0.075)', glowPink:'rgba(203,146,187,0.045)',
    bubbleGradient:['#E2D8FF','#B7A4ED'] as const, bubbleHighlight:'rgba(255,255,255,0.42)',
    navRimGradient:['#50515F','#292B36','#242630','#444653'] as const,
    navInnerGradient:['rgba(36,38,49,0.87)','rgba(27,29,38,0.91)','rgba(32,34,45,0.87)'] as const,
    navShadow:'rgba(0,0,0,0.45)', bubbleShadow:'rgba(172,151,230,0.21)',
    trailGradient:['rgba(194,177,245,0.16)','rgba(194,177,245,0.02)'] as const,
    activeDot:'#34264E', transparent:'transparent',
  },
} as const;
export type ColorMode = keyof typeof semanticColors;
export type SemanticColors = (typeof semanticColors)[ColorMode];
