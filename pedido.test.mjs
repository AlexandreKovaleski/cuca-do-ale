import test from 'node:test';
import assert from 'node:assert/strict';
import { acharKm, agoraEmBrasilia, erroNaData, mensagem, primeiraData, taxaDeEntrega } from './pedido.js';
import { bairros, grupos, loja } from './cardapio.js';

test('hora de Brasília, inclusive na virada do dia', () => {
  assert.deepEqual(agoraEmBrasilia(new Date('2026-12-26T02:30:00Z')), { dia: '2026-12-25', hora: 23 });
  assert.deepEqual(agoraEmBrasilia(new Date('2026-12-26T03:05:00Z')), { dia: '2026-12-26', hora: 0 });
});

test('pedido até as 17h sai hoje; depois, amanhã; Nata só no sábado', () => {
  const sexta = (hora) => ({ dia: '2026-12-25', hora }), sabado = (hora) => ({ dia: '2026-12-26', hora });
  assert.equal(primeiraData(sexta(16), 17, false), '2026-12-25');
  assert.equal(primeiraData(sexta(17), 17, false), '2026-12-26');
  assert.equal(primeiraData(sexta(10), 17, true), '2026-12-26');
  assert.equal(primeiraData(sabado(16), 17, true), '2026-12-26');
  assert.equal(primeiraData(sabado(17), 17, true), '2027-01-02');
  assert.match(erroNaData('2026-12-25', sexta(17), 17, false), /amanhã/);
  assert.match(erroNaData('2026-12-24', sexta(9), 17, false), /passou/);
  assert.match(erroNaData('2026-12-28', sexta(9), 17, true), /sábado/);
  assert.equal(erroNaData('2026-12-26', sexta(18), 17, true), '');
  assert.ok(erroNaData('', sexta(9), 17, false));
});

test('taxa: mínimo até 3 km, R$ 2 por km depois, a combinar acima de 10 km', () => {
  const t = { minimo: 8, kmInclusos: 3, porKm: 2, maxKm: 10 };
  assert.deepEqual([0.4, 3, 3.1, 4, 6, 10, 10.1, null].map((k) => taxaDeEntrega(k, t)), [8, 8, 10, 10, 14, 22, null, null]);
  const gratis = { minimo: 0, kmInclusos: 5, porKm: 1.5, maxKm: 10 };
  assert.deepEqual([1, 5, 5.1, 6, 7].map((k) => taxaDeEntrega(k, gratis)), [0, 0, 1.5, 1.5, 3]);
});

test('distância pela rua e número, com o bairro como reserva', () => {
  const d = { bairros: { Centro: 1, Petrópolis: 4 }, ruas: { 'Rua Morom': { Centro: [[100, 1.2], [900, 2.4]], Petrópolis: [[41, 4.4]] } } };
  assert.equal(acharKm(d, 'Centro', 'Rua Morom', '899'), 1.2);
  assert.equal(acharKm(d, 'Centro', 'r. môrom', '900'), 2.4);
  assert.equal(acharKm(d, 'Centro', 'Morom', '5'), 1.2);
  assert.equal(acharKm(d, 'Petrópolis', 'Rua Morom', '900'), 4.4);
  assert.equal(acharKm(d, 'Petrópolis', 'Rua Nova', '10'), 4);
  assert.equal(acharKm(d, 'Centro', 'Rua Morom', 's/n'), 1);
  assert.equal(acharKm(d, 'Centro', 'Rua Morom', '1.300'), 2.4);
  assert.equal(acharKm({ bairros: { A: 9 }, ruas: { 'Avenida Brasil Oeste': { A: [[1, 2]] }, 'Avenida Brasil Leste': { B: [[1, 5]] } } }, 'A', 'Avenida Brasil', '50'), 2);
  assert.equal(acharKm(d, 'Outro', 'Rua Morom', '10'), null);
  assert.equal(acharKm(null, 'Centro', 'Rua Morom', '10'), null);
});

test('mensagem soma a taxa, ou avisa que falta combinar', () => {
  const p = { itens: [{ nome: 'Uva', qtd: 2, preco: 25 }], nome: 'Ana', data: '2026-12-26', modo: 'entrega', rua: 'Rua Morom', numero: '10',
    bairro: 'Centro', km: 3.4, taxa: 10, pagamento: 'Dinheiro', troco: 'R$ 100' };
  const m = mensagem(p);
  for (const s of ['2x Uva: R$ 50,00', 'sábado', 'R$ 10,00 (3,4 km', 'troco para R$ 100', '*Total: R$ 60,00*']) assert.ok(m.includes(s), s + '\n' + m);
  assert.ok(mensagem({ ...p, taxa: 0 }).includes('Grátis (3,4 km'));
  assert.ok(mensagem({ ...p, km: null, taxa: null }).endsWith('*Total: R$ 50,00* + entrega'));
  assert.ok(mensagem({ ...p, modo: 'retirada' }).endsWith('*Total: R$ 50,00*'));
});

test('cardápio igual ao cartaz: 22 sabores, 7 preços, nomes sem repetir', () => {
  const nomes = grupos.flatMap((g) => g.sabores.map((s) => s.nome));
  assert.deepEqual(grupos.map((g) => g.preco), [15, 20, 25, 30, 35, 40, 45]);
  assert.equal(new Set(nomes).size, nomes.length);
  assert.equal(nomes.length, 22);
  assert.match(loja.whatsapp, /^55\d{11}$/);
  assert.equal(bairros.length, 22);
});
