# QuizPro v2.0 — Sistema de Avaliação de Conhecimentos

> Sistema profissional de quiz com autenticação, painel de administração, motor de pontuação com bónus de velocidade, histórico, ranking global e suporte offline.

---

## 📁 Estrutura do Projeto

```
quizpro/
├── index.html              ← Entrada da aplicação (todos os ecrãs)
├── sw.js                   ← Service Worker (suporte offline)
├── README.md               ← Esta documentação
│
├── css/
│   ├── base.css            ← Variáveis CSS, reset, tipografia
│   ├── components.css      ← Botões, inputs, modais, cards, badges, tabelas
│   ├── screens.css         ← Layout específico de cada ecrã
│   └── animations.css      ← Keyframes e classes de animação
│
└── js/
    ├── db.js               ← Base de dados em memória (CRUD completo)
    ├── quizzes.js          ← Banco de dados de quizzes e perguntas
    ├── state.js            ← Estado global da aplicação
    ├── utils.js            ← Funções utilitárias (toast, modal, stars, confetti)
    ├── auth.js             ← Autenticação: login, registo, logout, perfil
    ├── home.js             ← Dashboard, grelha de quizzes, histórico, leaderboard
    ├── quiz-engine.js      ← Motor do quiz: timer, respostas, scoring, teclado
    ├── result.js           ← Ecrã de resultado: gauge SVG, badge, revisão
    ├── admin.js            ← Painel admin: utilizadores, quizzes, estatísticas
    └── app.js              ← Bootstrap da aplicação
```

---

## 🚀 Como Usar

1. **Abrir localmente:**  Abrir `index.html` num browser moderno (Chrome, Firefox, Edge, Safari).

2. **Servidor local** (recomendado para Service Worker):
   ```bash
   # Python
   python -m http.server 8080

   # Node.js (npx)
   npx serve .

   # Depois aceder a: http://localhost:8080
   ```

---

## 👤 Contas de Demo

| Email               | Password    | Papel         |
|---------------------|-------------|---------------|
| `admin@quiz.com`    | `admin123`  | Administrador |
| `maria@quiz.com`    | `maria123`  | Estudante     |
| `carlos@quiz.com`   | `carlos123` | Estudante     |
| `ana@quiz.com`      | `ana12345`  | Estudante     |

> ⚠️ A base de dados é **em memória**: os dados reiniciam ao recarregar a página.

---

## ✨ Funcionalidades

### Autenticação
- Login com email e password com validação completa
- Registo de nova conta com validação de email e confirmação de password
- Toggle de visibilidade da password
- Mensagens de erro claras e contextuais
- Perfil editável (nome, email, password) sem sair da sessão

### Quiz
- **5 quizzes** com 5-7 perguntas cada:
  - 🤖 Tecnologia & IA (Intermédio)
  - 🔬 Ciências Naturais (Fácil)
  - 🌍 História Mundial (Difícil)
  - 📐 Matemática & Lógica (Difícil)
  - 🗺️ Geografia Global (Intermédio)
- Timer por pergunta com indicador urgente (vermelho pulsante)
- Sistema de **pontos com bónus de velocidade** (respostas rápidas valem mais)
- Teclas de atalho: `A/B/C/D` ou `1/2/3/4` para responder
- Explicação detalhada após cada resposta
- Tratamento de timeout (resposta correta revelada)

### Resultado Final
- **Gauge circular SVG animado** com percentagem
- **Badge de classificação**: S / A+ / A / B / C
- Detalhes: certas, erradas, tempo total, pontuação
- **Revisão completa** de todas as perguntas com resposta dada vs. correta
- Confetti para pontuações ≥ 80% (100 peças para pontuação perfeita)

### Dashboard (Home)
- Estatísticas pessoais: quizzes feitos, média, melhor score, tempo médio
- Filtro por dificuldade (chips interativos)
- Pesquisa de quizzes em tempo real
- Histórico das últimas 10 tentativas com pontos
- Indicação de melhor pontuação anterior em cada quiz card
- Ranking global em modal

### Painel de Administração (apenas admin)
**Aba Utilizadores:**
- Tabela completa com avatar, nome, email, papel, quizzes feitos, média, data
- Criar novo utilizador (nome, email, password, papel)
- Editar utilizador existente (incluindo password)
- Remover utilizador (com confirmação e limpeza de histórico)

**Aba Quizzes:**
- Visualização detalhada de todos os quizzes
- Número de tentativas e média de score por quiz

**Aba Estatísticas:**
- Cartões globais: estudantes, tentativas, média global, pontuações perfeitas
- Barras de progresso por quiz (com animação)
- **Gráfico SVG de distribuição de pontuações** por intervalo

### Offline
- Service Worker registado para cache de todos os assets
- Funciona sem internet após primeira visita

---

## 🎨 Design

- **Tema**: Dark space (fundo #0a0a0f)
- **Fontes**: Syne (headings, números) + DM Sans (corpo)
- **Cor principal**: `#7c5cfc` (roxo) com acento `#f5c842` (dourado)
- **Background**: Estrelas SVG animadas com twinkle aleatório
- **Animações**: `fade-up` escalonado, gauge animado, confetti, shake de erro
- **Acessibilidade**: roles ARIA, aria-label, aria-live, foco visível, prefers-reduced-motion

---

## 🏗️ Arquitetura

### Base de Dados (js/db.js)
- Módulo IIFE com closures (sem global leaks)
- CRUD completo para utilizadores e tentativas
- Validação de email duplicado no create e update
- Cálculo de estatísticas centralizado

### Motor de Quiz (js/quiz-engine.js)
- Sistema de timer com `setInterval` com limpeza correta
- Pontuação dinâmica: `basePoints + speedBonus`
- Atalhos de teclado sem interferir com outros ecrãs

### Resultado (js/result.js)
- Gauge SVG com animação nativa `<animate>`
- Sistema de ranks (S, A+, A, B, C) extensível

### Admin (js/admin.js)
- Gráfico de barras em SVG puro
- Barras de distribuição animadas com `requestAnimationFrame`

---

## 🔧 Extensão

### Adicionar Quiz
No ficheiro `js/quizzes.js`, adicionar à array `QUIZZES`:
```javascript
{
  id: 6,
  name: 'Nome do Quiz',
  desc: 'Descrição breve',
  icon: '🎯',
  color: 'rgba(X,Y,Z,.08)',
  iconBg: 'rgba(X,Y,Z,.1)',
  difficulty: 'Fácil',   // 'Fácil' | 'Intermédio' | 'Difícil'
  category: 'Categoria',
  timePerQ: 30,          // segundos por pergunta
  pointsPerCorrect: 100, // pontos base por resposta certa
  questions: [
    {
      q: 'Texto da pergunta?',
      opts: ['A', 'B', 'C', 'D'],
      correct: 0,          // índice da resposta correta (0-3)
      exp: 'Explicação...',
    },
    // ...
  ],
}
```

### Adicionar Utilizador (via código)
```javascript
DB.createUser({
  name:  'Nome Completo',
  email: 'email@dominio.com',
  pass:  'password123',
  role:  'student', // ou 'admin'
});
```

---

## 📋 Requisitos do Browser

| Browser         | Versão mínima |
|-----------------|---------------|
| Chrome / Edge   | 80+           |
| Firefox         | 78+           |
| Safari          | 14+           |
| Mobile Chrome   | 80+           |
| Mobile Safari   | 14+           |

Funcionalidades usadas: CSS Custom Properties, CSS Grid/Flexbox, SVG Animations, ES6+, Service Workers, ARIA.

---

*QuizPro v2.0 — Desenvolvido com HTML5, CSS3 e JavaScript puro (sem frameworks)*
