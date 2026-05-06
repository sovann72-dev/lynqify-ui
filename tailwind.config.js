/** @type {import('tailwindcss').Config} */
module.exports = {
  mode: "jit",
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      height: {
        header: "56px",
      },
      colors: {
        "input-border": "rgb(209, 213, 219)",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        label: "hsl(var(--label))",
        placeholder: "hsl(var(--placeholder))",
        foreground: "hsl(var(--foreground))",
        disabled: "hsl(var(--disabled))",
        table_row_hover: "hsl(var(--table-row-hover))",
        graph: {
          red: "hsl(var(--graph-red))",
          blue: "hsl(var(--graph-blue))",
        },
        icon: {
          high_em: "hsl(var(--icon-high_em))",
          low_em: "hsl(var(--icon-low_em))",
          low_em1: "hsl(var(--icon-low_em1))",
          low_em2: "hsl(var(--icon-low_em2))",
          disabled: "hsl(var(--icon-disabled))",
        },
        semantic: {
          error: "hsl(var(--semantic-error))",
          light_red: "hsl(var(--semantic-light_red))",
          success: "hsl(var(--semantic-success))",
          light_green: "hsl(var(--semantic-light_green))",
          information_accent: "hsl(var(--semantic-information_accent))",
          light_blue: "hsl(var(--semantic-light_blue))",
          notice: "hsl(var(--semantic-notice))",
          light_notice: "hsl(var(--semantic-light_notice))",
          orange: "hsl(var(--semantic-orange))",
          light_orange: "hsl(var(--semantic-light_orange))",
        },
        link: "hsl(var(--link))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          dark: "hsl(var(--secondary-dark))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        testMode: "rgb(38, 81, 90)",
        filterButton: "#F2F2F2",
      },
      borderRadius: {
        "2xl": "calc(var(--radius) + 4px)", // 12px
        xl: "calc(var(--radius) + 2px)", // 10px
        lg: "var(--radius)", // 8px
        md: "calc(var(--radius) - 2px)", // 6px
        sm: "calc(var(--radius) - 4px)", // 4px
      },
      ringColor: "hsl(var(--ring))",
      fontSize: {
        base: ["13px", "1.5"], // 13px
        md: ["14px", "1.5"], // 13px
        lg: ["1.230769rem", "1.5"], //  16px
        xl: ["18px", "1.5"], //  18px
        "2xl": ["20px", "1.5"], //  20px
        "3xl": ["24px", "1.5"], //  24px
        "4xl": ["36px", "1.4"], //  36px
        "5xl": ["40px", "1.4"], //  40px

        // Main Font Preset
        h1: ["40px", { lineHeight: "1.4", fontWeight: "500" }],
        h2: ["36px", { lineHeight: "1.4", fontWeight: "500" }],
        h3: ["24px", { lineHeight: "1.4", fontWeight: "500" }],
        h4: ["20px", { lineHeight: "1.4", fontWeight: "500" }],
        button: ["1rem", { lineHeight: "1.4", fontWeight: "500" }],

        b1_reg: ["1.230769rem", { lineHeight: "1.5" }], //16px
        B1_reg: ["1.230769rem", { lineHeight: "1.5", fontWeight: "400" }], //16px
        B1_med: ["1.230769rem", { lineHeight: "1.5", fontWeight: "500" }],
        B1_sem: ["1.230769rem", { lineHeight: "1.5", fontWeight: "600" }],
        B2_reg: ["1rem", { lineHeight: "1.5", fontWeight: "400" }], //13px
        B2_med: ["1rem", { lineHeight: "1.5", fontWeight: "500" }],
        B2_sem: ["1rem", { lineHeight: "1.5", fontWeight: "600" }],
        B3_reg: ["0.84615rem", { lineHeight: "1.5", fontWeight: "400" }], //11px
        B3_med: ["0.84615rem", { lineHeight: "1.5", fontWeight: "500" }],
        B3_sem: ["0.84615rem", { lineHeight: "1.5", fontWeight: "600" }],
      },
      spacing: {
        xxs: "4px", // 4px
        xs: "8px", // 8px
        sm: "12px", // 12px
        base: "13px", // 14px
        md: "16px", // 16px
        lg: "18px", // 18px
        xl: "24px", // 24px
      },
      backgroundImage: {
        "primary-gradient": "linear-gradient(160deg, #0c2241 0%, #153c75 63%)",
        "background-gradient": "linear-gradient(var(--background-gradient))",
        "primary-ai":
          "linear-gradient(90deg,#ff6ec7, #ff9d4d, #ffe44d, #6eff97,#4dcfff, #b36eff,#ff6ec7, #ff9d4d, #ffe44d, #6eff97,#4dcfff, #b36eff, #ff6ec7)",
      },
      backgroundColor: {
        grey1: "hsl(var(--bg-grey1))",
        grey2: "hsl(var(--bg-grey2))",
        grey3: "hsl(var(--bg-grey3))",
        grey4: "hsl(var(--bg-grey4))",
        grey5: "hsl(var(--bg-grey5))",
        lightblue: "hsl(var(--bg-lightblue))",
        lightyellow: "hsl(var(--bg-lightyellow))",
        disabled: "hsl(var(--disabled))",
      },
      textColor: {
        high_em: "hsl(var(--text-high_em))",
        low_em: "hsl(var(--text-low_em))",
        blue_high_em: "hsl(var(--text-blue_high_em))",
        blue_low_em: "hsl(var(--text-blue_low_em))",
        blue_low_em2: "hsl(var(--text-blue_low_em2))",
        information_accent: "#165DC5",
        disabled: "hsl(var(--disabled))",
      },
      borderColor: {
        grey1: "hsl(var(--bg-grey1))",
        grey2: "hsl(var(--bg-grey2))",
        grey3: "hsl(var(--bg-grey3))",
        grey4: "hsl(var(--bg-grey4))",
        grey5: "hsl(var(--bg-grey5))",
        high_em: "hsl(var(--stroke-high_em))",
        medium_em: "hsl(var(--stroke-medium_em))",
        low_em: "hsl(var(--stroke-low_em))",
        low_em2: "hsl(var(--stroke-low2_em))",
        disabled: "hsl(var(--disabled))",
        blue: {
          DEFAULT: "hsl(var(--stroke-blue))",
        },
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        gradient: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        gradient: "gradient 20s ease infinite",
      },
      screens: {
        "3xl": "1728px",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/forms")],
};
