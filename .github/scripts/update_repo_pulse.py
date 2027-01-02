"""Auto-updates assets/repo-pulse.svg for Instacart as a warm-cream notched market receipt
in Instacart's own palette (#fbf9f5 cream / #0f3822 forest / #108942 emerald / #f97316 carrot).
"""
import datetime
import html
import json
import os
import urllib.request

REPO = os.environ.get("GITHUB_REPOSITORY", "DPanvish/Instacart")
OWNER, NAME = REPO.split("/", 1)
TOKEN = os.environ["GH_TOKEN"]
TODAY = datetime.date.today().isoformat()


def gql(query, variables=None):
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=json.dumps({"query": query, "variables": variables or {}}).encode(),
        headers={
            "Authorization": f"Bearer {TOKEN}",
            "Content-Type": "application/json",
            "User-Agent": "instacart-pulse-updater",
        },
    )
    return json.loads(urllib.request.urlopen(req, timeout=25).read().decode())["data"]


def fetch_contributors():
    try:
        req = urllib.request.Request(
            f"https://api.github.com/repos/{REPO}/contributors?per_page=100",
            headers={"Authorization": f"Bearer {TOKEN}", "User-Agent": "instacart-pulse-updater"},
        )
        return len(json.loads(urllib.request.urlopen(req, timeout=20).read().decode()))
    except Exception:
        return 1


def fetch_data():
    query = """
    query($owner: String!, $name: String!) {
      repository(owner: $owner, name: $name) {
        stargazerCount
        forkCount
        openIssues: issues(states: OPEN) { totalCount }
        closedIssues: issues(states: CLOSED) { totalCount }
        openPRs: pullRequests(states: OPEN) { totalCount }
        mergedPRs: pullRequests(states: MERGED) { totalCount }
        releases { totalCount }
        languages(first: 5, orderBy: { field: SIZE, direction: DESC }) {
          totalSize
          edges { size node { name } }
        }
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: 4) {
                totalCount
                nodes { oid messageHeadline committedDate }
              }
            }
          }
        }
      }
    }
    """
    r = gql(query, {"owner": OWNER, "name": NAME})["repository"]
    hist = (r.get("defaultBranchRef") or {}).get("target", {}).get("history", {})
    langs_raw = r.get("languages") or {}
    total_size = langs_raw.get("totalSize") or 1
    return {
        "commits": hist.get("totalCount", 0),
        "prs_open": r["openPRs"]["totalCount"],
        "prs_merged": r["mergedPRs"]["totalCount"],
        "issues_open": r["openIssues"]["totalCount"],
        "issues_closed": r["closedIssues"]["totalCount"],
        "stars": r["stargazerCount"],
        "forks": r["forkCount"],
        "contributors": fetch_contributors(),
        "releases": r["releases"]["totalCount"],
        "langs": [(e["node"]["name"], (e["size"] / total_size) * 100) for e in (langs_raw.get("edges") or [])],
        "recent": hist.get("nodes", []),
    }


def render_svg(d):
    # Notched cream market receipt header + pill stats + rounded organic bars
    pills = [
        ("COMMITS", str(d["commits"]), "#ebf7ee", "#bbf0cd", "#0f3822"),
        ("MERGED PRs", f'{d["prs_merged"]} ({d["prs_open"]} open)', "#fff4ed", "#fed7aa", "#c2410c"),
        ("ISSUES", f'{d["issues_open"]} / {d["issues_closed"]}', "#ffffff", "#e8e3d8", "#0e1e15"),
        ("STARS · FORKS", f'{d["stars"]} · {d["forks"]}', "#fef3c7", "#fde68a", "#b45309"),
        ("CONTRIBUTORS", str(d["contributors"]), "#ebf7ee", "#bbf0cd", "#108942"),
        ("RELEASES", str(d["releases"]), "#ffffff", "#e8e3d8", "#0f3822"),
    ]
    pill_svgs = []
    for i, (lbl, val, bg, brd, fg) in enumerate(pills):
        col, row = i % 3, i // 3
        x, y = col * 188, row * 68
        pill_svgs.append(
            f'<g transform="translate({x}, {y})">'
            f'<rect width="174" height="56" rx="16" fill="{bg}" stroke="{brd}" stroke-width="1.3"/>'
            f'<text x="16" y="22" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="700" letter-spacing="0.9" fill="#6e7f75">{lbl}</text>'
            f'<text x="16" y="43" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="{fg}">{html.escape(val)}</text>'
            f'</g>'
        )

    BAR_COLORS = ["#108942", "#22c55e", "#f97316", "#0f3822", "#6e7f75"]
    lang_svgs = []
    for i, (lang, pct) in enumerate(d["langs"][:5]):
        w_px = max(14, round((pct / 100.0) * 412))
        y = 28 + i * 26
        c = BAR_COLORS[i % len(BAR_COLORS)]
        lang_svgs.append(
            f'<g transform="translate(0, {y})">'
            f'<text x="0" y="0" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="600" fill="#0e1e15">{html.escape(lang)}</text>'
            f'<text x="412" y="0" text-anchor="end" font-family="Consolas, monospace" font-size="10.5" fill="#6e7f75">{pct:.1f}%</text>'
            f'<rect x="0" y="6" width="412" height="7" rx="3.5" fill="#e8e3d8"/>'
            f'<rect x="0" y="6" width="{w_px}" height="7" rx="3.5" fill="{c}"/>'
            f'</g>'
        )

    commit_svgs = []
    for i, c in enumerate(d["recent"][:4]):
        sha = html.escape((c.get("oid") or "")[:7])
        msg = (c.get("messageHeadline") or "").strip()
        if len(msg) > 74:
            msg = msg[:71] + "..."
        msg = html.escape(msg)
        dt = html.escape((c.get("committedDate") or "")[:10])
        y = 26 + i * 24
        commit_svgs.append(
            f'<rect x="0" y="{y - 12}" width="66" height="18" rx="9" fill="#ebf7ee"/>'
            f'<text x="33" y="{y}" text-anchor="middle" font-family="Consolas, monospace" font-size="10" font-weight="700" fill="#108942">{sha}</text>'
            f'<text x="80" y="{y}" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#0e1e15">{msg}</text>'
            f'<text x="1044" y="{y}" text-anchor="end" font-family="Consolas, monospace" font-size="10.5" fill="#6e7f75">{dt}</text>'
        )

    # Scalloped receipt notches on top edge
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 368" width="1120" height="368">
  <rect width="1120" height="368" rx="22" fill="#fbf9f5" stroke="#e8e3d8" stroke-width="1.5"/>

  <!-- Forest header ribbon -->
  <path d="M 0 22 Q 0 0 22 0 L 1098 0 Q 1120 0 1120 22 L 1120 62 L 0 62 Z" fill="#0f3822"/>
  <text x="38" y="38" font-family="Georgia, serif" font-size="20" font-weight="700" fill="#fbf9f5">Fresh Repository Ledger</text>
  <circle cx="1082" cy="31" r="4.5" fill="#22c55e">
    <animate attributeName="opacity" values="1;0.3;1" dur="2.1s" repeatCount="indefinite"/>
  </circle>
  <text x="1068" y="35" text-anchor="end" font-family="Consolas, monospace" font-size="11" fill="#bbf0cd">{html.escape(REPO)} · {TODAY}</text>

  <!-- Left: Rounded Pill Metrics -->
  <g transform="translate(38, 86)">{"".join(pill_svgs)}</g>

  <!-- Dotted vertical tear line -->
  <line x1="628" y1="86" x2="628" y2="212" stroke="#cbd5cf" stroke-width="1.5" stroke-dasharray="4 5"/>

  <!-- Right: Organic Rounded Language Bars -->
  <g transform="translate(670, 86)">
    <text x="0" y="6" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="1.2" fill="#0f3822">CODEBASE MIX</text>
    {"".join(lang_svgs)}
  </g>

  <!-- Horizontal dotted receipt tear line -->
  <line x1="38" y1="232" x2="1082" y2="232" stroke="#cbd5cf" stroke-width="1.5" stroke-dasharray="5 6"/>

  <!-- Recent Commits Ledger -->
  <g transform="translate(38, 256)">
    <text x="0" y="0" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="1.2" fill="#c2410c">LATEST DELIVERIES (COMMITS)</text>
    {"".join(commit_svgs)}
  </g>
</svg>'''


def main():
    d = fetch_data()
    os.makedirs("assets", exist_ok=True)
    with open("assets/repo-pulse.svg", "w", encoding="utf-8") as f:
        f.write(render_svg(d))
    print(f"Wrote assets/repo-pulse.svg: commits={d['commits']}, prs={d['prs_merged']}/{d['prs_open']}")


if __name__ == "__main__":
    main()
