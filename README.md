# Sales Intelligence Lab

**Problem / Problema:** retail CSV files contain duplicate sales and invalid records, delaying daily reporting.

`CSV → validation → per-store aggregation → revenue / gross profit / margin → JSON report`

Run: `python report.py sample.csv`.

Expected: 3 accepted rows, 2 rejected lines; San Miguel revenue 280.00, gross profit 120.00, margin 42.86%; Miraflores revenue 150.00 and gross profit 60.00. Values are synthetic currency units, not real sales.

[Power Query example](power-query.m): in Excel or Power BI, import the sample as an Excel table named Sales, create a blank query and paste the M code. The query aggregates the clean fixture using first-seen duplicate handling; validate it in Excel before use. The Python version is the reference for invalid-row reporting.

Acceptance: no double counting, decimal financial calculations and explicit zero-revenue handling. No claim of a completed Power BI dashboard: charts and a tested PBIX remain future work.

[Portfolio](https://github.com/jslponcev-ui/engineering-portfolio).
