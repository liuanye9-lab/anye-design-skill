/**
 * Anye Design Skill — Apple Precision Tailwind Preset (v3 / v4 compatible tokens).
 * Usage in tailwind.config.js:
 *   import anyePreset from "./kits/apple-precision/tailwind.preset.js";
 *   export default { presets: [anyePreset], content: [...] };
 */
export default {
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--anye-font-sans)"],
        display: ["var(--anye-font-display)"],
        mono: ["var(--anye-font-mono)"],
      },
      colors: {
        canvas: "var(--anye-bg-canvas)",
        surface: "var(--anye-bg-surface)",
        subtle: "var(--anye-bg-subtle)",
        ink: {
          DEFAULT: "var(--anye-ink-primary)",
          secondary: "var(--anye-ink-secondary)",
          tertiary: "var(--anye-ink-tertiary)",
          "on-accent": "var(--anye-ink-on-accent)",
        },
        accent: {
          DEFAULT: "var(--anye-accent)",
          hover: "var(--anye-accent-hover)",
          tint: "var(--anye-accent-tint)",
        },
        hairline: "var(--anye-border-hairline)",
        control: "var(--anye-border-control)",
      },
      borderRadius: {
        sm: "var(--anye-radius-sm)",
        md: "var(--anye-radius-md)",
        lg: "var(--anye-radius-lg)",
        pill: "var(--anye-radius-pill)",
      },
      boxShadow: {
        card: "var(--anye-shadow-card)",
        elevated: "var(--anye-shadow-elevated)",
      },
      transitionTimingFunction: {
        spring: "var(--anye-ease-spring)",
        exit: "var(--anye-ease-exit)",
      },
    },
  },
};
