"""The analyzer on a few invented rows, from CSV to the files the website reads."""

import contextlib
import csv
import io
import json
import sys
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import analyze_minair  # noqa: E402


def seconds(*parts):
    return int(datetime(*parts, tzinfo=timezone.utc).timestamp())


def row(number, timestamp, aqi_2_5, aqi_10_0=10):
    values = dict.fromkeys(analyze_minair.METRICS, 1)
    values.update(id=number, timestamp=timestamp, aqi_2_5=aqi_2_5, aqi_10_0=aqi_10_0)
    return values


ROWS = [
    # 1 February in UTC, still 31 January in New York.
    row(1, seconds(2023, 2, 1, 3, 0), 40),
    row(2, seconds(2023, 2, 2, 12, 0), 150),
    row(3, seconds(2023, 2, 3, 12, 0), 151),
    row(4, seconds(2023, 2, 4, 12, 0), -1, 420),
    # A missing time. A non-numeric one stops the import.
    row(5, "", 420),
    # 101 equal spikes need a second page.
    *(row(100 + n, seconds(2023, 3, 1, 12, 0) + n, 200) for n in range(101)),
]


class AnalyzeTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name).resolve()
        source = self.root / "readings.csv"
        with source.open("w", newline="", encoding="utf-8") as handle:
            writer = csv.DictWriter(handle, fieldnames=list(ROWS[0]))
            writer.writeheader()
            writer.writerows(ROWS)
        # The script's own folder, so that its default output folders land in the temporary one.
        here = self.root / "apps" / "analysis"
        here.mkdir(parents=True)
        with (
            mock.patch.object(analyze_minair, "HERE", here),
            mock.patch.object(sys, "argv", ["analyze_minair.py", str(source)]),
            contextlib.redirect_stdout(io.StringIO()),
        ):
            analyze_minair.main()
        # The default for --app-output is the website's public folder.
        self.app = self.root / "apps" / "web" / "public" / "data" / "history"

    def read(self, name):
        return json.loads((self.app / name).read_text(encoding="utf-8"))

    def test_summary(self):
        summary = self.read("summary.json")

        self.assertEqual(
            summary["quality"],
            {"source_rows": 106, "invalid_timestamps": 1, "undated_420": 1, "total_420": 2},
        )
        self.assertEqual(summary["totals"]["readings"], 105)
        # Strictly above 150: the reading of exactly 150 is not a spike.
        self.assertEqual(summary["totals"]["spike_readings"], 102)
        # The negative AQI is not counted.
        self.assertEqual(summary["totals"]["aqi_2_5_count"], 104)
        self.assertEqual(
            {item["band"]: item["readings"] for item in summary["categories"]}, {0: 1, 2: 1, 3: 102}
        )
        self.assertEqual(
            [(item["month"], item["readings"]) for item in summary["monthly"]],
            [("2023-01", 1), ("2023-02", 3), ("2023-03", 101)],
        )

    def test_pages_for_the_website(self):
        self.assertEqual(
            self.read("spikes/index.json"),
            [
                {"aqi": 200.0, "count": 101, "path": "spikes/aqi-200.0"},
                {"aqi": 151.0, "count": 1, "path": "spikes/aqi-151.0"},
            ],
        )
        self.assertEqual(len(self.read("spikes/aqi-200.0/page-1.json")["rows"]), 100)
        self.assertEqual(len(self.read("spikes/aqi-200.0/page-2.json")["rows"]), 1)
        archive = self.read("420/page-1.json")
        self.assertEqual([item["id"] for item in archive["rows"]], ["4", "5"])
        self.assertEqual((archive["total"], archive["pages"]), (2, 1))


if __name__ == "__main__":
    unittest.main()
