"""issues.json의 이슈를 gh CLI로 만든다. 같은 제목이 있으면 건너뛴다."""
import json, subprocess, sys
repo = "khxxn/maeum-care-map"
issues = json.load(open(sys.argv[1], encoding="utf-8"))
existing = subprocess.run(["gh", "issue", "list", "-R", repo, "--state", "all", "--limit", "200", "--json", "title", "--jq", ".[].title"],
                          capture_output=True, text=True, encoding="utf-8", check=True).stdout.splitlines()
for it in issues:
    if it["title"] in existing:
        print("skip", it["title"]); continue
    r = subprocess.run(["gh", "issue", "create", "-R", repo, "--title", it["title"], "--body", it["body"]],
                       capture_output=True, text=True, encoding="utf-8")
    print(r.stdout.strip() or r.stderr.strip())
