// Configurações do site. Edite aqui, sem mexer no resto do código.
window.SITE = {
  nome: "França e Escobar Imóveis",
  endereco: "Avenida James Mendonça Clark, 100 – Loja 01, Pontinha – Araruama/RJ – CEP 28982-050",
  // código do imóvel cuja primeira foto aparece na capa (deixe "" para usar o primeiro destaque)
  capaImovel: "CASA02",
  creci: "CRECI 76.491/RJ – 92.659/RJ",
  instagram: "https://www.instagram.com/francaescobarimoveis", // ex.: "https://www.instagram.com/seuperfil" (vazio = não mostra)

  // Filtro de busca (listas fixas; imóveis cadastrados em outros valores também aparecem)
  tipos: ["Casa", "Casa Duplex", "Loft", "Lote", "Sobrado", "Terreno", "Terreno Comercial", "Triplex"],
  cidades: ["Araruama", "Cabo Frio", "Saquarema"],
  bairros: {
    "Araruama": ["Areal", "Bananeiras (Iguabinha)", "Coqueiral", "Fazendinha", "Iguabinha", "Pontinha", "Praça da Bandeira", "Vila Capri"],
    "Cabo Frio": [],   // a lista cresce sozinha conforme os imóveis cadastrados
    "Saquarema": []
  },

  // WhatsApp dos corretores (apenas números, com 55 + DDD)
  corretores: [
    { id: "a", nome: "Matheus França", creci: "76.491/RJ", whatsapp: "5522974008153", telefone: "(22) 97400-8153" },
    { id: "b", nome: "Guilherme Escobar", creci: "92.659/RJ", whatsapp: "5522992193982", telefone: "(22) 99219-3982" }
  ],
  // "alternar" = sorteia entre os corretores (o mesmo visitante vê sempre o mesmo número)
  // "por_assunto" = usa o mapa abaixo (ids dos corretores)
  roteamento: "alternar",
  porAssunto: { venda: "a", locacao: "b", anunciar: "a", financiamento: "a", geral: "a" },

  // Horário de atendimento (fuso de Brasília). Dia: 0=dom ... 6=sáb. [abre, fecha] em horas.
  horario: { 1: [9, 17], 2: [9, 17], 3: [9, 17], 4: [9, 17], 5: [9, 17], 6: [9, 12] },

  // Medição. Só carrega se o visitante aceitar os cookies. Deixe vazio até ter os IDs.
  ga4: "",        // ex.: "G-XXXXXXXXXX"
  metaPixel: "",  // ex.: "123456789012345"

  // Imóveis negociados: "mostrar" (com faixa "Negociado", no fim da lista) ou "ocultar"
  negociados: "mostrar"
};
