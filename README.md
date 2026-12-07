# Sales Intelligence | Inteligencia comercial

[![Tests](https://github.com/jslponcev-ui/sales-intelligence/actions/workflows/tests.yml/badge.svg)](https://github.com/jslponcev-ui/sales-intelligence/actions/workflows/tests.yml)

A browser-based retail reporting practice project. Upload a comma-delimited CSV, validate transactions, filter by store, review gross profit and export the summary. No customer data or server is required.

## Try the dashboard

Download [sales-dashboard.html](https://raw.githubusercontent.com/jslponcev-ui/sales-intelligence/main/sales-dashboard.html) (save the file as HTML) and open it in your browser. The single-file edition runs offline. Alternatively, clone the repository and open `docs/index.html`.

GitHub Pages deployment: the repository owner can select **Settings → Pages → Deploy from a branch → main → /docs → Save**. Until Pages is enabled, use the local demo.

## Example results

| Metric | Synthetic fixture |
| --- | ---: |
| Gross sales | S/ 430.00 |
| Gross profit | S/ 180.00 |
| Gross margin | 41.86% |
| Units | 4 |
| Accepted rows | 3 |
| Rejected rows | 2 |

Input format: [sample.csv](sample.csv), with sale_id, store, units, price and unit_cost. Positive whole units; nonnegative monetary amounts with at most two decimal places; decimal dot; currency assumed PEN. Duplicate IDs are accepted only once. The browser uses integer cents and rejects unsafe numeric ranges. The original Python CLI supports a wider decimal format. No discounts, tax, returns or other operating expenses are modeled.

## Verification

```bash
python -m unittest discover -v
node --test test_dashboard.js
python report.py sample.csv
```

The browser engine handles quoted fields, BOM, duplicates, invalid amounts, safe numeric limits and spreadsheet formula escaping on export. Browser data remains local; no third-party JavaScript is loaded. Test results are recorded in [GitHub Actions](https://github.com/jslponcev-ui/sales-intelligence/actions).

## Browser evidence and performance

[Successful Chromium run](https://github.com/jslponcev-ui/sales-intelligence/actions/runs/47735475783) includes a screenshot and a short execution recording in the `dashboard-browser-evidence` artifact. Tests exercise CSV upload, filters, export and reset.

`node benchmark.js`: 10,000 synthetic sales, 20 stores, 5 repetitions. [CI benchmark](https://github.com/jslponcev-ui/sales-intelligence/actions/runs/47735849401): median 40.39 ms, range 18.29–49.53 ms, for parsing and aggregation only. Not a human time-savings measurement; hardware and input affect timings.

## Español

La demostración permite importar ventas, detectar filas inválidas y duplicados, consultar indicadores por tienda, visualizar ventas y descargar el resumen en CSV. Utiliza datos ficticios y no requiere iniciar sesión. Se trata de un laboratorio de práctica asistido por IA, no de un sistema desplegado para un cliente.

## Power Query / Power BI

[Power Query example](power-query.m): import the sample as an Excel table named Sales, then paste the M code into a blank query. The example has not been executed in Excel or Power BI. This project provides a web dashboard, not a validated PBIX file.

[Main portfolio](https://github.com/jslponcev-ui/engineering-portfolio).
