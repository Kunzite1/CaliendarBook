"""从 demo 的本地资源生成可单独发到手机的 HTML。只需 Python 3 标准库。"""

import argparse
from base64 import b64encode
from pathlib import Path

source = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--output", type=Path, default=source.parent / "preview" / "yuejian.html")
output = parser.parse_args().output


def read(name):
    return (source / name).read_text(encoding="utf-8")


html = read("index.html")
icon = b64encode((source / "app-icon.svg").read_bytes()).decode("ascii")
html = html.replace('href="app-icon.svg"', f'href="data:image/svg+xml;base64,{icon}"')
html = html.replace('<link rel="stylesheet" href="style.css">', "<style>\n" + read("style.css") + "</style>")
# Inline classic scripts at the end of the document to preserve their original defer order.
for script in ["icons.js", "calendar.js", "app.js"]:
    html = html.replace(f'  <script defer src="{script}"></script>\n', "")
    html = html.replace("</body>", "<script>\n" + read(script) + "</script>\n</body>")
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(html, encoding="utf-8")
print(output)
