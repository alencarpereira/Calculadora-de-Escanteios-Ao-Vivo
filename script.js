// ========================= ATUALIZAR FAVORITISMO =========================
function atualizarFavoritismo() {
    const favCasa = parseInt(document.getElementById('favCasa').value) || 50;
    const favVisitante = 100 - favCasa;
    document.getElementById('favVisitante').value = favVisitante;
    document.getElementById('favValores').textContent = `Casa: ${favCasa}% — Visitante: ${favVisitante}%`;
    document.getElementById('favoritoTexto').textContent =
        favCasa > favVisitante ? "Favorito: Casa" : favCasa < favVisitante ? "Favorito: Visitante" : "Jogo equilibrado";
}

// ========================= FUNÇÕES DE CÁLCULO =========================
function calcularPressao(finalizacoes, chutesGol, ataques, ataquesPerigosos, posse) {
    return (finalizacoes * 0.2) +
        (chutesGol * 0.3) +
        (ataques * 0.15) +
        (ataquesPerigosos * 0.25) +
        (posse * 0.1);
}

function projetarEscanteios(totalEscanteios, pressaoCasa, pressaoVisitante, minuto, finalizacoesCasa, finalizacoesVisitante, ataquesPerigososCasa, ataquesPerigososVisitante, tempoTotal = 90) {
    let vantagemPressao = pressaoCasa - pressaoVisitante;
    let intensidade = Math.max(0, Math.min(1, Math.abs(vantagemPressao) / 50));

    // Ritmo do jogo
    let ritmoEscanteios = totalEscanteios / Math.max(minuto, 1);
    let ritmoFinalizacoes = (finalizacoesCasa + finalizacoesVisitante) / Math.max(minuto, 1);
    let ritmoAtaquesPerigosos = (ataquesPerigososCasa + ataquesPerigososVisitante) / Math.max(minuto, 1);

    let tempoRestante = Math.max(0, tempoTotal - minuto);

    let projetado = totalEscanteios +
        (ritmoEscanteios * 0.5 + ritmoFinalizacoes * 0.3 + ritmoAtaquesPerigosos * 0.2) *
        tempoRestante * (0.5 + intensidade / 2);

    return +projetado.toFixed(1);
}

function fatorial(n) {
    if (n <= 1) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
}

function poisson(k, lambda) {
    return (Math.pow(lambda, k) * Math.exp(-lambda)) / fatorial(k);
}

function calcularProbabilidadePoisson(projetado, threshold) {
    let probUnder = 0;
    for (let k = 0; k <= threshold; k++) probUnder += poisson(k, projetado);
    const probOver = Math.max(0, Math.min(100, (1 - probUnder) * 100));
    return { probOver, probUnder: 100 - probOver };
}

// ========================= FUNÇÃO PRINCIPAL =========================
function gerarAnalise() {
    const golsCasa = parseFloat(document.getElementById('golsCasa').value) || 0;
    const golsVisitante = parseFloat(document.getElementById('golsVisitante').value) || 0;
    const minuto = parseFloat(document.getElementById('minuto').value) || 0;
    const mercado = document.getElementById('mercado').value || "Over 9.5";
    const threshold = Math.floor(parseFloat(document.getElementById('threshold').value) || 10);

    const escCasa = parseFloat(document.getElementById('escCasa').value) || 0;
    const escVisitante = parseFloat(document.getElementById('escVisitante').value) || 0;
    const finalizacoesCasa = parseFloat(document.getElementById('finalizacoesCasa').value) || 0;
    const finalizacoesVisitante = parseFloat(document.getElementById('finalizacoesVisitante').value) || 0;
    const chutesGolCasa = parseFloat(document.getElementById('chutesGolCasa').value) || 0;
    const chutesGolVisitante = parseFloat(document.getElementById('chutesGolVisitante').value) || 0;

    const ataquesCasa = parseFloat(document.getElementById('ataquesCasa').value) || 0;
    const ataquesVisitante = parseFloat(document.getElementById('ataquesVisitante').value) || 0;
    const ataquesPerigososCasa = parseFloat(document.getElementById('ataquesPerigososCasa').value) || 0;
    const ataquesPerigososVisitante = parseFloat(document.getElementById('ataquesPerigososVisitante').value) || 0;
    const posseCasa = parseFloat(document.getElementById('posseCasa').value) || 0;
    const posseVisitante = parseFloat(document.getElementById('posseVisitante').value) || 0;

    const favCasa = parseInt(document.getElementById('favCasa').value) || 50;
    const favVisitante = parseInt(document.getElementById('favVisitante').value) || 50;

    const totalEscanteios = escCasa + escVisitante;

    // Cálculo de pressão
    const pressaoCasa = calcularPressao(finalizacoesCasa, chutesGolCasa, ataquesCasa, ataquesPerigososCasa, posseCasa);
    const pressaoVisitante = calcularPressao(finalizacoesVisitante, chutesGolVisitante, ataquesVisitante, ataquesPerigososVisitante, posseVisitante);

    // Ajuste de vantagem por favoritismo
    let vantagemPressao = pressaoCasa - pressaoVisitante;
    if (favCasa > favVisitante && golsCasa < golsVisitante) vantagemPressao += 3;
    if (favVisitante > favCasa && golsVisitante < golsCasa) vantagemPressao -= 3;

    // Projeção de escanteios usando novo cálculo
    let projetado = projetarEscanteios(totalEscanteios, pressaoCasa, pressaoVisitante, minuto, finalizacoesCasa, finalizacoesVisitante, ataquesPerigososCasa, ataquesPerigososVisitante);

    // Probabilidade via Poisson
    const { probOver, probUnder } = calcularProbabilidadePoisson(projetado, threshold);

    // Tendência
    let tendencia = "Jogo equilibrado";
    if (probOver > 80) tendencia = "Tendência forte para Over (mais escanteios)";
    else if (probOver > 65) tendencia = "Leve tendência para Over";
    else if (probOver < 40) tendencia = "Tendência para Under (menos escanteios)";

    // Exibir resultado
    document.getElementById("saida").innerHTML = `
        <p>📊 Mercado: <strong>${mercado}</strong></p>
        <p>⏱️ Minuto: ${minuto}'</p>
        <p>🏟️ Escanteios totais: ${totalEscanteios}</p>
        <p>🎯 Finalizações totais: ${finalizacoesCasa + finalizacoesVisitante}</p>
        <p>🥅 Chutes no gol totais: ${chutesGolCasa + chutesGolVisitante}</p>
        <p>⚽ Placar: ${golsCasa} x ${golsVisitante}</p>
        <p>📈 Total projetado (λ): <strong>${projetado}</strong></p>
        <p>💡 Probabilidade real de Over: <strong>${probOver.toFixed(1)}%</strong></p>
        <p>💡 Probabilidade de Under: <strong>${probUnder.toFixed(1)}%</strong></p>
        <p>📋 Tendência: ${tendencia}</p>
    `;
}

// ========================= PREENCHER EXEMPLO =========================
function preencherExemplo() {
    document.getElementById('golsCasa').value = 1;
    document.getElementById('golsVisitante').value = 1;
    document.getElementById('minuto').value = 72;
    document.getElementById('favCasa').value = 35;
    document.getElementById('favVisitante').value = 65;
    atualizarFavoritismo();

    document.getElementById('escCasa').value = 2;
    document.getElementById('escVisitante').value = 1;
    document.getElementById('finalizacoesCasa').value = 5;
    document.getElementById('finalizacoesVisitante').value = 13;
    document.getElementById('chutesGolCasa').value = 1;
    document.getElementById('chutesGolVisitante').value = 5;
    document.getElementById('ataquesCasa').value = 56;
    document.getElementById('ataquesVisitante').value = 99;
    document.getElementById('ataquesPerigososCasa').value = 16;
    document.getElementById('ataquesPerigososVisitante').value = 76;
    document.getElementById('posseCasa').value = 32;
    document.getElementById('posseVisitante').value = 68;
    document.getElementById('mercado').value = "Over 3.5";
    document.getElementById('threshold').value = 4;
}

// ========================= LIMPAR =========================
function limparCampos() {
    document.querySelectorAll("input").forEach(el => el.value = "");
    document.getElementById("saida").innerHTML = "";
}

// ========================= EVENTOS =========================
document.getElementById("btnGerar").addEventListener("click", gerarAnalise);
document.getElementById("btnExemplo").addEventListener("click", preencherExemplo);
document.getElementById("btnLimpar").addEventListener("click", limparCampos);
document.getElementById('favCasa').addEventListener('input', atualizarFavoritismo);

