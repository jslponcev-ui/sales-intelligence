"""Deterministic retail report from a CSV file (synthetic example provided)."""
import csv
import json
import sys
from collections import defaultdict
from decimal import Decimal, InvalidOperation

def report(rows):
    stores = defaultdict(lambda: {"revenue": Decimal("0"), "cost": Decimal("0"), "units": 0})
    seen, errors = set(), []
    for number, row in enumerate(rows, 2):
        try:
            key = row["sale_id"].strip()
            store = row["store"].strip()
            units = int(row["units"])
            price, cost = Decimal(row["price"]), Decimal(row["unit_cost"])
            if not key or not store or units <= 0 or not price.is_finite() or not cost.is_finite() or min(price,cost)<0 or key in seen:
                raise ValueError("invalid or duplicate sale")
        except (ValueError, KeyError, AttributeError, InvalidOperation, TypeError):
            errors.append(number)
            continue
        seen.add(key)
        item = stores[store]
        item["units"] += units
        item["revenue"] += price * units
        item["cost"] += cost * units
    output = []
    for store, item in sorted(stores.items()):
        revenue, cost = item["revenue"], item["cost"]
        output.append({"store":store,"units":item["units"],"revenue":str(revenue.quantize(Decimal(".01"))),"gross_profit":str((revenue-cost).quantize(Decimal(".01"))),"margin_pct":str(((revenue-cost)/revenue*100).quantize(Decimal(".01"))) if revenue else None})
    return {"stores":output,"accepted_rows":len(seen),"rejected_csv_lines":errors}

if __name__ == "__main__":
    with open(sys.argv[1], newline="", encoding="utf-8") as source:
        print(json.dumps(report(csv.DictReader(source)), indent=2))
