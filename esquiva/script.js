const game = document.getElementById('game');
const player = document.getElementById('player');
const scoreDisplay = document.getElementById('score');
const pauseMessage = document.getElementById('pauseMessage');
const lojinha = document.getElementById('lojinha');
const statusReserva = document.getElementById('statusReserva');
const painelReserva = document.getElementById('painelReserva');

let playerX = 270;
let score = 0;
let gameOver = false;
let paused = false;
let protegido = false;
let bonusAtivado = false;
let reservaEmergencia = false;

function atualizarJogador() {
  player.style.left = playerX + 'px';
}

function atualizarPontuacao() {
  scoreDisplay.innerText = 'Pontos: ' + score;
}

function verificarReservaEmergencia() {
  if (score <= 0 && reservaEmergencia) {
    score += 3;
    reservaEmergencia = false;
    alert("🏦 Sua Reserva de Emergência foi ativada! +3 pontos.");
    atualizarPontuacao();
  }
}

document.addEventListener('keydown', (e) => {
  if (gameOver || paused) return;

  if (e.key === 'ArrowLeft') {
    playerX = Math.max(0, playerX - 20);
  } else if (e.key === 'ArrowRight') {
    playerX = Math.min(600 - 60, playerX + 20);
  }

  atualizarJogador();
});

// Sair da loja com espaço
document.addEventListener('keydown', (e) => {
  if (paused && e.code === 'Space') {
    paused = false;
    pauseMessage.style.display = 'none';
    lojinha.style.display = 'none';
    painelReserva.style.display = 'none';
  }
});

function criarInvestimento() {
  if (gameOver) return;

  const investimento = document.createElement('div');
  investimento.classList.add('investimento');

  const sorteio = Math.random();
  let tipo = sorteio < 0.6 ? (sorteio < 0.45 ? 'bom' : 'ruim') : 'variavel';
  investimento.classList.add(tipo);

  const posX = Math.floor(Math.random() * (600 - 30));
  investimento.style.left = posX + 'px';
  investimento.style.top = '0px';
  game.appendChild(investimento);

  let posY = 0;
  const intervalo = setInterval(() => {
    if (gameOver || investimento.removido) {
      clearInterval(intervalo);
      return;
    }

    if (paused) return;

    posY += 4;
    investimento.style.top = posY + 'px';

    // Colisão
    if (
      posY + 30 >= 380 &&
      posX + 30 >= playerX &&
      posX <= playerX + 60
    ) {
      if (tipo === 'bom') {
        let pontos = 1;
        if (bonusAtivado) {
          pontos += 2;
          bonusAtivado = false;
          alert("🎁 Bônus ativado! +2 pontos extras!");
        }
        score += pontos;
      } else {
        const ehRuim = tipo === 'ruim' || (tipo === 'variavel' && Math.random() >= 0.5);
        if (ehRuim) {
          if (protegido) {
            protegido = false;
            alert("🛡️ Proteção ativada! Você não perdeu ponto.");
          } else {
            score -= 1;
            verificarReservaEmergencia();

            pauseMessage.style.display = 'block';
            lojinha.style.display = 'flex';
            painelReserva.style.display = 'block';
            statusReserva.innerText = reservaEmergencia
              ? "✅ Reserva pronta para uso!"
              : "❌ Nenhuma reserva ativa.";
            paused = true;
          }
        } else {
          let pontos = 1;
          if (bonusAtivado) {
            pontos += 2;
            bonusAtivado = false;
            alert("🎁 Bônus ativado! +2 pontos extras!");
          }
          score += pontos;
        }
      }

      atualizarPontuacao();
      investimento.removido = true;
      investimento.remove();
      clearInterval(intervalo);
    }

    if (posY > 400) {
      investimento.removido = true;
      investimento.remove();
      clearInterval(intervalo);
    }
  }, 30);
}

// Criação dos investimentos
setInterval(() => {
  if (!gameOver && !paused) {
    criarInvestimento();
  }
}, 1000);

// Loja
function configurarLojinha() {
  const itens = document.querySelectorAll('#lojinha .item');

  itens.forEach(item => {
    item.addEventListener('click', () => {
      const preco = parseInt(item.dataset.preco);
      const acao = item.dataset.acao;

      if (score >= preco) {
        score -= preco;

        if (acao === 'bonus') {
          bonusAtivado = true;
          alert("🎁 Bônus ativado! Você ganhará +2 pontos na próxima boa jogada!");
        } else if (acao === 'protecao') {
          protegido = true;
          alert("🛡️ Proteção ativada!");
        } else if (acao === 'reserva') {
          reservaEmergencia = true;
          alert("🏦 Reserva de Emergência ativada!");
        }

        atualizarPontuacao();
      } else {
        alert("❌ Você não tem pontos suficientes.");
      }
    });
  });
}

atualizarJogador();
atualizarPontuacao();
configurarLojinha();
