import type { Config } from "tailwindcss";

/**
 * Design tokens ported 1:1 from the Stitch "Agrohelp" design system
 * (agrohelp_design_system.md). Class names match the Stitch export so
 * markup copied from Stitch keeps working.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "deep-green": "#2E6B3F",
        "soil-brown": "#8B5A2B",
        "cream-bg": "#FBF8F1",
        success: "#2E6B3F",
        "on-success": "#FFFFFF",
        warning: "#995B00",
        "on-warning": "#FFFFFF",
        "light-primary": "#2E6B3F",
        "light-on-primary": "#FFFFFF",
        "light-primary-container": "#B0F2BA",
        "light-on-primary-container": "#00210B",
        "light-secondary": "#835425",
        "light-on-secondary": "#FFFFFF",
        "light-secondary-container": "#FFEEE2",
        "light-on-secondary-container": "#2E1500",
        "light-tertiary": "#743042",
        "light-on-tertiary": "#FFFFFF",
        "light-surface": "#FBF8F1",
        "light-surface-container-lowest": "#FFFFFF",
        "light-surface-container-low": "#F3F0EA",
        "light-surface-container": "#E5E2DB",
        "light-on-surface": "#1C1C18",
        "light-on-surface-variant": "#474742",
        "light-outline": "#787772",
        "light-outline-variant": "#C9C6C0",
        "light-error": "#BA1A1A",
        "light-on-error": "#FFFFFF",
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        md: "12px",
        lg: "16px",
        xl: "24px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "32px",
        "page-margin": "16px",
      },
      fontFamily: {
        headline: ['"Atkinson Hyperlegible"', "sans-serif"],
        title: ['"Atkinson Hyperlegible"', "sans-serif"],
        body: ['"Andika"', "sans-serif"],
        label: ['"Atkinson Hyperlegible"', "sans-serif"],
        mono: ['"Fragment Mono"', "monospace"],
      },
      fontSize: {
        "headline-lg": ["34px", { lineHeight: "42px", letterSpacing: "-0.25px", fontWeight: "700" }],
        "headline-lg-mobile": ["28px", { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "700" }],
        "headline-md": ["24px", { lineHeight: "30px", letterSpacing: "0px", fontWeight: "700" }],
        "title-lg": ["20px", { lineHeight: "26px", letterSpacing: "0px", fontWeight: "700" }],
        "title-md": ["18px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "700" }],
        "body-lg": ["18px", { lineHeight: "27px", letterSpacing: "0px", fontWeight: "400" }],
        "body-md": ["16px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" }],
        "label-lg": ["16px", { lineHeight: "22px", letterSpacing: "0.1px", fontWeight: "700" }],
        "label-md": ["14px", { lineHeight: "20px", letterSpacing: "0.1px", fontWeight: "700" }],
        "mono-sm": ["14px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" }],
      },
      transitionDuration: {
        "state-change": "100ms",
        "surface-enter": "200ms",
        "surface-exit": "150ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
        "surface-exit": "cubic-bezier(0.3, 0, 1, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
