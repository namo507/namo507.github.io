#!/usr/bin/env python3
"""Sync ORCID works and Google Scholar metrics into _data/research_profiles.json.

The homepage inlines that file at build time (see index.html), so a change on
either profile reaches the site on the next run of this script plus the Pages
rebuild it triggers.

Sources
-------
ORCID          Official public API (pub.orcid.org/v3.0/<id>/works). No key.
Google Scholar Has no API. One polite request per run for the public profile
               page, which Scholar's robots.txt allows (`Allow:
               /citations?user=`). Pagination (`cstart=`) is disallowed there
               and is never requested.

Failure policy
--------------
Each source is validated on its own. If a source errors, times out, returns a
block page, or its markup no longer parses, the last validated snapshot for
that source is kept and its `status`/`message` say why. The script never
retries around bot detection. It exits non-zero only when a source has never
produced a valid snapshot, which means the setup (not the upstream) is wrong.

The file is rewritten only when its content changes, so quiet days produce no
commits.
"""

from __future__ import annotations

import argparse
import html
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sync_utils import read_json, read_response, write_text_if_changed  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "_config.yml"
OUTPUT = ROOT / "_data" / "research_profiles.json"
USER_AGENT = "namo507-portfolio-sync/1.0 (+https://namo507.github.io)"

# ORCID work types shown as labels on the site.
ORCID_TYPE_LABELS = {
    "journal-article": "Journal article",
    "book-chapter": "Book chapter",
    "conference-paper": "Conference paper",
    "working-paper": "Working paper",
    "preprint": "Preprint",
    "blog-post": "Blog post",
    "report": "Report",
    "dissertation-thesis": "Thesis",
    "other": "Research output",
}


class SourceError(RuntimeError):
    """A source answered, but not with data we can trust."""


class BlockedError(SourceError):
    """The source served a block or consent page instead of the profile."""


def now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def read_profile_ids(config_path: Path = CONFIG) -> tuple[str, str]:
    """ORCID iD and Scholar user id, from the author block of _config.yml."""
    text = config_path.read_text(encoding="utf-8")
    orcid = re.search(r"orcid\s*:\s*\"?https?://orcid\.org/([0-9X-]{19})", text)
    scholar = re.search(r"googlescholar\s*:\s*\"?https?://scholar\.google\.[a-z.]+/citations\?[^\"\n]*user=([A-Za-z0-9_-]+)", text)
    if not orcid or not scholar:
        raise SystemExit("_config.yml must define author.orcid and author.googlescholar profile URLs")
    return orcid.group(1), scholar.group(1)


# ── ORCID ─────────────────────────────────────────────────────────────────────
def fetch_orcid(orcid_id: str) -> dict:
    request = urllib.request.Request(
        f"https://pub.orcid.org/v3.0/{orcid_id}/works",
        headers={"Accept": "application/json", "User-Agent": USER_AGENT},
    )
    return parse_orcid(read_json(request), orcid_id)


def _value(node: object, *path: str) -> object:
    for key in path:
        if not isinstance(node, dict):
            return None
        node = node.get(key)
    return node


def parse_orcid(payload: object, orcid_id: str) -> dict:
    if not isinstance(payload, dict) or not isinstance(payload.get("group"), list):
        raise SourceError("ORCID response has no works list")
    works = []
    for group in payload["group"]:
        summaries = _value(group, "work-summary")
        if not isinstance(summaries, list) or not summaries:
            continue
        summary = summaries[0]
        title = _value(summary, "title", "title", "value")
        if not isinstance(title, str) or not title.strip():
            continue
        year = _value(summary, "publication-date", "year", "value")
        url = _value(summary, "url", "value")
        if not url:
            for ext in _value(summary, "external-ids", "external-id") or []:
                if _value(ext, "external-id-type") == "doi" and _value(ext, "external-id-value"):
                    url = "https://doi.org/" + str(_value(ext, "external-id-value")).strip()
                    break
        work_type = str(_value(summary, "type") or "other")
        works.append({
            "title": " ".join(title.split()),
            "type": work_type,
            "label": ORCID_TYPE_LABELS.get(work_type, "Research output"),
            "year": int(year) if isinstance(year, str) and year.isdigit() else None,
            "venue": _value(summary, "journal-title", "value") or None,
            "url": url or None,
            "put_code": _value(summary, "put-code"),
        })
    if not works:
        raise SourceError("ORCID returned no titled works")
    works.sort(key=lambda w: (-(w["year"] or 0), w["title"].lower()))
    return {"id": orcid_id, "profile_url": f"https://orcid.org/{orcid_id}", "works": works}


# ── Google Scholar ────────────────────────────────────────────────────────────
def fetch_scholar(user_id: str) -> dict:
    request = urllib.request.Request(
        f"https://scholar.google.com/citations?user={user_id}&hl=en&pagesize=100",
        headers={"User-Agent": USER_AGENT, "Accept-Language": "en-US,en;q=0.8"},
    )
    try:
        body = read_response(request, attempts=1).decode("utf-8", errors="replace")
    except urllib.error.HTTPError as error:
        if error.code in (403, 429):
            raise BlockedError(f"Scholar refused the request (HTTP {error.code})") from error
        raise
    return parse_scholar(body, user_id)


def _text(fragment: str) -> str:
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", fragment)).split())


def parse_scholar(body: str, user_id: str) -> dict:
    if re.search(r"unusual traffic|recaptcha|/sorry/index|captcha-form", body, re.I):
        raise BlockedError("Scholar served a bot-check page; keeping the last snapshot")
    table = re.search(r'id="gsc_rsb_st".*?</table>', body, re.S)
    if not table:
        raise SourceError("Scholar profile markup changed: citation table not found")
    cells = re.findall(r'class="gsc_rsb_std">\s*(\d*)\s*<', table.group(0))
    if len(cells) < 6 or not all(c.isdigit() for c in cells[:6]):
        raise SourceError("Scholar citation table did not contain six counts")
    since = re.search(r"Since (\d{4})", table.group(0))
    c_all, c_since, h_all, h_since, i_all, i_since = (int(c) for c in cells[:6])
    publications = []
    for row in re.findall(r'<tr class="gsc_a_tr">(.*?)</tr>', body, re.S):
        title = re.search(r'class="gsc_a_at"[^>]*>(.*?)</a>', row, re.S)
        if not title:
            continue
        grays = [_text(g) for g in re.findall(r'<div class="gs_gray">(.*?)</div>', row, re.S)]
        cited = re.search(r'class="gsc_a_ac gs_ibl"[^>]*>(\d*)<', row)
        year = re.search(r'class="gsc_a_h gsc_a_hc gs_ibl"[^>]*>(\d*)<', row)
        publications.append({
            "title": _text(title.group(1)),
            "authors": grays[0] if grays else "",
            "venue": grays[1] if len(grays) > 1 else "",
            "year": int(year.group(1)) if year and year.group(1) else None,
            "cited_by": int(cited.group(1)) if cited and cited.group(1) else 0,
        })
    name = re.search(r'id="gsc_prf_in">([^<]*)<', body)
    return {
        "user": user_id,
        "profile_url": f"https://scholar.google.com/citations?user={user_id}&hl=en",
        "name": html.unescape(name.group(1)).strip() if name else None,
        "metrics": {
            "citations": c_all,
            "citations_since": c_since,
            "h_index": h_all,
            "h_index_since": h_since,
            "i10_index": i_all,
            "i10_index_since": i_since,
            "since_year": int(since.group(1)) if since else None,
        },
        "publications": publications,
    }


# ── Snapshot assembly ─────────────────────────────────────────────────────────
def load_previous(path: Path = OUTPUT) -> dict:
    if not path.is_file():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {}
    return data if isinstance(data, dict) else {}


def refresh_source(name: str, previous: dict, fetch, stamp: str) -> tuple[dict, bool]:
    """Return (section, ok). On failure keep the previous data for this source."""
    prior = previous.get(name) if isinstance(previous.get(name), dict) else {}
    try:
        data = fetch()
    except BlockedError as error:
        status, message = "blocked", str(error)
    except (SourceError, urllib.error.URLError, TimeoutError, ConnectionError, ValueError) as error:
        status, message = "error", f"{type(error).__name__}: {error}"
    else:
        changed = {k: v for k, v in prior.items() if k not in ("status", "message", "last_success_at")} != data
        last = stamp if changed or not prior.get("last_success_at") else prior["last_success_at"]
        return {"status": "ok", "message": "", "last_success_at": last, **data}, True
    kept = {k: v for k, v in prior.items() if k not in ("status", "message")}
    return {**kept, "status": status if kept else "unavailable", "message": message}, False


def build_snapshot(previous: dict, orcid_id: str, scholar_user: str, stamp: str) -> tuple[dict, dict[str, bool]]:
    orcid, orcid_ok = refresh_source("orcid", previous, lambda: fetch_orcid(orcid_id), stamp)
    scholar, scholar_ok = refresh_source("scholar", previous, lambda: fetch_scholar(scholar_user), stamp)
    snapshot = {
        "generated_by": "scripts/sync_research_profiles.py",
        "orcid": orcid,
        "scholar": scholar,
    }
    return snapshot, {"orcid": orcid_ok, "scholar": scholar_ok}


def write_summary(snapshot: dict, results: dict[str, bool]) -> None:
    lines = ["## Research profile sync", "", "| Source | Status | Detail |", "| --- | --- | --- |"]
    for name in ("orcid", "scholar"):
        section = snapshot.get(name, {})
        detail = section.get("message") or (
            f"{len(section.get('works', []))} works" if name == "orcid"
            else f"{(section.get('metrics') or {}).get('citations', '?')} citations, "
                 f"{len(section.get('publications', []))} publications")
        lines.append(f"| {name} | {section.get('status')} | {detail} |")
    text = "\n".join(lines) + "\n"
    print(text)
    summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_path:
        with open(summary_path, "a", encoding="utf-8") as handle:
            handle.write(text)
    for name, ok in results.items():
        if not ok:
            print(f"::warning::{name}: {snapshot[name].get('message')}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--output", type=Path, default=OUTPUT)
    args = parser.parse_args(argv)

    orcid_id, scholar_user = read_profile_ids()
    previous = load_previous(args.output)
    snapshot, results = build_snapshot(previous, orcid_id, scholar_user, now_iso())
    content = json.dumps(snapshot, indent=2, ensure_ascii=False) + "\n"
    changed = write_text_if_changed(args.output, content)
    print(f"{args.output.relative_to(ROOT) if args.output.is_relative_to(ROOT) else args.output}: "
          f"{'updated' if changed else 'unchanged'}")
    write_summary(snapshot, results)
    # Only a source that has never produced data is a setup failure.
    never = [name for name, ok in results.items() if not ok and snapshot[name].get("status") == "unavailable"]
    if never:
        print(f"::error::No validated snapshot yet for: {', '.join(never)}")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
