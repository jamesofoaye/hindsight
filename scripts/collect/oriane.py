"""Thin client for the Oriane REST API (https://connect.oriane.xyz/rest/docs).

Why REST instead of the MCP tool: responses are written to disk exactly as
Oriane returned them, so nothing in data/ is retyped or summarised by a model.

The API key is read from ORIANE_API_KEY, or from the git-excluded Devin MCP
config as a fallback. It is never printed or written anywhere else.
"""
import json
import os
import pathlib
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
BASE_URL = "https://connect.oriane.xyz/rest"


def _api_key() -> str:
    key = os.environ.get("ORIANE_API_KEY")
    if key:
        return key
    config = json.loads((ROOT / ".devin/mcp_config.local.json").read_text())
    header = config["mcpServers"]["oriane"]["headers"]["Authorization"]
    return header.split(" ", 1)[1]


def post(path: str, body: dict, params: dict) -> dict:
    request = urllib.request.Request(
        f"{BASE_URL}{path}?{urllib.parse.urlencode(params)}",
        data=json.dumps(body).encode(),
        headers={
            "Authorization": f"Bearer {_api_key()}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=90) as response:
            return json.loads(response.read())
    except urllib.error.HTTPError as error:
        # Surface Oriane's own error body: it names the rejected filter.
        raise SystemExit(f"Oriane {error.code} on {path}: {error.read().decode()[:1500]}")


def search_contents(
    body: dict,
    *,
    projection: str,
    limit: int,
    offset: int = 0,
    sort: str = "viewsCount:desc",
) -> dict:
    """One page of POST /rest/contents/search.

    `projection` has no default on purpose: Oriane defaults to "default"
    (24 credits a row), and a wide search must always say "basic" (2 a row).
    """
    params = {"projection": projection, "limit": limit, "offset": offset, "sort": sort}
    return post("/contents/search", body, params)


def acquire_contents(filters: dict, *, projection: str, limit: int, offset: int = 0) -> dict:
    """POST /rest/contents/acquire: fetch named posts or a profile's latest posts live.

    Used for posts Oriane has not indexed (accounts under 5,000 followers, or
    older than its search window). `filters` holds exactly one target filter,
    e.g. {"platformId": {"includes": [{"platform": "youtube", "platformId": "..."}]}}.
    Limits: 50 a call at basic, 15 at default or full.
    """
    params = {"projection": projection, "limit": limit, "offset": offset}
    return post("/contents/acquire", {"filters": filters}, params)
