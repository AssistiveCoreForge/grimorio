// Tipos de registro. Para criar um tipo ou campo novo, basta editar esta lista.
// Campo: [chave, rótulo, formato, ajuda ou sugestões]
// Formatos: texto | longo | linhas (um item por linha) | passos (numerados) | data | hora | url
export const TIPOS = {
  entidade: {
    nome: 'Entidade', plural: 'Entidades', artigo: 'Nova entidade',
    resumo: 'Deuses, anjos, demônios, espíritos',
    icone: '<path d="M3 16C8 8 24 8 29 16C24 24 8 24 3 16Z"/><circle cx="16" cy="16" r="4.5"/><path d="M16 3v3M7 5l1.500 3M25 5l-1.500 3"/>',
    campos: [
      ['classe', 'Classe', 'texto', ['Divindade', 'Anjo', 'Arcanjo', 'Demônio', 'Orixá', 'Espírito', 'Ancestral', 'Elemental', 'Egrégora', 'Servidor']],
      ['nomes', 'Outros nomes e epítetos', 'texto'],
      ['tradicao', 'Tradição ou panteão', 'texto'],
      ['dominios', 'Domínios', 'texto', 'O que rege ou protege'],
      ['simbolos', 'Símbolos e atributos', 'texto'],
      ['oferendas', 'Oferendas', 'linhas'],
      ['cuidados', 'Cuidados e tabus', 'longo'],
    ],
  },
  ritual: {
    nome: 'Ritual', plural: 'Rituais', artigo: 'Novo ritual',
    resumo: 'Cerimônias, banimentos, celebrações',
    icone: '<circle cx="16" cy="16" r="13"/><path d="M16 4.500L22.800 25.300L5 12.400H27L9.200 25.300Z"/>',
    campos: [
      ['finalidade', 'Finalidade', 'texto'],
      ['tradicao', 'Tradição', 'texto'],
      ['momento', 'Momento propício', 'texto', 'Fase da lua, dia, hora, data'],
      ['duracao', 'Duração', 'texto'],
      ['materiais', 'Materiais', 'linhas'],
      ['passos', 'Passos', 'passos'],
      ['cuidados', 'Cuidados', 'longo'],
    ],
  },
  magia: {
    nome: 'Magia', plural: 'Magias', artigo: 'Nova magia',
    resumo: 'Feitiços, encantamentos, receitas',
    icone: '<path d="M10 14C10 9 13 8 16 2C17 7 22 9 22 14A6 6 0 0 1 10 14Z"/><path d="M12 23H20V30H12ZM16 20v3M7 30H25"/>',
    campos: [
      ['intencao', 'Intenção', 'texto'],
      ['tradicao', 'Tradição', 'texto'],
      ['momento', 'Momento propício', 'texto', 'Fase da lua, dia, hora, data'],
      ['materiais', 'Ingredientes e materiais', 'linhas'],
      ['passos', 'Preparo e execução', 'passos'],
      ['palavras', 'Palavras ou encantamento', 'longo'],
      ['resultado', 'Resultado observado', 'longo'],
      ['cuidados', 'Cuidados', 'longo'],
    ],
  },
  simbolo: {
    nome: 'Símbolo', plural: 'Símbolos', artigo: 'Novo símbolo',
    resumo: 'Sigilos, selos, runas, glifos',
    icone: '<circle cx="16" cy="13" r="6"/><path d="M9 3A7 5 0 0 0 23 3M16 19V30M11 25H21"/>',
    campos: [
      ['significado', 'Significado', 'longo'],
      ['origem', 'Origem', 'texto'],
      ['tradicao', 'Tradição', 'texto'],
      ['uso', 'Uso', 'longo'],
    ],
  },
  correspondencia: {
    nome: 'Correspondência', plural: 'Correspondências', artigo: 'Nova correspondência',
    resumo: 'Ervas, cristais, planetas, cores',
    icone: '<path d="M16 30V12M16 20C8 20 5 15 5 9C12 9 16 13 16 20ZM16 15C16 8 20 4 27 3C27 10 24 15 16 15Z"/>',
    campos: [
      ['categoria', 'Categoria', 'texto', ['Erva', 'Cristal', 'Metal', 'Planeta', 'Elemento', 'Cor', 'Número', 'Incenso', 'Animal', 'Dia da semana', 'Arcano']],
      ['nomes', 'Outros nomes', 'texto', 'Nome científico ou popular'],
      ['planeta', 'Planeta', 'texto', ['Sol', 'Lua', 'Mercúrio', 'Vênus', 'Marte', 'Júpiter', 'Saturno']],
      ['elemento', 'Elemento', 'texto', ['Fogo', 'Terra', 'Ar', 'Água', 'Éter']],
      ['usos', 'Usos', 'linhas'],
      ['cuidados', 'Segurança', 'longo', 'Toxicidade, contraindicações, manuseio'],
    ],
  },
  conceito: {
    nome: 'Conceito', plural: 'Conceitos', artigo: 'Novo conceito',
    resumo: 'Tradições, escolas, teorias',
    icone: '<circle cx="16" cy="5" r="3"/><circle cx="6" cy="16" r="3"/><circle cx="26" cy="16" r="3"/><circle cx="16" cy="27" r="3"/><path d="M14 7L8 14M18 7L24 14M8 18L14 25M24 18L18 25M9 16H23"/>',
    campos: [
      ['definicao', 'Definição', 'longo'],
      ['tradicao', 'Tradição', 'texto'],
      ['epoca', 'Época', 'texto'],
      ['autores', 'Autores e praticantes', 'texto'],
    ],
  },
  fonte: {
    nome: 'Fonte', plural: 'Fontes', artigo: 'Nova fonte',
    resumo: 'Livros, manuscritos, artigos, relatos',
    icone: '<path d="M16 8C12 4 7 4 3 5V26C7 25 12 25 16 29C20 25 25 25 29 26V5C25 4 20 4 16 8ZM16 8V29"/>',
    campos: [
      ['autor', 'Autoria', 'texto'],
      ['formato', 'Formato', 'texto', ['Livro', 'Manuscrito', 'Artigo', 'Vídeo', 'Relato oral', 'Site']],
      ['ano', 'Ano', 'texto'],
      ['editora', 'Edição ou acervo', 'texto'],
      ['url', 'Link', 'url'],
      ['trechos', 'Trechos marcados', 'longo'],
    ],
  },
  diario: {
    nome: 'Prática', plural: 'Diário', artigo: 'Nova prática',
    resumo: 'Práticas, sonhos, presságios, resultados',
    icone: '<path d="M21 4A13 13 0 1 0 28 22A11 11 0 0 1 21 4Z"/><path d="M25 8v6M22 11h6"/>',
    campos: [
      ['data', 'Data', 'data'],
      ['hora', 'Hora', 'hora'],
      ['pratica', 'O que foi feito', 'longo'],
      ['estado', 'Estado antes', 'texto', 'Corpo, humor, ambiente'],
      ['resultado', 'O que aconteceu', 'longo'],
    ],
  },
};

export const ORIGENS = {
  historica: 'Fonte histórica',
  tradicao: 'Tradição viva ou oral',
  moderna: 'Autoria moderna',
  pessoal: 'Experiência pessoal',
  incerta: 'Ainda não verifiquei',
};
