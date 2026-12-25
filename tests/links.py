from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlsplit


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.ids.add(attrs['id'])
        self.links.extend(attrs[k] for k in ('href', 'src') if k in attrs)


page = Page()
page.feed(Path('index.html').read_text(encoding='utf-8'))
missing = [link for link in page.links if link.startswith('#') and link[1:] not in page.ids]
missing += [link for link in page.links if not link.startswith(('#', 'http')) and not Path(urlsplit(link).path).is_file()]
assert not missing, missing
print('Internal anchors and assets passed.')


def check(url):
    try:
        with urlopen(Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=20) as response:
            return f'{response.status} {url}'
    except Exception as error:
        return f'{error} {url}'


with ThreadPoolExecutor(max_workers=10) as pool:
    for result in pool.map(check, sorted(set(link for link in page.links if link.startswith('http')))):
        print(result)
