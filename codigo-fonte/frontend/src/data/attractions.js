export const categories = [
  { id: "all", label: "Todas" },
  { id: "natureza", label: "Natureza" },
  { id: "cultura", label: "Cultura" },
  { id: "aventura", label: "Aventura" },
];

export const heroStats = [
  { value: "5", label: "atrações oficiais selecionadas em Atibaia" },
  { value: "3", label: "perfis de passeio para hóspedes" },
  { value: "1 dia", label: "roteiro simples para ida e volta" },
];

export const spotlightCards = [
  {
    label: "Perfil ideal",
    value: "Famílias, casais e grupos",
  },
  {
    label: "Melhor época",
    value: "Dias secos e com boa visibilidade",
  },
  {
    label: "Deslocamento",
    value: "Carro, aplicativo ou trajeto guiado",
  },
  {
    label: "Duração média",
    value: "Passeios de meio período ou dia inteiro",
  },
];

export const attractions = [
  {
    id: 1,
    category: "aventura",
    title: "Monumento Natural Estadual da Pedra Grande",
    time: "Serra do Itapetinga",
    description:
      "Principal atrativo de Atibaia, a Pedra Grande reúne laje de granito, mirantes naturais e vista ampla de seis municípios. O acesso pode ser feito por trilhas ou estrada de terra, e o local é muito procurado para contemplação, fotos e voo livre.",
    tags: ["Vista panorâmica", "Trilhas e contemplação"],
    visualTone: "aventura",
    image: new URL("../img/pedra-grande.jpg", import.meta.url).href,
    credit: {
      label: "Foto: Luiz Pantoja / CC BY 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Pedra_Grande_-_Atibaia_(5004105963).jpg",
    },
    link: "https://descubraatibaia.tur.br/roteiros/aventura/monumento-natural-estadual-da-pedra-grande/",
  },
  {
    id: 2,
    category: "natureza",
    title: "Lago do Major e Teleférico",
    time: "Região central",
    description:
      "O Lago do Major é um dos pontos turísticos mais conhecidos da cidade. O complexo reúne quadra de areia, pista de cooper, pedalinhos e teleférico, sendo uma opção prática para caminhadas leves e passeios em família no centro de Atibaia.",
    tags: ["Pedalinhos e teleférico", "Passeio urbano"],
    visualTone: "natureza-alt",
    image: new URL("../img/lago-major.jpg", import.meta.url).href,
    link: "https://descubraatibaia.tur.br/roteiros/lazer/lago-do-major/",
  },
  {
    id: 3,
    category: "cultura",
    title: "Museu Municipal João Batista Conti",
    time: "Praça Bento Paes",
    description:
      "No centro histórico, o museu preserva a memória de Atibaia com acervo permanente e exposições temporárias. A Prefeitura informa atendimento de terça a domingo, das 11h às 17h, em um prédio tombado pelos órgãos de patrimônio.",
    tags: ["História local", "Centro histórico"],
    visualTone: "cultura",
    image: new URL("../img/museu-conti.jpg", import.meta.url).href,
    link: "https://descubraatibaia.tur.br/mapa-de-atibaia/centro/museu-joao-batista-conti/",
  },
  {
    id: 4,
    category: "natureza",
    title: "Parque Edmundo Zanoni",
    time: "Av. Horácio Netto",
    description:
      "O parque funciona todos os dias, das 8h às 18h, e segue recebendo melhorias de infraestrutura para visitantes. Além do passeio em área verde, o espaço costuma receber festivais e eventos tradicionais de Atibaia com programação para famílias.",
    tags: ["Passeio em família", "Eventos e lazer"],
    visualTone: "natureza",
    image: new URL("../img/zanoni.jpg", import.meta.url).href,
    credit: {
      label: "Foto: Sturm / CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Parque_Edmundo_Zanoni_(May_2018)_01.jpg",
    },
    link: "https://descubraatibaia.tur.br/roteiros/lazer/parque-edmundo-zanoni/",
  },
  {
    id: 5,
    category: "cultura",
    title: "Parque das Águas e Jardim Japonês",
    time: "Região do Balneário",
    description:
      "Próximo ao Centro de Convenções, o conjunto formado pelo Parque das Águas e o Jardim Japonês é indicado para caminhadas leves, contemplação e fotos. Segundo a Prefeitura, o espaço voltou a receber mais visitantes após melhorias e ampliação do acesso.",
    tags: ["Caminhada e contemplação", "Cartão-postal"],
    visualTone: "cultura-alt",
    image: new URL("../img/parque-aguas-japones.jpg", import.meta.url).href,
    credit: {
      label: "Foto: Mike Peel / CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Parque_Edmundo_Zanoni,_Atibaia_2018_08.jpg",
    },
    link: "https://descubraatibaia.tur.br/roteiros/lazer/parque-das-aguas-e-jardim-japones/",
  },
  {
    id: 6,
    category: "cultura",
    title: "Festa do Morango",
    time: "Parque do Morango Duílio Maziero",
    description:
      "Evento anual de Jarinu e Atibaia dedicado ao morango, com feira de produtores, praça de alimentação, artesanato, apresentações culturais e atividades para crianças. O festival é realizado no Parque do Morango e mostra a tradição da fruticultura regional.",
    tags: ["Festival de Morango", "Feira gastronômica"],
    visualTone: "festas",
    image: new URL("../img/festa-do-morango.jpg", import.meta.url).href,
    link: "https://circuitodasfrutasoficial.sp.gov.br/festas/festa-do-morango-de-jarinu-e-atibaia/",
  },
];

export const practicalInfo = [
  {
    title: "Quando visitar",
    description:
      "Em dias secos, a vista da Pedra Grande costuma render os melhores panoramas. Para passeios urbanos, manhã e fim da tarde são horários mais agradáveis.",
  },
  {
    title: "Como chegar",
    description:
      "As atrações urbanas ficam concentradas na região central e do Balneário. Para a Pedra Grande, vale conferir as condições de acesso antes de subir.",
  },
  {
    title: "O que levar",
    description:
      "Água, protetor solar, calçado confortável e celular carregado ajudam tanto nos roteiros urbanos quanto nos passeios de natureza.",
  },
  {
    title: "Dicas locais",
    description:
      "Para museus e parques, confirme horários oficiais antes da visita. Em trilhas e mirantes, respeite sinalização, clima e regras de preservação ambiental.",
  },
];

export const itinerary = [
  {
    title: "Manhã",
    description: "Pedra Grande ou Parque Edmundo Zanoni com clima mais ameno.",
  },
  {
    title: "Tarde",
    description: "Museu João Batista Conti e caminhada pelo Lago do Major.",
  },
  {
    title: "Fim do dia",
    description: "Parque das Águas e Jardim Japonês para fotos e passeio leve.",
  },
];
