from pathlib import Path
import re

for directory in ("app/components/mini-jeux/jeux", "app/components/analyste/jeux"):
    print(f"\n## {directory}")
    for file in sorted(Path(directory).glob("*.vue")):
        text = file.read_text(encoding="utf-8")
        strings = set(re.findall(r"""['"]([^'"\n]{2,})['"]""", text))
        strings = sorted(s for s in strings if re.search(r"[A-Za-zÀ-ÿ]", s))
        print(f"\n### {file.name}")
        for value in strings:
            print(value)
