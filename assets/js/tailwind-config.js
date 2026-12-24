tailwind.config = {
  theme: {
    extend: {
      colors: {
        'navy-deep': 'rgb(var(--blue-deep-rgb) / <alpha-value>)',
        navy: 'rgb(var(--blue-navy-rgb) / <alpha-value>)',
        royal: 'rgb(var(--blue-royal-rgb) / <alpha-value>)',
        'dusty-blue': 'rgb(var(--blue-dusty-rgb) / <alpha-value>)',
        'mist-light': 'rgb(var(--blue-mist-rgb) / <alpha-value>)',
        porcelain: 'rgb(var(--surface-porcelain-rgb) / <alpha-value>)',
        cream: 'rgb(var(--surface-cream-rgb) / <alpha-value>)',
        ink: 'rgb(var(--ink-navy-rgb) / <alpha-value>)',
        slate: 'rgb(var(--ink-slate-rgb) / <alpha-value>)',
        gold: 'rgb(var(--gold-accent-rgb) / <alpha-value>)',
        'gold-readable': 'rgb(var(--gold-readable-rgb) / <alpha-value>)',
        'gold-bright': 'rgb(var(--gold-bright-rgb) / <alpha-value>)'
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        script: ['"Pinyon Script"', 'cursive']
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)'
      }
    }
  }
};
