import importlib.util
import csv
import io
import sqlite3
import unittest
from pathlib import Path

ROOT = Path(__file__).parent

def load(path):
    spec = importlib.util.spec_from_file_location(path.replace("/", "_"), ROOT / path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

sales = load("report.py")

class SalesTests(unittest.TestCase):
    def test_sample_totals(self):
        with open(ROOT/"sample.csv", newline="", encoding="utf-8") as source:
            result = sales.report(csv.DictReader(source))
        self.assertEqual(result["accepted_rows"],3)
        self.assertEqual(result["rejected_csv_lines"],[5,6])
        self.assertEqual(result["stores"][1],{"store":"San Miguel","units":3,"revenue":"280.00","gross_profit":"120.00","margin_pct":"42.86"})
    def test_bad_money_and_zero_revenue(self):
        rows = csv.DictReader(io.StringIO("sale_id,store,units,price,unit_cost\na,x,1,NaN,0\nb,x,1,0,0\n"))
        result = sales.report(rows)
        self.assertEqual(result["rejected_csv_lines"],[2])
        self.assertIsNone(result["stores"][0]["margin_pct"])

