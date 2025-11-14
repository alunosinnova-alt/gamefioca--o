// === VARIÁVEIS DO MENU ===
const menu = document.getElementById("menu");
const instructions = document.getElementById("instructions");
const startBtn = document.getElementById("startBtn");
const howToBtn = document.getElementById("howToBtn");
const backBtn = document.getElementById("backBtn");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// === IMAGENS DO JOGO ===
const imgPlayer = document.getElementById("imgPlayer");
const imgBackground = document.getElementById("imgBackground");
const imgPaper = document.getElementById("imgPaper");

// === CONFIGURAÇÕES DO PLAYER ===
const player = {
  x: 50,
  y: 300,
  width: 80,  // tamanho aumentado
  height: 80, // tamanho aumentado
  dy: 0,
  jumpPower: -10,
  gravity: 0.5,
  grounded: false,
  image: imgPlayer
};

// === ESTADO DO JOGO ===
let faseAtual = 1;
let platforms = [];
let papers = [];
let questions = [];
let keys = {};
let isQuestionOpen = false;
let pontuacao = 0;
let aguardandoTrocaDeFase = false;
let jogoRodando = false;

// === ELEMENTOS DE PERGUNTAS ===
const questionBox = document.getElementById("questionBox");
const questionText = document.getElementById("questionText");
const optionsDiv = document.getElementById("options");

// === BANCO DE PERGUNTAS ===
const perguntasFase1 = [
  { question: "Qual é a melhor maneira de começar a economizar dinheiro?",
    options: ["A) Gastar tudo e guardar o que sobrar","B) Guardar uma parte antes de gastar","C) Pedir emprestado para economizar"], correct: 1 },
  { question: "O que significa 'juros compostos'?",
    options: ["A) Juros só sobre o valor inicial","B) Juros sobre juros acumulados","C) Juros que não se acumulam"], correct: 1 },
  { question: "Qual dessas é uma despesa fixa?",
    options: ["A) Conta de luz","B) Aluguel","C) Lazer de fim de semana"], correct: 1 }
];

const perguntasFase2 = [
  { question: "O que é um fundo de investimento?",
    options: ["A) Uma poupança pessoal","B) Um grupo de investidores que aplicam juntos","C) Um empréstimo para pagar dívidas"], correct: 1 },
  { question: "O que significa 'diversificar investimentos'?",
    options: ["A) Colocar todo o dinheiro em um único investimento","B) Investir em diferentes tipos de ativos","C) Guardar o dinheiro em casa"], correct: 1 },
  { question: "O que é inflação?",
    options: ["A) Aumento geral dos preços com o tempo","B) Diminuição dos salários","C) Crescimento econômico"], correct: 0 }
];

const perguntasFase3 = [
  { question: "Qual é a principal vantagem de investir a longo prazo?",
    options: ["A) Evitar pagar impostos","B) Reduzir riscos e aproveitar juros compostos","C) Ganhar dinheiro rapidamente"], correct: 1 },
  { question: "O que é uma reserva de emergência?",
    options: ["A) Dinheiro para gastar em viagens","B) Dinheiro guardado para imprevistos","C) Investimento em ações"], correct: 1 },
  { question: "Qual desses investimentos tem maior risco?",
    options: ["A) Tesouro Direto","B) Caderneta de Poupança","C) Ações na Bolsa de Valores"], correct: 2 }
];

const perguntasFase4 = [
  { question: "O que significa ter um 'perfil conservador' de investidor?",
    options: ["A) Aceita grandes riscos por grandes ganhos","B) Prefere segurança, mesmo com menor rentabilidade","C) Investe apenas em criptomoedas"], correct: 1 },
  { question: "O que é o 'custo de oportunidade'?",
    options: ["A) O valor que você perde ao escolher uma opção em vez de outra","B) O custo de um empréstimo bancário","C) A taxa cobrada por investir"], correct: 0 },
  { question: "O que é o score de crédito?",
    options: ["A) Uma pontuação que mede sua confiança financeira","B) O valor total de suas dívidas","C) O lucro que você teve em investimentos"], correct: 0 }
];

// === DEFINIÇÃO DAS FASES ===
const fases = {
  1: {
    plataformas: [
      { x: 0, y: 350, width: 800, height: 50 },
      { x: 200, y: 280, width: 120, height: 20 },
      { x: 400, y: 230, width: 120, height: 20 },
      { x: 600, y: 180, width: 120, height: 20 }
    ],
    papers: [
      { x: 230, y: 250, width: 20, height: 20, collected: false },
      { x: 430, y: 200, width: 20, height: 20, collected: false },
      { x: 630, y: 150, width: 20, height: 20, collected: false }
    ],
    perguntas: perguntasFase1
  },
  2: {
    plataformas: [
      { x: 0, y: 350, width: 800, height: 50 },
      { x: 150, y: 300, width: 100, height: 20 },
      { x: 300, y: 250, width: 100, height: 20 },
      { x: 450, y: 200, width: 100, height: 20 },
      { x: 600, y: 150, width: 100, height: 20 }
    ],
    papers: [
      { x: 170, y: 270, width: 20, height: 20, collected: false },
      { x: 470, y: 170, width: 20, height: 20, collected: false },
      { x: 630, y: 120, width: 20, height: 20, collected: false }
    ],
    perguntas: perguntasFase2
  },
  3: {
    plataformas: [
      { x: 0, y: 350, width: 800, height: 50 },
      { x: 150, y: 300, width: 80, height: 20 },
      { x: 280, y: 260, width: 80, height: 20 },
      { x: 410, y: 220, width: 80, height: 20 },
      { x: 540, y: 180, width: 80, height: 20 },
      { x: 670, y: 140, width: 80, height: 20 }
    ],
    papers: [
      { x: 180, y: 270, width: 20, height: 20, collected: false },
      { x: 430, y: 190, width: 20, height: 20, collected: false },
      { x: 690, y: 110, width: 20, height: 20, collected: false }
    ],
    perguntas: perguntasFase3
  },
  4: {
    plataformas: [
      { x: 0, y: 350, width: 800, height: 50 },
      { x: 120, y: 310, width: 80, height: 20 },
      { x: 260, y: 260, width: 80, height: 20 },
      { x: 400, y: 210, width: 80, height: 20 },
      { x: 540, y: 160, width: 80, height: 20 },
      { x: 680, y: 110, width: 80, height: 20 }
    ],
    papers: [
      { x: 280, y: 230, width: 20, height: 20, collected: false },
      { x: 560, y: 130, width: 20, height: 20, collected: false },
      { x: 700, y: 80, width: 20, height: 20, collected: false }
    ],
    perguntas: perguntasFase4
  }
};

// === EVENTOS DE TECLADO ===
document.addEventListener("keydown", e => keys[e.code] = true);
document.addEventListener("keyup", e => keys[e.code] = false);

// === MENU ===
startBtn.onclick = () => startGame();
howToBtn.onclick = () => {
  menu.style.display = "none";
  instructions.style.display = "block";
};
backBtn.onclick = () => {
  instructions.style.display = "none";
  menu.style.display = "block";
};

// === INICIAR JOGO ===
function startGame() {
  menu.style.display = "none";
  instructions.style.display = "none";
  canvas.style.visibility = "visible";
  jogoRodando = true;
  faseAtual = 1;
  pontuacao = 0;
  iniciarFase(1);
  gameLoop();
}

function iniciarFase(num) {
  const f = fases[num];
  platforms = JSON.parse(JSON.stringify(f.plataformas));
  papers = JSON.parse(JSON.stringify(f.papers));
  questions = f.perguntas;
  player.x = 50;
  player.y = 300;
  aguardandoTrocaDeFase = false;
}

// === LOOP PRINCIPAL ===
function gameLoop() {
  if (!jogoRodando) return;
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

function update() {
  if (isQuestionOpen) return;

  if (keys["ArrowLeft"]) player.x -= 4;
  if (keys["ArrowRight"]) player.x += 4;
  if (keys["Space"] && player.grounded) {
    player.dy = player.jumpPower;
    player.grounded = false;
  }

  player.dy += player.gravity;
  player.y += player.dy;
  player.grounded = false;

  // Colisão
  platforms.forEach(p => {
    if (
      player.x < p.x + p.width &&
      player.x + player.width > p.x &&
      player.y + player.height > p.y &&
      player.y + player.height < p.y + p.height + 10 &&
      player.dy >= 0
    ) {
      player.y = p.y - player.height;
      player.dy = 0;
      player.grounded = true;
    }
  });

  // Coleta de papel
  papers.forEach((paper, i) => {
    if (
      !paper.collected &&
      player.x < paper.x + paper.width &&
      player.x + player.width > paper.x &&
      player.y < paper.y + paper.height &&
      player.y + player.height > paper.y
    ) {
      paper.collected = true;
      openQuestion(i);
    }
  });
}

// === DESENHO ===
function draw() {
  if (imgBackground.complete) {
    ctx.drawImage(imgBackground, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = "#B3E5FC";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.fillStyle = "#795548";
  platforms.forEach(p => ctx.fillRect(p.x, p.y, p.width, p.height));

  papers.forEach(p => {
    if (!p.collected) {
      if (imgPaper.complete) ctx.drawImage(imgPaper, p.x, p.y, p.width, p.height);
      else {
        ctx.fillStyle = "yellow";
        ctx.fillRect(p.x, p.y, p.width, p.height);
      }
    }
  });

  if (player.image.complete)
    ctx.drawImage(player.image, player.x, player.y, player.width, player.height);
  else {
    ctx.fillStyle = "#FF5722";
    ctx.fillRect(player.x, player.y, player.width, player.height);
  }

  ctx.fillStyle = "#000";
  ctx.font = "20px Arial";
  ctx.fillText(`Pontuação: ${pontuacao}`, 10, 30);
  ctx.fillText(`Fase: ${faseAtual}`, 10, 55);
}

// === PERGUNTAS ===
function openQuestion(index) {
  const q = questions[index];
  questionText.textContent = q.question;
  optionsDiv.innerHTML = "";

  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.textContent = opt;
    btn.onclick = () => checkAnswer(index, i);
    optionsDiv.appendChild(btn);
  });

  isQuestionOpen = true;
  questionBox.style.display = "block";
}

function checkAnswer(qIndex, optionIndex) {
  const q = questions[qIndex];
  if (optionIndex === q.correct) {
    alert("✅ Correto! Boa!");
    pontuacao += 10;
  } else {
    alert("❌ Errado! Tente novamente na próxima.");
  }

  closeQuestion();

  if (papers.every(p => p.collected) && !aguardandoTrocaDeFase) {
    aguardandoTrocaDeFase = true;
    setTimeout(() => {
      if (faseAtual < 4) {
        alert(`🎉 Fase ${faseAtual} completa! Indo para a fase ${faseAtual + 1}...`);
        faseAtual++;
        iniciarFase(faseAtual);
      } else {
        alert(`🏁 Parabéns! Você completou todas as fases!\nPontuação final: ${pontuacao} pontos!`);
        jogoRodando = false;
        canvas.style.visibility = "hidden";
        menu.style.display = "block";
      }
    }, 500);
  }
}

function closeQuestion() {
  questionBox.style.display = "none";
  isQuestionOpen = false;
}
