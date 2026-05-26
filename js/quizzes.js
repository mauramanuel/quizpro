/* ============================================================
   js/quizzes.js — Banco de dados de quizzes e perguntas
   QuizPro v2.0
============================================================ */

'use strict';

const QUIZZES = [
  {
    id: 1,
    name: 'Tecnologia & IA',
    desc: 'Teste os seus conhecimentos em inteligência artificial e tecnologia moderna',
    icon: '🤖',
    color: 'rgba(124,92,252,.15)',
    iconBg: 'rgba(124,92,252,.15)',
    difficulty: 'Intermédio',
    category: 'Tecnologia',
    timePerQ: 30,
    pointsPerCorrect: 100,
    questions: [
      {
        q: 'O que significa "IA" na computação?',
        opts: ['Inteligência Artificial', 'Interface Analógica', 'Integração Automatizada', 'Inteligência Algorítmica'],
        correct: 0,
        exp: 'IA (Inteligência Artificial) refere-se à simulação de processos de inteligência humana por sistemas de computador, como aprendizagem, raciocínio e autocorreção.',
      },
      {
        q: 'Qual linguagem de programação é mais usada em ciência de dados?',
        opts: ['JavaScript', 'C++', 'Python', 'Ruby'],
        correct: 2,
        exp: 'Python domina a ciência de dados graças às suas bibliotecas como NumPy, Pandas, Scikit-learn, TensorFlow e PyTorch — todas essenciais para ML e análise de dados.',
      },
      {
        q: 'O que é Machine Learning?',
        opts: ['Programação manual de regras', 'Sistema que aprende automaticamente com dados', 'Hardware especializado para IA', 'Base de dados relacional'],
        correct: 1,
        exp: 'Machine Learning é um subcampo da IA onde sistemas aprendem e melhoram com experiência sem serem explicitamente programados para cada tarefa.',
      },
      {
        q: 'O que significa HTTP?',
        opts: ['HyperText Transfer Protocol', 'High Tech Transfer Platform', 'Home Text Transform Protocol', 'HyperThread Transfer Program'],
        correct: 0,
        exp: 'HTTP (HyperText Transfer Protocol) é o protocolo fundamental da web que define como as mensagens são formatadas e transmitidas entre clientes e servidores.',
      },
      {
        q: 'O que é uma API REST?',
        opts: ['Um tipo de base de dados', 'Uma linguagem de programação', 'Interface de comunicação entre sistemas via HTTP', 'Um sistema operativo'],
        correct: 2,
        exp: 'REST API é um estilo arquitetural para criar serviços web que comunicam através de HTTP usando verbos como GET, POST, PUT e DELETE, baseado em recursos.',
      },
      {
        q: 'O que é Cloud Computing?',
        opts: ['Software instalado localmente', 'Serviços de computação fornecidos via internet', 'Um tipo de hardware', 'Uma linguagem de programação'],
        correct: 1,
        exp: 'Cloud Computing é a entrega de serviços de computação — incluindo servidores, armazenamento, bases de dados, redes, software — através da internet ("nuvem").',
      },
      {
        q: 'O que é um algoritmo?',
        opts: ['Um tipo de computador', 'Um conjunto de instruções para resolver um problema', 'Uma linguagem de programação', 'Um banco de dados'],
        correct: 1,
        exp: 'Um algoritmo é um conjunto de instruções passo-a-passo definidas para realizar uma tarefa ou resolver um problema, a base de toda a programação.',
      },
    ],
  },
  {
    id: 2,
    name: 'Ciências Naturais',
    desc: 'Explore o mundo da biologia, física e química neste quiz científico',
    icon: '🔬',
    color: 'rgba(61,255,160,.08)',
    iconBg: 'rgba(61,255,160,.1)',
    difficulty: 'Fácil',
    category: 'Ciências',
    timePerQ: 25,
    pointsPerCorrect: 80,
    questions: [
      {
        q: 'Qual é a fórmula química da água?',
        opts: ['H₂O₂', 'CO₂', 'H₂O', 'NaCl'],
        correct: 2,
        exp: 'A água (H₂O) é composta por dois átomos de hidrogénio e um átomo de oxigénio, ligados por ligações covalentes polares.',
      },
      {
        q: 'Qual é o planeta mais próximo do Sol?',
        opts: ['Vénus', 'Terra', 'Marte', 'Mercúrio'],
        correct: 3,
        exp: 'Mercúrio é o planeta mais próximo do Sol, com uma distância média de apenas 57,9 milhões de quilómetros. Apesar disso, não é o mais quente — esse título pertence a Vénus.',
      },
      {
        q: 'O DNA encontra-se principalmente em qual parte da célula?',
        opts: ['Mitocôndria', 'Ribossoma', 'Núcleo', 'Membrana celular'],
        correct: 2,
        exp: 'O DNA encontra-se principalmente no núcleo das células eucarióticas, organizado em cromossomas e protegido pela membrana nuclear.',
      },
      {
        q: 'Qual é a velocidade da luz no vácuo?',
        opts: ['300.000 km/s', '150.000 km/s', '450.000 km/s', '200.000 km/s'],
        correct: 0,
        exp: 'A velocidade da luz no vácuo é aproximadamente 299.792 km/s, uma constante fundamental da física representada pela letra \'c\'.',
      },
      {
        q: 'O que é fotossíntese?',
        opts: ['Processo de digestão animal', 'Produção de energia usando luz solar nas plantas', 'Reprodução celular', 'Transporte de nutrientes no sangue'],
        correct: 1,
        exp: 'Fotossíntese é o processo pelo qual plantas, algas e cianobactérias convertem luz solar, CO₂ e água em glucose e oxigénio: 6CO₂ + 6H₂O + luz → C₆H₁₂O₆ + 6O₂',
      },
      {
        q: 'Quantos ossos tem o corpo humano adulto?',
        opts: ['156', '206', '256', '306'],
        correct: 1,
        exp: 'O corpo humano adulto tem 206 ossos. Os bebés nascem com cerca de 270-300 ossos, mas muitos fundem-se ao longo do crescimento.',
      },
    ],
  },
  {
    id: 3,
    name: 'História Mundial',
    desc: 'Da antiguidade aos dias modernos — quanto sabe da história humana?',
    icon: '🌍',
    color: 'rgba(245,200,66,.08)',
    iconBg: 'rgba(245,200,66,.1)',
    difficulty: 'Difícil',
    category: 'História',
    timePerQ: 35,
    pointsPerCorrect: 120,
    questions: [
      {
        q: 'Em que ano começou a Segunda Guerra Mundial?',
        opts: ['1935', '1939', '1941', '1943'],
        correct: 1,
        exp: 'A Segunda Guerra Mundial começou em 1 de setembro de 1939, com a invasão da Polónia pela Alemanha Nazi, o que levou a Grã-Bretanha e a França a declarar guerra à Alemanha.',
      },
      {
        q: 'Quem foi o primeiro ser humano a pisar na Lua?',
        opts: ['Buzz Aldrin', 'Yuri Gagarin', 'Neil Armstrong', 'John Glenn'],
        correct: 2,
        exp: 'Neil Armstrong foi o primeiro ser humano a pisar na Lua em 20 de julho de 1969, durante a missão Apollo 11. As suas primeiras palavras foram: "Um pequeno passo para o homem, um grande salto para a humanidade."',
      },
      {
        q: 'Qual civilização construiu as Pirâmides de Gizé?',
        opts: ['Grega Antiga', 'Mesopotâmica', 'Persa', 'Egípcia Antiga'],
        correct: 3,
        exp: 'As Pirâmides de Gizé foram construídas pelos antigos egípcios. A Grande Pirâmide, dedicada ao faraó Quéops, data de cerca de 2560 a.C. e foi a mais alta estrutura humana por mais de 3.800 anos.',
      },
      {
        q: 'Em que ano caiu o Muro de Berlim?',
        opts: ['1985', '1987', '1989', '1991'],
        correct: 2,
        exp: 'O Muro de Berlim caiu em 9 de novembro de 1989, marcando o fim da divisão da Alemanha e simbolizando o colapso do bloco soviético na Europa de Leste.',
      },
      {
        q: 'Quem foi Mahatma Gandhi?',
        opts: ['Primeiro Presidente da Índia', 'Líder do movimento de independência da Índia', 'General do exército britânico', 'Cientista e matemático indiano'],
        correct: 1,
        exp: 'Mahatma Gandhi foi o principal líder do movimento de independência da Índia do domínio britânico, famoso pela sua filosofia de resistência não-violenta (satyagraha).',
      },
      {
        q: 'Onde foi assinada a Declaração de Independência americana?',
        opts: ['Washington D.C.', 'Boston', 'Nova Iorque', 'Filadélfia'],
        correct: 3,
        exp: 'A Declaração de Independência dos Estados Unidos foi assinada em Filadélfia, Pensilvânia, em 4 de julho de 1776, na Independence Hall.',
      },
    ],
  },
  {
    id: 4,
    name: 'Matemática & Lógica',
    desc: 'Números, padrões e raciocínio lógico para mentes analíticas',
    icon: '📐',
    color: 'rgba(255,79,109,.08)',
    iconBg: 'rgba(255,79,109,.1)',
    difficulty: 'Difícil',
    category: 'Matemática',
    timePerQ: 40,
    pointsPerCorrect: 150,
    questions: [
      {
        q: 'Qual é o valor de π (Pi) com 2 casas decimais?',
        opts: ['3.12', '3.14', '3.16', '3.18'],
        correct: 1,
        exp: 'Pi (π) é uma constante matemática irracional e transcendente com valor aproximado de 3.14159265... A sua precisão é necessária em cálculos envolvendo círculos e esferas.',
      },
      {
        q: 'Se 2x + 5 = 13, qual é o valor de x?',
        opts: ['3', '4', '5', '6'],
        correct: 1,
        exp: '2x + 5 = 13 → 2x = 13 - 5 → 2x = 8 → x = 4. Verificação: 2(4) + 5 = 8 + 5 = 13 ✓',
      },
      {
        q: 'Qual é o resultado de 15% de 200?',
        opts: ['25', '30', '35', '40'],
        correct: 1,
        exp: '15% de 200 = (15 ÷ 100) × 200 = 0,15 × 200 = 30',
      },
      {
        q: 'Na sequência de Fibonacci, qual número vem depois de 8?',
        opts: ['11', '12', '13', '14'],
        correct: 2,
        exp: 'A sequência de Fibonacci: 0, 1, 1, 2, 3, 5, 8, 13... Cada número é a soma dos dois anteriores. Assim: 5 + 8 = 13.',
      },
      {
        q: 'Quantos lados tem um dodecágono?',
        opts: ['10', '11', '12', '14'],
        correct: 2,
        exp: 'Um dodecágono tem 12 lados. O prefixo "dodeca" vem do grego e significa doze. A soma dos seus ângulos internos é 1800°.',
      },
      {
        q: 'Qual é a raiz quadrada de 144?',
        opts: ['10', '11', '12', '13'],
        correct: 2,
        exp: '√144 = 12, pois 12 × 12 = 144. 144 é um número quadrado perfeito.',
      },
    ],
  },
  {
    id: 5,
    name: 'Geografia Global',
    desc: 'Capitais, países, montanhas e rios do nosso planeta fascinante',
    icon: '🗺️',
    color: 'rgba(79,179,255,.08)',
    iconBg: 'rgba(79,179,255,.1)',
    difficulty: 'Intermédio',
    category: 'Geografia',
    timePerQ: 30,
    pointsPerCorrect: 100,
    questions: [
      {
        q: 'Qual é a capital do Brasil?',
        opts: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador'],
        correct: 2,
        exp: 'Brasília é a capital do Brasil desde 1960, quando substituiu o Rio de Janeiro. Foi planejada pelo urbanista Lúcio Costa e o arquiteto Oscar Niemeyer.',
      },
      {
        q: 'Qual é o rio mais longo do mundo?',
        opts: ['Amazonas', 'Nilo', 'Mississípi', 'Yang-Tsé'],
        correct: 1,
        exp: 'O Nilo, com aproximadamente 6.650 km, é geralmente considerado o rio mais longo do mundo, embora alguns estudos recentes coloquem o Amazonas em primeiro lugar.',
      },
      {
        q: 'Em que continente fica o Sahara?',
        opts: ['Ásia', 'América do Sul', 'África', 'Austrália'],
        correct: 2,
        exp: 'O deserto do Sahara, o maior deserto quente do mundo com cerca de 9,2 milhões km², fica no norte de África, cobrindo parte de 11 países.',
      },
      {
        q: 'Qual é o país com maior área do mundo?',
        opts: ['Canadá', 'China', 'Estados Unidos', 'Rússia'],
        correct: 3,
        exp: 'A Rússia é o maior país do mundo com cerca de 17,1 milhões de km², o que representa aproximadamente 11% da superfície terrestre.',
      },
      {
        q: 'Quantos países existem em África?',
        opts: ['44', '54', '64', '74'],
        correct: 1,
        exp: 'África tem 54 países reconhecidos pela ONU, sendo o continente com mais países do mundo. A Nigéria é o país africano mais populoso.',
      },
    ],
  },
];

/**
 * Encontra quiz por ID
 * @param {number} id
 * @returns {Object|undefined}
 */
function getQuizById(id) {
  return QUIZZES.find(q => q.id === id);
}

/**
 * Filtra quizzes por dificuldade
 * @param {string} diff
 * @returns {Array}
 */
function filterQuizzesByDiff(diff) {
  if (diff === 'all') return QUIZZES;
  return QUIZZES.filter(q => q.difficulty === diff);
}

/**
 * Pesquisa quizzes por nome ou categoria
 * @param {string} query
 * @returns {Array}
 */
function searchQuizzesData(query) {
  const q = query.toLowerCase().trim();
  if (!q) return QUIZZES;
  return QUIZZES.filter(qz =>
    qz.name.toLowerCase().includes(q) ||
    qz.category.toLowerCase().includes(q) ||
    qz.desc.toLowerCase().includes(q)
  );
}
