"""Shared static navigation and footer for every DASE page."""
VERSION = '20261226-unified'


def label(key, kind):
    if kind == 'home':
        return 'data-i18n="nav' + key.title() + '"'
    if kind == 'art':
        return ('data-wcopy="navWorkshops"' if key == 'workshops' else 'data-copy="' + key + '"')
    return 'data-nav="' + key + '"'


def links(prefix, kind, active='', footer=False):
    paths = {'coffee':prefix+'index.html#coffee', 'books':prefix+'books/', 'art':prefix+'art/',
             'workshops':prefix+'art/#workshops', 'visit':prefix+'index.html#visit'}
    if kind == 'home':
        paths.update(coffee='#coffee',visit='#visit')
    if active == 'art':
        paths.update(art='./',workshops='#workshops')
    if active == 'books':
        paths['books'] = './' if prefix == '../' else '../'
    names = {'coffee':'KAHVE','books':'KİTAPLAR','art':'SANAT','workshops':'WORKSHOP','visit':'ZİYARET'}
    keys = ['books','art','visit'] if footer else list(names)
    return '\n'.join('<a href="'+paths[key]+'" '+label(key,kind)+(' aria-current="page"' if key==active and not footer else '')+(' id="visit"' if kind=='books' and key=='visit' and not footer else '')+'>'+names[key]+'</a>' for key in keys)


def header(prefix, kind, active=''):
    if kind == 'books':
        tr = 'id="language-tr" data-books-lang="tr"'
        en = 'id="language" data-books-lang="en"'
    else:
        tr, en = 'data-lang="tr"', 'data-lang="en"'
    basket = '<button id="basket-open" type="button" class="basket-open" aria-haspopup="dialog" hidden><span data-copy="basket">Sepet</span> <span id="basket-count">0</span></button>' if kind == 'art' else ''
    return f'''<header class="dase-header site-header">
<a class="brand" href="{prefix+'index.html' if prefix else '#top'}">dase <small>coffee</small></a>
<nav class="site-nav" aria-label="Ana menü">{links(prefix,kind,active)}</nav>
<div class="header-actions"><div class="lang" role="group" aria-label="Dil seçimi"><button type="button" {tr} aria-pressed="true">TR</button><span aria-hidden="true">/</span><button type="button" {en} aria-pressed="false">EN</button></div>{basket}</div>
</header>'''


def footer(prefix, kind):
    return f'''<footer class="dase-footer site-footer">
<a class="brand" href="{prefix+'index.html' if prefix else '#top'}">dase <small>coffee</small></a>
<address class="street-address">Kuloğlu Mahallesi,<br>Hacıoğlu Sokak No: 1B<br>Beyoğlu/İstanbul</address>
<div class="footer-contact"><nav class="footer-nav" aria-label="DASE">{links(prefix,kind,footer=True)}</nav><a href="mailto:info@dasecoffee.co">info@dasecoffee.co</a></div>
</footer>'''


def sync_pages(root=None):
    """Update the three entry pages without touching their content or scripts."""
    import re
    from pathlib import Path
    root = Path(root) if root else Path(__file__).resolve().parents[1]
    for filename, prefix, kind, active in [('index.html','','home',''),('art/index.html','../','art','art'),('books/index.html','../','books','books')]:
        path = root / filename
        html = path.read_text(encoding='utf-8')
        html = re.sub(r'<header(?:\s[^>]*)?>.*?</header>',lambda _:header(prefix,kind,active),html,count=1,flags=re.S)
        html = re.sub(r'<footer(?:\s[^>]*)?>.*?</footer>',lambda _:footer(prefix,kind),html,count=1,flags=re.S)
        stylesheet = '<link rel="stylesheet" href="'+prefix+'assets/site.css?v='+VERSION+'">'
        if re.search(r'<link[^>]+href="[^"]*assets/site\.css[^\"]*"[^>]*>',html):
            html = re.sub(r'<link[^>]+href="[^"]*assets/site\.css[^\"]*"[^>]*>',stylesheet,html)
        else:
            html = html.replace('</head>','  '+stylesheet+'\n</head>')
        path.write_text(html,encoding='utf-8')


if __name__ == '__main__':
    sync_pages()
