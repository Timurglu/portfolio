"""Copy the home preview to static pages and redirects, including on localhost."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
home = (root / 'index.html').read_text()
start = home.index('  <meta property="og:type"')
end = home.index('  <script type="application/ld+json">', start)
preview = home[start:end]
base = 'https://timurglu.github.io/portfolio/'
redirect = root / '_layouts/redirect.html'
pages = [*root.glob('*.html'), root / 'about/index.html', *root.glob('communication/**/*.html'),
         *root.glob('assets/cases/**/*.html'), redirect]
for page in pages:
    if page == root / 'index.html':
        continue
    html = page.read_text()
    route = re.search(r'^permalink: /(.*)$', html, re.M)
    url = base + (route[1] if route else page.relative_to(root).as_posix().removesuffix('index.html'))
    if page == redirect:
        url = '{{ page.redirect.to | escape }}'
    tags = preview.replace(f'content="{base}"', f'content="{url}"')
    html = re.sub(r'^  <meta (?:property="og:[^"]+"|name="twitter:card") .+?>\n', '', html, flags=re.M)
    pos = html.index('\n', html.index('</title>')) + 1
    page.write_text(html[:pos] + tags + html[pos:])
