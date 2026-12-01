// Lembra — tokens de design (gerado a partir de design-tokens.json)
// Uso: const t = themes[colorScheme === "dark" ? "escuro" : "claro"];

export const palette = {
  azulPetroleo: "#293746",
  azulAco: "#5D91B8",
  iceBlue: "#A8C8DF",
  fundo: "#F0F3F6",
  dark: "#171D25",
} as const;

export const themes = {
  claro: {
    background: "#F0F3F6",
    surface: "#FFFFFF",
    surfaceMuted: "#EEF2F6",
    border: "#E2E8EE",
    text: "#171D25",
    textMuted: "#53626F",
    link: "#2C6E9B",
    primary: "#293746",
    onPrimary: "#FFFFFF",
    button: "#3E6F94",
    onButton: "#FFFFFF",
    accent: "#5D91B8",
    tint: "#DEEAF4",
    onTint: "#2A4E68",
    hero: "#293746",
    onHero: "#FFFFFF",
    onHeroMuted: "#C9D7E4",
    heroTrack: "#3B4C5E",
    success: "#1FA971",
    successTint: "#DEF4EA",
    danger: "#C93A28",
    dangerTint: "#FBE7E4",
    collection2: "#E3EEF6",
    onCollection2: "#3E6F94",
    collection3: "#EDE7F6",
    onCollection3: "#6B51A8",
    appleButton: "#000000",
    onAppleButton: "#FFFFFF",
    // Sobreposição atrás de folhas (acréscimo ao kit; o kit será atualizado para igualar).
    onDanger: "#FFFFFF",
    introBg: "#293746",
    introDeco: "#1B2730",
    introMuted: "#B7C6D4",
    scrim: "rgba(11, 15, 20, 0.55)",
    buttonStart: "#6AA6CF",
    successDeep: "#17875B",
    confettiGold: "#FFD15C",
    spark: "#FF7A4D",
    sparkDeep: "#E85C2E",
    track: "#DCE4EC",
    shadow: "0 10px 30px rgba(20, 38, 56, 0.12)",
    shadowSm: "0 4px 14px rgba(20, 38, 56, 0.08)",
    buttonShadow: "0 12px 26px -8px rgba(62, 111, 148, 0.55)",
    sparkShadow: "0 12px 26px -8px rgba(255, 122, 77, 0.55)",
    successShadow: "0 12px 26px -8px rgba(31, 169, 113, 0.55)",
  },
  escuro: {
    background: "#10151B",
    surface: "#1B232D",
    surfaceMuted: "#151C24",
    border: "#2A3540",
    text: "#EEF3F8",
    textMuted: "#9AA8B6",
    link: "#8FC0E2",
    primary: "#A8C8DF",
    onPrimary: "#10151B",
    button: "#2E577A",
    onButton: "#F3F8FC",
    accent: "#7FB0D4",
    tint: "#223140",
    onTint: "#A8C8DF",
    hero: "#1C2731",
    onHero: "#FFFFFF",
    onHeroMuted: "#C9D7E4",
    heroTrack: "#3B4C5E",
    success: "#2BC17F",
    successTint: "#143227",
    danger: "#F2715C",
    dangerTint: "#3A211E",
    collection2: "#1E3242",
    onCollection2: "#A8C8DF",
    collection3: "#2A2340",
    onCollection3: "#C3B4E8",
    appleButton: "#FFFFFF",
    onAppleButton: "#000000",
    onDanger: "#171D25",
    introBg: "#1C2731",
    introDeco: "#1B2730",
    introMuted: "#9AA8B6",
    scrim: "rgba(0, 0, 0, 0.65)",
    buttonStart: "#4E86AE",
    successDeep: "#1FA971",
    confettiGold: "#FFD15C",
    spark: "#FF8A5F",
    sparkDeep: "#F2713F",
    track: "#2C3B49",
    shadow: "0 12px 34px rgba(0, 0, 0, 0.45)",
    shadowSm: "0 4px 16px rgba(0, 0, 0, 0.35)",
    buttonShadow: "0 12px 26px -8px rgba(0, 0, 0, 0.55)",
    sparkShadow: "0 12px 26px -8px rgba(0, 0, 0, 0.55)",
    successShadow: "0 12px 26px -8px rgba(0, 0, 0, 0.55)",
  },
} as const;

export type ThemeName = keyof typeof themes;
export type ThemeColors = typeof themes.claro;

export const fonts = {
  // carregue com @expo-google-fonts/manrope e @expo-google-fonts/sora
  text: {
    regular: "Manrope_400Regular",
    medium: "Manrope_500Medium",
    semibold: "Manrope_600SemiBold",
    bold: "Manrope_700Bold",
    extrabold: "Manrope_800ExtraBold",
  },
  display: { semibold: "Fredoka_600SemiBold", bold: "Fredoka_700Bold" },
  numbers: { medium: "Sora_500Medium", semibold: "Sora_600SemiBold", bold: "Sora_700Bold" },
} as const;

export const type = {
  display: {
    size: 40,
    lineHeight: 1.05,
    weight: 800,
    letterSpacing: -0.03,
  },
  pergunta: {
    size: 27,
    lineHeight: 1.22,
    weight: 700,
    letterSpacing: -0.02,
  },
  titulo: {
    size: 23,
    lineHeight: 1.2,
    weight: 800,
    letterSpacing: -0.02,
  },
  subtitulo: {
    size: 16,
    lineHeight: 1.3,
    weight: 700,
  },
  corpo: {
    size: 15,
    lineHeight: 1.5,
    weight: 400,
  },
  label: {
    size: 13,
    lineHeight: 1.3,
    weight: 600,
  },
  legenda: {
    size: 12,
    lineHeight: 1.35,
    weight: 500,
  },
  numeroGrande: {
    size: 32,
    lineHeight: 1,
    weight: 700,
    letterSpacing: -0.03,
    font: "Sora",
  },
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 22,
  xl: 24,
  sheet: 28,
  pill: 999,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
} as const;

export const minTouch = 44;
