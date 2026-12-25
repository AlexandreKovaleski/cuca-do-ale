"""Gera enderecos.json: a distância de carro da cozinha até cada rua e número de Passo Fundo.

Uso: python ferramentas/gerar-enderecos.py LATITUDE LONGITUDE [saida.json] [pasta_de_downloads]
Rode de novo só se o endereço da cozinha mudar. A origem não é gravada no arquivo.
Fontes: IBGE (CNEFE, Censo 2022), OpenStreetMap (bairros) e OSRM (rotas).
"""
import csv, io, json, math, statistics, sys, tempfile, time, urllib.parse, urllib.request, zipfile
from collections import defaultdict
from pathlib import Path

CNEFE = "https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/Arquivos_CNEFE/CSV/Municipio/43_RS/4314100_PASSO_FUNDO.zip"
OVERPASS = "https://overpass-api.de/api/interpreter?data=" + urllib.parse.quote(
    '[out:json][timeout:60];area["IBGE:GEOCODIGO"="4314100"]->.a;rel(area.a)[admin_level=10];out geom;')
OSRM = "https://router.project-osrm.org/table/v1/driving/"
FATOR_RUA = 1.35  # km de rua / linha reta, medido em 550 pares de pontos da cidade
CELULA = 0.002    # ~200 m

lat0, lon0 = float(sys.argv[1]), float(sys.argv[2])
assert -28.42 < lat0 < -28.12 and -52.68 < lon0 < -52.21, "A origem precisa ficar em Passo Fundo (latitude, longitude)."
saida = Path(sys.argv[3] if len(sys.argv) > 3 else "enderecos.json")
pasta = Path(sys.argv[4] if len(sys.argv) > 4 else tempfile.mkdtemp())


def baixar(url, nome=None):
    if nome and (pasta / nome).exists():
        return (pasta / nome).read_bytes()
    req = urllib.request.Request(url, headers={"User-Agent": "calculo-de-entrega/1.0"})
    dados = urllib.request.urlopen(req, timeout=120).read()
    if nome:
        (pasta / nome).write_bytes(dados)
    return dados


def reta_km(a, b):
    dy = math.radians(b[0] - a[0])
    dx = math.radians(b[1] - a[1]) * math.cos(math.radians((a[0] + b[0]) / 2))
    return 6371 * math.hypot(dx, dy)


def dentro(p, lados):
    y, x = p
    return sum((ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax for (ay, ax), (by, bx) in lados) % 2 == 1


def bonito(s):
    ligacao = {"de", "da", "do", "das", "dos", "e"}
    return " ".join(p if p in ligacao and i else p.capitalize() for i, p in enumerate(s.lower().split()))


poligonos = {}
for r in json.loads(baixar(OVERPASS, "bairros.json"))["elements"]:
    if r.get("tags", {}).get("admin_level") == "10":
        lados = []
        for m in r["members"]:
            g = [(q["lat"], q["lon"]) for q in m.get("geometry", [])] if m.get("role") == "outer" else []
            lados += zip(g, g[1:])
        poligonos[r["tags"]["name"]] = lados
assert len(poligonos) >= 20, "Poucos bairros encontrados no OpenStreetMap."

z = zipfile.ZipFile(io.BytesIO(baixar(CNEFE, "cnefe.zip")))
caixa = {n: (min(a[0] for a, _ in l), max(a[0] for a, _ in l), min(a[1] for a, _ in l), max(a[1] for a, _ in l)) for n, l in poligonos.items()}
na_caixa = lambda p, c: c[0] <= p[0] <= c[1] and c[2] <= p[1] <= c[3]
bairro_de, por_bairro, enderecos = {}, defaultdict(list), []
for r in csv.DictReader(io.TextIOWrapper(z.open(z.namelist()[0]), "utf-8-sig"), delimiter=";"):
    p = (float(r["LATITUDE"]), float(r["LONGITUDE"]))
    if p not in bairro_de:
        bairro_de[p] = next((n for n, lados in poligonos.items() if na_caixa(p, caixa[n]) and dentro(p, lados)), None)
    b = bairro_de[p]
    if not b:
        continue
    por_bairro[b].append(p)
    if r["NUM_ENDERECO"] not in ("", "0"):
        rua = bonito(" ".join(filter(None, (r["NOM_TIPO_SEGLOGR"], r["NOM_TITULO_SEGLOGR"], r["NOM_SEGLOGR"]))))
        if rua == "Avenida Brasil":
            continue  # três registros soltos; a avenida está como Oeste, Leste e Centro
        enderecos.append((rua, b, int(r["NUM_ENDERECO"]), p))

celula = lambda p: (math.floor(p[0] / CELULA), math.floor(p[1] / CELULA))
grupos = defaultdict(list)
for *_, p in enderecos:
    grupos[celula(p)].append(p)
centro = lambda pts: (statistics.median(p[0] for p in pts), statistics.median(p[1] for p in pts))
pontos = {("c", k): centro(v) for k, v in grupos.items()} | {("b", n): centro(v) for n, v in por_bairro.items()}

km, chaves, estimados = {}, list(pontos), 0
for i in range(0, len(chaves), 90):
    lote = chaves[i:i + 90]
    coords = ";".join(f"{lon},{lat}" for lat, lon in [(lat0, lon0)] + [pontos[c] for c in lote])
    resp = json.loads(baixar(f"{OSRM}{coords}?sources=0&annotations=distance"))
    assert resp["code"] == "Ok", resp
    for c, d in zip(lote, resp["distances"][0][1:]):
        estimados += d is None
        # no mínimo 1 km, para o arquivo público não apontar a quadra da cozinha
        km[c] = max(1, round(d / 1000 if d is not None else reta_km((lat0, lon0), pontos[c]) * FATOR_RUA, 1))
    time.sleep(1.1)

ruas = defaultdict(lambda: defaultdict(lambda: defaultdict(list)))
for rua, b, n, p in enderecos:
    ruas[rua][b][n].append(km["c", celula(p)])
final = {}
for rua, bairros in sorted(ruas.items()):
    final[rua] = {}
    for b, numeros in bairros.items():
        trechos = []
        for n in sorted(numeros):
            d = statistics.median_high(numeros[n])
            if not trechos or trechos[-1][1] != d:
                trechos.append([n, d])  # vale deste número até o próximo trecho
        final[rua][b] = trechos
saida.write_text(json.dumps({"bairros": {n: km["b", n] for n in sorted(por_bairro)}, "ruas": final},
                            ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"{len(final)} ruas, {len(enderecos)} endereços, {len(grupos)} células, {estimados} estimadas em linha reta, {saida.stat().st_size // 1024} KB")
