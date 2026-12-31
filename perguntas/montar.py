"""Lê perguntas.txt e gera perguntas.js (jogo) e REVISAO.md (conferência)."""
import json, random, re, unicodedata
from pathlib import Path
P = Path(__file__).parent
def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
cats, cat = [], None
for n, l in enumerate((P/'perguntas.txt').read_text(encoding='utf-8').splitlines(), 1):
    l = l.strip()
    if not l or l.startswith('//'): continue
    if l.startswith('# '):
        cat = {'id': slug(l[2:]), 'nome': l[2:], 'perguntas': []}; cats.append(cat); continue
    p = [x.strip() for x in l.split('|')]
    if len(p) not in (5, 6) or not all(p) or len(set(p[1:5])) != 4:
        raise SystemExit(f'Linha {n} com formato errado: {l}')
    # id depende do texto: reordenar o arquivo não perde o histórico de respondidas
    q = {'id': cat['id'] + ':' + slug(p[0])[:70], 'texto': p[0], 'opcoes': p[1:5], 'certa': 0}
    if len(p) == 6: q['comentario'] = p[5]
    cat['perguntas'].append(q)
md = ['# Perguntas para revisão\n']
for c in cats:
    r = random.Random(c['id'])
    me = c['perguntas']
    pos = [i % 4 for i in range(len(me))]; r.shuffle(pos)
    for q, k in zip(me, pos):
        certa, outras = q['opcoes'][0], q['opcoes'][1:]; r.shuffle(outras)
        outras.insert(k, certa); q['opcoes'], q['certa'] = outras, k
    md.append(f"\n## {c['nome']} ({len(c['perguntas'])})\n")
    for i, q in enumerate(c['perguntas'], 1):
        md.append(f"{i}. {q['texto']} " + ' · '.join(f"**{'ABCD'[j]}) {o} ✔**" if j == q['certa'] else f"{'ABCD'[j]}) {o}" for j, o in enumerate(q['opcoes'])) + (f" ({q['comentario']})" if 'comentario' in q else ''))
ids = [q['id'] for c in cats for q in c['perguntas']]
assert len(ids) == len(set(ids)), 'pergunta repetida'
(P/'perguntas.js').write_text('window.CATEGORIAS = ' + json.dumps(cats, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
(P/'REVISAO.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
for c in cats: print(c['nome'], len(c['perguntas']))
print('total', len(ids))
