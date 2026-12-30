// Registros de demonstração. Todos têm exemplo: true e podem ser removidos de uma vez.
const E = (id, tipo, titulo, campos, notas, tags, ligacoes, origem, onde, favorito = false) =>
  ({ id: 'ex-' + id, tipo, titulo, campos, notas, tags, ligacoes: ligacoes.map(l => 'ex-' + l), origem, onde, favorito, imagens: [], exemplo: true });
export const exemplos = hoje => [
  E('hecate', 'entidade', 'Hécate', {
    classe: 'Divindade', nomes: 'Enódia, Trívia, Ctônia, Propilaia', tradicao: 'Grécia antiga',
    dominios: 'Encruzilhadas, limiares, magia, fantasmas', simbolos: 'Tochas, chaves, cães, forma tríplice',
    oferendas: 'Pão ou bolos\nAlho\nOvos',
  }, 'Hesíodo a descreve com honras na terra, no mar e no céu. A imagem tríplice, voltada para três caminhos, aparece mais tarde.\n\nA refeição mensal deixada nas encruzilhadas está em [[Deipnon de Hécate]].',
  ['grécia', 'encruzilhada', 'lua'], ['deipnon'], 'historica', 'Hesíodo, Teogonia, 411–452', true),
  E('deipnon', 'ritual', 'Deipnon de Hécate', {
    finalidade: 'Oferecer a ceia mensal e encerrar o mês', tradicao: 'Atenas clássica', momento: 'Fim do mês lunar, com a lua escura',
    materiais: 'Alimentos simples\nPrato ou recipiente', passos: 'Limpar a casa e separar o que será descartado.\nPreparar a ceia.\nDeixar a oferenda numa encruzilhada.\nVoltar sem olhar para trás.',
    cuidados: 'Em versão atual, prefira alimentos que não façam mal a animais e recolha o recipiente.',
  }, 'Ceia oferecida a [[Hécate]]. O costume de não olhar para trás vem de ritos ctônicos e é comum em reconstruções modernas.', ['lua escura', 'grécia', 'mensal'], ['hecate'], 'historica', 'Aristófanes, Pluto, 594–597'),
  E('rmbp', 'ritual', 'Ritual menor de banimento do pentagrama', {
    finalidade: 'Limpar e equilibrar o espaço antes da prática', tradicao: 'Ordem Hermética da Aurora Dourada', duracao: '10 minutos',
    materiais: 'Adaga ou a própria mão', passos: 'Fazer a cruz cabalística.\nTraçar o pentagrama de banimento nos quatro quadrantes, a partir do leste.\nEvocar Rafael, Gabriel, Miguel e Auriel.\nRepetir a cruz cabalística.',
  }, 'Leste, Rafael. Oeste, Gabriel. Sul, Miguel. Norte, Auriel.', ['banimento', 'cabala', 'diário'], ['aurora'], 'moderna', 'Israel Regardie, The Golden Dawn', true),
  E('aurora', 'conceito', 'Aurora Dourada', {
    definicao: 'Ordem iniciática britânica que reuniu cabala, tarô, astrologia, alquimia e magia cerimonial num sistema de graus.',
    tradicao: 'Hermetismo', epoca: 'Fundada em Londres, 1888', autores: 'W. W. Westcott, S. L. MacGregor Mathers, W. R. Woodman',
  }, '', ['hermetismo', 'ordens'], ['rmbp'], 'historica', ''),
  E('sigilo', 'magia', 'Sigilo por letras', {
    intencao: 'Condensar um desejo num símbolo', tradicao: 'Método derivado de Austin Osman Spare', materiais: 'Papel\nCaneta',
    passos: 'Escrever o desejo numa frase curta.\nRiscar as letras repetidas.\nCombinar as letras restantes num único desenho.\nCarregar o sigilo e deixá-lo de lado.',
  }, 'Popularizado pela magia do caos a partir dos anos 1970.', ['sigilo', 'magia do caos'], [], 'moderna', 'A. O. Spare, The Book of Pleasure, 1913'),
  E('alecrim', 'correspondencia', 'Alecrim', {
    categoria: 'Erva', nomes: 'Salvia rosmarinus', planeta: 'Sol', elemento: 'Fogo', usos: 'Limpeza\nProteção\nMemória',
    cuidados: 'Óleo essencial não deve ser ingerido.',
  }, '', ['erva', 'limpeza', 'proteção'], [], 'historica', 'Nicholas Culpeper atribui a erva ao Sol'),
  E('agrippa', 'fonte', 'Três livros de filosofia oculta', { autor: 'Heinrich Cornelius Agrippa', formato: 'Livro', ano: '1533' },
    'Organiza a magia em natural, celestial e cerimonial. Boa referência para tabelas de correspondências.', ['renascimento', 'correspondências'], ['alecrim'], 'historica', ''),
  E('pratica', 'diario', 'Banimento antes de dormir', { data: hoje, hora: '22:30', pratica: 'Fiz o [[Ritual menor de banimento do pentagrama]] de pé, com a luz apagada.', estado: 'Cansaço leve', resultado: 'Mais foco na visualização do leste. O norte ficou fraco.' },
    '', ['banimento'], ['rmbp'], 'pessoal', ''),
];
