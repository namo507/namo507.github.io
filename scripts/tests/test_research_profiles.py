"""Regression tests for scripts/sync_research_profiles.py.

Fixtures are synthetic and minimal: they mirror only the markup hooks and JSON
fields the parser depends on, so a change on Scholar's or ORCID's side shows up
here as a precise failure rather than as a silently empty section on the site.
"""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import sync_research_profiles as sync  # noqa: E402

SCHOLAR_PAGE = """
<div id="gsc_prf_in">Ada Example</div>
<table id="gsc_rsb_st"><thead><tr><th class="gsc_rsb_sth"></th>
<th class="gsc_rsb_sth">All</th><th class="gsc_rsb_sth">Since 2021</th></tr></thead>
<tbody>
<tr><td>Citations</td><td class="gsc_rsb_std">12</td><td class="gsc_rsb_std">9</td></tr>
<tr><td>h-index</td><td class="gsc_rsb_std">2</td><td class="gsc_rsb_std">2</td></tr>
<tr><td>i10-index</td><td class="gsc_rsb_std">1</td><td class="gsc_rsb_std">0</td></tr>
</tbody></table>
<table><tbody id="gsc_a_b">
<tr class="gsc_a_tr"><td class="gsc_a_t"><a href="#" class="gsc_a_at">A &amp; B: a study</a>
<div class="gs_gray">A Example, B Example</div><div class="gs_gray">Journal of Things 1, 2024</div></td>
<td class="gsc_a_c"><a href="#" class="gsc_a_ac gs_ibl">7</a></td>
<td class="gsc_a_y"><span class="gsc_a_h gsc_a_hc gs_ibl">2024</span></td></tr>
<tr class="gsc_a_tr"><td class="gsc_a_t"><a href="#" class="gsc_a_at">Uncited preprint</a>
<div class="gs_gray">A Example</div><div class="gs_gray">arXiv</div></td>
<td class="gsc_a_c"><a href="#" class="gsc_a_ac gs_ibl"></a></td>
<td class="gsc_a_y"><span class="gsc_a_h gsc_a_hc gs_ibl">2025</span></td></tr>
</tbody></table>
"""

ORCID_PAYLOAD = {
    "group": [
        {"work-summary": [{
            "title": {"title": {"value": "  A   working  paper "}},
            "type": "working-paper",
            "publication-date": {"year": {"value": "2026"}},
            "put-code": 1,
        }]},
        {"work-summary": [{
            "title": {"title": {"value": "A chapter"}},
            "type": "book-chapter",
            "publication-date": {"year": {"value": "2024"}},
            "external-ids": {"external-id": [
                {"external-id-type": "doi", "external-id-value": "10.1000/xyz"}]},
            "put-code": 2,
        }]},
        {"work-summary": [{"title": None, "type": "other"}]},
    ]
}


class ScholarParsing(unittest.TestCase):
    def test_metrics_and_publications(self):
        data = sync.parse_scholar(SCHOLAR_PAGE, "abc")
        self.assertEqual(data["metrics"], {
            "citations": 12, "citations_since": 9, "h_index": 2, "h_index_since": 2,
            "i10_index": 1, "i10_index_since": 0, "since_year": 2021})
        self.assertEqual(data["name"], "Ada Example")
        self.assertEqual([p["title"] for p in data["publications"]], ["A & B: a study", "Uncited preprint"])
        self.assertEqual(data["publications"][0]["cited_by"], 7)
        self.assertEqual(data["publications"][1]["cited_by"], 0)
        self.assertEqual(data["publications"][0]["venue"], "Journal of Things 1, 2024")

    def test_block_page_is_reported_not_parsed(self):
        with self.assertRaises(sync.BlockedError):
            sync.parse_scholar("<html>Our systems have detected unusual traffic</html>", "abc")

    def test_changed_markup_is_an_error(self):
        with self.assertRaises(sync.SourceError):
            sync.parse_scholar("<html><body>new layout</body></html>", "abc")


class OrcidParsing(unittest.TestCase):
    def test_works_are_normalized_and_sorted(self):
        data = sync.parse_orcid(ORCID_PAYLOAD, "0000-0000-0000-0000")
        self.assertEqual([w["title"] for w in data["works"]], ["A working paper", "A chapter"])
        self.assertEqual(data["works"][0]["label"], "Working paper")
        self.assertEqual(data["works"][1]["url"], "https://doi.org/10.1000/xyz")

    def test_empty_payload_is_an_error(self):
        with self.assertRaises(sync.SourceError):
            sync.parse_orcid({"group": []}, "0000-0000-0000-0000")


class Snapshot(unittest.TestCase):
    def test_failure_keeps_last_validated_data(self):
        previous = {"scholar": {"status": "ok", "message": "", "last_success_at": "T0",
                                "metrics": {"citations": 3}, "publications": []}}

        def blocked():
            raise sync.BlockedError("blocked")

        section, ok = sync.refresh_source("scholar", previous, blocked, "T1")
        self.assertFalse(ok)
        self.assertEqual(section["status"], "blocked")
        self.assertEqual(section["metrics"], {"citations": 3})
        self.assertEqual(section["last_success_at"], "T0")

    def test_unchanged_success_does_not_move_the_timestamp(self):
        data = {"metrics": {"citations": 3}, "publications": []}
        previous = {"scholar": {"status": "ok", "message": "", "last_success_at": "T0", **data}}
        section, ok = sync.refresh_source("scholar", previous, lambda: dict(data), "T1")
        self.assertTrue(ok)
        self.assertEqual(section["last_success_at"], "T0")

    def test_first_failure_is_unavailable(self):
        def broken():
            raise sync.SourceError("nope")

        section, ok = sync.refresh_source("orcid", {}, broken, "T1")
        self.assertFalse(ok)
        self.assertEqual(section["status"], "unavailable")


if __name__ == "__main__":
    unittest.main()
