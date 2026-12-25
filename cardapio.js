// Tudo o que muda no dia a dia fica aqui: sabores, preços, taxa de entrega e horários.
// Para tirar um sabor do cardápio, apague a linha dele.

export const loja = {
  whatsapp: '5554996595252',
  horaLimite: 17, // até esta hora o pedido sai no mesmo dia
  retirada: 'O endereço é enviado pelo WhatsApp.',
  // Taxa: valor mínimo até "kmInclusos"; depois soma "porKm" a cada km (só ida, arredondado para cima).
  tele: { minimo: 7, kmInclusos: 3, porKm: 1.5, maxKm: 10 },
};

const MASSA = 'farinha de trigo, açúcar, ovo, leite e manteiga';
const FAROFA = 'farinha de trigo, açúcar e manteiga';

// alergicos: o que o sabor tem além de trigo, ovo e leite, que estão em todas.
// podeConter: depende da marca usada; confira no rótulo.
// kcal: estimativa por 100 g. novo: mostra o selo. soSabado: só pode ser pedido para sábado.
export const grupos = [
  { preco: 15, fatia: 'simples', sabores: [
    { nome: 'Sem recheio', de: 'Streuselkuchen', recheio: '', kcal: 350 },
  ] },
  { preco: 20, fatia: 'nata', sabores: [
    { nome: 'Nata', de: 'Sahne', recheio: 'coco com leite condensado', cobertura: 'nata com açúcar', soSabado: true },
  ] },
  { preco: 25, fatia: 'chocolate', sabores: [
    { nome: 'Uva', de: 'Traube', recheio: 'uva', kcal: 250 },
    { nome: 'Maçã', de: 'Apfel', recheio: 'maçã', kcal: 250 },
    { nome: 'Goiabada', de: 'Guave', recheio: 'goiabada', kcal: 320 },
    { nome: 'Doce de leite', recheio: 'doce de leite', kcal: 340 },
    { nome: 'Chocolate', de: 'Schokolade', recheio: 'chocolate', podeConter: 'soja', kcal: 420 },
    { nome: 'Banana com açúcar e canela', de: 'Banane mit Zimt', recheio: 'banana, açúcar e canela', kcal: 270 },
  ] },
  { preco: 30, fatia: 'farofa', sabores: [
    { nome: 'Abacaxi', de: 'Ananas', recheio: 'abacaxi', kcal: 250 },
    { nome: 'Banoffie', recheio: 'banana com doce de leite', kcal: 300 },
    { nome: 'Romeu e Julieta', recheio: 'requeijão com goiabada', kcal: 320 },
    { nome: 'Coco com leite condensado', de: 'Kokos', recheio: 'coco com leite condensado', kcal: 360 },
    { nome: 'Coco com doce de leite', de: 'Kokos', recheio: 'coco com doce de leite', kcal: 360 },
    { nome: 'Amendoim com doce de leite', de: 'Erdnuss', recheio: 'amendoim com doce de leite', alergicos: 'amendoim', kcal: 370 },
  ] },
  { preco: 35, fatia: 'farofa', sabores: [
    { nome: 'Prestígio', de: 'Kokos und Schokolade', recheio: 'coco com chocolate preto', podeConter: 'soja', kcal: 380 },
    { nome: 'Abacaxi com coco', de: 'Ananas und Kokos', recheio: 'abacaxi com coco', kcal: 290 },
    { nome: 'Morango com chocolate branco', de: 'Erdbeere', recheio: 'morango com chocolate branco', podeConter: 'soja', kcal: 330 },
    { nome: 'Morango com chocolate preto', de: 'Erdbeere', recheio: 'morango com chocolate preto', podeConter: 'soja', kcal: 320 },
    { nome: 'Salame com requeijão', de: 'Salami', recheio: 'salame com requeijão', podeConter: 'soja', salgada: true, novo: true, kcal: 340 },
  ] },
  { preco: 40, fatia: 'california', sabores: [
    { nome: 'Califórnia', recheio: null, novo: true }, // recheio null = "pergunte pelo WhatsApp"
    { nome: 'Calabresa com requeijão', de: 'Wurst', recheio: 'calabresa com requeijão', podeConter: 'soja', salgada: true, novo: true, kcal: 330 },
  ] },
  { preco: 45, fatia: 'farofa', sabores: [
    { nome: 'Morango com Nutella', de: 'Erdbeere', recheio: 'morango com Nutella', alergicos: 'avelã e soja', kcal: 330 },
  ] },
];

export const base = { MASSA, FAROFA };

export const bairros = ['Annes', 'Boqueirão', 'Centro', 'Cruzeiro', 'Integração', 'José Alexandre Zachia', 'Lucas Araújo',
  'Nenê Graeff', 'Petrópolis', 'Planaltina', 'Roselândia', 'Santa Marta', 'São Cristóvão', 'São José', 'São Luiz Gonzaga',
  'Valinhos', 'Vera Cruz', 'Victor Issler', 'Vila Luíza', 'Vila Mattos', 'Vila Rodrigues', 'Vila Santa Maria'];
