import tailwindcssForms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        "on-primary-fixed": "#001849",
        "on-error": "#ffffff",
        "surface-container-highest": "#dae2fd",
        "on-secondary-container": "#00714d",
        "surface-container-lowest": "#ffffff",
        "secondary-container": "#6cf8bb",
        "tertiary-container": "#a06500",
        "on-tertiary-fixed-variant": "#653e00",
        "secondary-fixed-dim": "#4edea3",
        "on-error-container": "#93000a",
        "primary-fixed-dim": "#b3c5ff",
        "primary-fixed": "#dae1ff",
        "on-tertiary-container": "#fff7f1",
        "on-secondary": "#ffffff",
        "on-primary": "#ffffff",
        "outline-variant": "#c2c6d8",
        "tertiary-fixed": "#ffddb8",
        "surface-container-low": "#f2f3ff",
        "surface": "#faf8ff",
        "on-surface": "#131b2e",
        "inverse-on-surface": "#eef0ff",
        "surface-tint": "#0054d6",
        "on-tertiary-fixed": "#2a1700",
        "surface-bright": "#faf8ff",
        "primary-container": "#0066ff",
        "primary": "#0050cb",
        "secondary": "#006c49",
        "inverse-primary": "#b3c5ff",
        "background": "#faf8ff",
        "surface-container": "#eaedff",
        "tertiary-fixed-dim": "#ffb95f",
        "on-surface-variant": "#424656",
        "secondary-fixed": "#6ffbbe",
        "on-tertiary": "#ffffff",
        "tertiary": "#7f4f00",
        "surface-dim": "#d2d9f4",
        "surface-container-high": "#e2e7ff",
        "on-primary-fixed-variant": "#003fa4",
        "error": "#ba1a1a",
        "surface-variant": "#dae2fd",
        "outline": "#727687",
        "on-primary-container": "#f8f7ff",
        "on-secondary-fixed-variant": "#005236",
        "on-background": "#131b2e",
        "on-secondary-fixed": "#002113",
        "inverse-surface": "#283044",
        "error-container": "#ffdad6"
      },
      borderRadius: {
        "DEFAULT": "0.125rem",
        "lg": "0.25rem",
        "xl": "0.5rem",
        "full": "0.75rem"
      },
      spacing: {
        "container-padding": "24px",
        "stack-gap-md": "16px",
        "stack-gap-sm": "8px",
        "content-max-width": "800px",
        "gutter": "16px",
        "sidebar-width": "320px"
      },
      fontFamily: {
        "title-mobile": ["Geist", "sans-serif"],
        "abstract-text": ["Geist", "sans-serif"],
        "body-sm": ["Geist", "sans-serif"],
        "metadata": ["Geist", "sans-serif"],
        "display-title": ["Geist", "sans-serif"],
        "label-caps": ["Geist", "sans-serif"]
      },
      fontSize: {
        "title-mobile": ["24px", {"lineHeight": "30px", "letterSpacing": "-0.01em", "fontWeight": "700"}],
        "abstract-text": ["17px", {"lineHeight": "1.6", "letterSpacing": "0", "fontWeight": "400"}],
        "body-sm": ["13px", {"lineHeight": "18px", "fontWeight": "400"}],
        "metadata": ["14px", {"lineHeight": "20px", "letterSpacing": "0", "fontWeight": "500"}],
        "display-title": ["28px", {"lineHeight": "34px", "letterSpacing": "-0.02em", "fontWeight": "700"}],
        "label-caps": ["12px", {"lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "600"}]
      }
    },
  },
  plugins: [
    tailwindcssForms,
  ],
}
