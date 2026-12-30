# /// script
# requires-python = ">=3.11"
# dependencies = ["strictyaml>=1.7.3", "pyyaml>=6"]
# ///
"""Check every skill in a skills folder against the Agent Skills format.

Usage: uv run check_all.py [skills-folder]     (default: .claude/skills)
Exit 1 when a header cannot be read or has no name or description.
"""
import sys
from pathlib import Path

import yaml
from skills_ref.validator import validate


def header_error(skill_file: Path) -> str | None:
    """Return what stops an ordinary YAML reader from using the header, or None when it is fine."""
    text = skill_file.read_text(encoding="utf-8")
    parts = text.split("---", 2)
    if not text.startswith("---") or len(parts) < 3:
        return "no header on the first line"
    try:
        header = yaml.safe_load(parts[1])
    except yaml.YAMLError as error:
        return " ".join(str(error).split())[:200]
    if not isinstance(header, dict):
        return "header is not a list of fields"
    missing = [field for field in ("name", "description") if not header.get(field)]
    return f"missing {' and '.join(missing)}" if missing else None


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".claude/skills")
    folders = sorted(d for d in root.iterdir() if (d / "SKILL.md").is_file())
    if not folders:
        print(f"No skills found in {root}")
        return 1
    broken, strict, extra, other = [], [], [], []
    for folder in folders:
        error = header_error(folder / "SKILL.md")
        if error:
            broken.append(f"{folder.name}: {error}")
            continue
        for problem in validate(folder):
            first_line = problem.splitlines()[0]
            if "Invalid YAML" in problem:
                strict.append(folder.name)
            elif "Unexpected fields" in problem:
                extra.append(folder.name)
            else:
                other.append(f"{folder.name}: {first_line}")
    print(f"{len(folders)} skills checked")
    print(f"{len(extra)} use extra header fields (harmless in Claude Code)")
    print(f"{len(strict)} use list or map styles the strict reader rejects (fine in Claude Code; name and length not checked)")
    for title, rows in (("Broken header, fix these", broken), ("Other", other)):
        print(f"{title}: {len(rows)}")
        for row in rows:
            print("  " + row)
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
