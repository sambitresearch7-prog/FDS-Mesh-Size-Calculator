# FDS Mesh Size Calculator

A standalone, client-side web tool for computing the **FDS characteristic fire diameter D*** and recommending appropriate mesh cell sizes for Fire Dynamics Simulator (FDS) simulations.

## Live Demo

Deploy via GitHub Pages (see setup below) — no server required.

## Methodology

Based on **McGrattan K. et al., *FDS Technical Reference Guide*, NIST SP 1018-1**, Section 3.2.2 — Numerical Resolution.

### Formula

$$D^* = \left[ \frac{\dot{Q}}{\rho_\infty \, c_p \, T_\infty \, \sqrt{g}} \right]^{0.4}$$

| Symbol | Description | Default |
|--------|-------------|---------|
| $\dot{Q}$ | Heat Release Rate (kW) | — |
| $\rho_\infty$ | Ambient air density (kg/m³) | 1.2 |
| $c_p$ | Specific heat of air (kJ/kg·K) | 1.005 |
| $T_\infty$ | Ambient temperature (K) | 293 |
| $g$ | Gravitational acceleration (m/s²) | 9.81 |

### Resolution Quality

| Classification | D*/dx | Recommended use |
|----------------|-------|-----------------|
| Too Coarse | < 4 | Not suitable |
| Coarse | 4 – 10 | Scoping / sensitivity runs |
| Medium | 10 – 16 | Engineering assessment |
| Fine | > 16 | Detailed / research-grade |

### Recommended Cell Sizes

| Level | Cell Size |
|-------|-----------|
| Coarse | D* / 4 |
| Medium | D* / 10 |
| Fine | D* / 16 |

## Files

```
fds-mesh-calculator/
├── index.html   # Main page (all UI)
├── style.css    # Stylesheet
├── calc.js      # Calculation logic & chart
└── README.md    # This file
```

## No Dependencies to Install

All dependencies are loaded from CDN at runtime:
- **Chart.js 4.4.1** — HRR vs cell size chart
- **DM Sans / DM Mono** — Google Fonts

No build step, no npm, no server needed. Just open `index.html`.

## GitHub Pages Setup

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under *Source*, select **Deploy from a branch** → `main` → `/ (root)`.
4. Click **Save**. Your site will be live at `https://<username>.github.io/<repo-name>/`.

## Local Development

```bash
# Option A — open directly (works in most browsers for static files)
open index.html

# Option B — serve locally (avoids any CORS edge cases)
python3 -m http.server 8080
# then open http://localhost:8080
```

## Disclaimer

This tool is provided for **engineering reference only**. Results must be verified against project-specific requirements, applicable codes, and professional judgment. The authors accept no liability for decisions made based on outputs from this tool.

## References

- McGrattan, K., Hostikka, S., McDermott, R., Floyd, J., Weinschenk, C., & Overholt, K. (current edition). *Fire Dynamics Simulator Technical Reference Guide Volume 1: Mathematical Model*. NIST Special Publication 1018-1. National Institute of Standards and Technology, Gaithersburg, MD.
