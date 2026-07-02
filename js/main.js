// Saldo inicial para qualquer conta nova que ainda não tenha operado
const SALDO_INICIAL_CONTA_NOVA = 0;

// Descobre qual conta está logada (definida pelo auth.js no momento do login)
function obterContaAtiva() {
    const contaSalva = localStorage.getItem('quantum_conta_ativa');
    return contaSalva ? contaSalva.trim().toLowerCase() : 'admin';
}

let contaAtual = obterContaAtiva();
let saldo = parseFloat(localStorage.getItem(`quantum_saldo_${contaAtual}`)) || 0;
let vfOriginal = parseFloat(localStorage.getItem('quantum_vf')) || 0;
let taxaGlobal = parseFloat(localStorage.getItem('quantum_taxa')) || 0;

document.addEventListener('DOMContentLoaded', () => {
    sincronizarDisplay();
    mudarContaAtiva();
    restaurarEstadoSidebar();
});

// Lê o saldo salvo de uma conta, ou o valor padrão informado se ela ainda não tiver saldo salvo
function obterSaldoSalvo(conta, saldoPadraoContaNova) {
    const valorSalvo = localStorage.getItem(`quantum_saldo_${conta}`);
    return valorSalvo !== null ? parseFloat(valorSalvo) : saldoPadraoContaNova;
}

function salvarSaldo(conta, valor) {
    localStorage.setItem(`quantum_saldo_${conta}`, valor);
}

function sincronizarDisplay() {
    const txtSaldo = document.getElementById('txtSaldo');
    if (txtSaldo) {
        txtSaldo.innerText = formatar(saldo);
    }
}

function persistirDados() {
    const conta = obterContaAtiva();
    localStorage.setItem(`quantum_saldo_${conta}`, saldo);
    localStorage.setItem('quantum_vf', vfOriginal);
    localStorage.setItem('quantum_taxa', taxaGlobal);
    sincronizarDisplay();
}

function formatar(valor) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

function alternarBotoes(modoAtivo) {
    const btnVF = document.getElementById('btnVF');
    const btnVP = document.getElementById('btnVP');
    if (!btnVF || !btnVP) return;

    const estiloAtivo = "flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-3 rounded-xl transition-all text-sm shadow-lg border-0";
    const estiloNeutro = "flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2.5 px-3 rounded-xl transition-all text-sm border border-slate-700";

    if (modoAtivo === 'VF') {
        btnVF.className = estiloAtivo;
        btnVP.className = estiloNeutro;
    } else {
        btnVP.className = estiloAtivo;
        btnVF.className = estiloNeutro;
    }
}

// Calcula o Valor Futuro do aporte informado e soma ao saldo acumulado da conta ativa
function calcVF() {
    alternarBotoes('VF');

    const valorInicial = parseFloat(document.getElementById('ini').value) || 0;
    const taxaPercentual = parseFloat(document.getElementById('taxa').value) || 0;
    const meses = parseInt(document.getElementById('meses').value) || 0;

    if (valorInicial < 0 || taxaPercentual < 0 || meses < 0) {
        alert("Insira valores estritamente positivos.");
        return;
    }

    taxaGlobal = taxaPercentual / 100;
    vfOriginal = valorInicial * Math.pow(1 + taxaGlobal, meses);

    const conta = obterContaAtiva();
    const saldoAnterior = obterSaldoSalvo(conta, 0);
    saldo = saldoAnterior + vfOriginal;
    salvarSaldo(conta, saldo);

    persistirDados();

    const box = document.getElementById('resCalc');
    if (box) box.className = "box-res glow-blue";

    document.getElementById('lblRes').innerText = "Valor Futuro Deste Aporte:";
    document.getElementById('valRes').innerText = formatar(vfOriginal);

    document.getElementById('provaFin').innerHTML =
        `VF = PV × (1 + i)ⁿ<br><br>` +
        `Este Investimento: ${valorInicial} × (1 + ${taxaGlobal})<sup>${meses}</sup> = ${formatar(vfOriginal)}<br>` +
        `<strong>Saldo Total Acumulado (Somado): ${formatar(saldo)}</strong>`;
}

// Calcula o Valor Presente necessário hoje para atingir a meta informada
function calcVP() {
    alternarBotoes('VP');

    const meta = parseFloat(document.getElementById('meta').value) || 0;
    const taxaPercentual = parseFloat(document.getElementById('taxa').value) || 0;
    const meses = parseInt(document.getElementById('meses').value) || 0;

    if (meta <= 0 || taxaPercentual < 0 || meses <= 0) {
        alert("Preencha Meta, Taxa e Tempo adequadamente.");
        return;
    }

    const taxa = taxaPercentual / 100;
    const valorPresente = meta / Math.pow(1 + taxa, meses);

    const box = document.getElementById('resCalc');
    if (box) box.className = "box-res glow-purple";

    document.getElementById('lblRes').innerText = "Valor Presente Mapeado (VP):";
    document.getElementById('valRes').innerText = formatar(valorPresente);

    document.getElementById('provaFin').innerHTML =
        `VP = FV / (1 + i)ⁿ<br><br>` +
        `VP = ${meta} / (1 + ${taxa})<sup>${meses}</sup><br>` +
        `<strong>VP Mapeado = ${formatar(valorPresente)}</strong>`;
}

// Estima o preço de um imóvel pelo bairro e quanto tempo falta para o saldo atual cobri-lo
function calcImovel() {
    const tamanhoM2 = parseFloat(document.getElementById('m2').value) || 0;
    const bairro = document.getElementById('bairro').value;

    if (tamanhoM2 <= 0 || !bairro.trim()) {
        alert("Dados incompletos.");
        return;
    }

    let precoPorM2 = 6500;
    const bairroLower = bairro.toLowerCase();
    if (bairroLower.includes('centro')) {
        precoPorM2 = 8500;
    } else if (bairroLower.includes('paulista') || bairroLower.includes('jardins') || bairroLower.includes('nobre')) {
        precoPorM2 = 12000;
    } else if (bairroLower.includes('leste') || bairroLower.includes('oeste')) {
        precoPorM2 = 5500;
    }

    const precoTotal = tamanhoM2 * precoPorM2;
    document.getElementById('resImovel').classList.remove('hidden');
    document.getElementById('valImovel').innerText = formatar(precoTotal);
    document.getElementById('infoBairro').innerHTML = `Preço Médio para <strong>${bairro}</strong>: ${formatar(precoPorM2)}/m².`;

    let textoTempo = "";
    let textoProva = "";

    if (saldo <= 0) {
        textoTempo = "Gere saldo simulando um Valor Futuro primeiro.";
        textoProva = "Aguardando saldo operacional no sistema.";
    } else if (saldo >= precoTotal) {
        textoTempo = "Disponibilidade imediata! O saldo atual cobre o ativo.";
        textoProva = "Saldo disponível maior ou igual ao preço avaliado.";
    } else if (taxaGlobal <= 0) {
        textoTempo = "Defina juros ativos para projeções temporais.";
        textoProva = "Impossível projetar cronologia sem taxa referencial.";
    } else {
        const mesesFaltantes = Math.log(precoTotal / saldo) / Math.log(1 + taxaGlobal);
        const anosFaltantes = mesesFaltantes / 12;
        textoTempo = `⏱ ${anosFaltantes.toFixed(1)} Anos sob taxas vigentes.`;
        textoProva = `n = log(${precoTotal.toFixed(0)} / ${saldo.toFixed(0)}) / log(1 + ${taxaGlobal.toFixed(4)})<br><strong>Resultado = ${anosFaltantes.toFixed(1)} Anos</strong>`;
    }

    document.getElementById('tempoAnos').innerHTML = textoTempo;
    document.getElementById('provaImovel').innerHTML = textoProva;
}

function toggleSidebar() {
    const sidebar = document.getElementById('mainSidebar');
    if (!sidebar) return;

    sidebar.classList.toggle('expanded');
    localStorage.setItem('sidebar_aberta', sidebar.classList.contains('expanded'));
}

// Reaplica o estado (aberta/fechada) que a barra lateral tinha antes de trocar de página
function restaurarEstadoSidebar() {
    const sidebar = document.getElementById('mainSidebar');
    if (!sidebar) return;

    const estavaAberta = localStorage.getItem('sidebar_aberta') === 'true';
    sidebar.classList.toggle('expanded', estavaAberta);
}

// Chamada ao carregar qualquer página: recarrega o saldo e o extrato da conta atualmente logada
function mudarContaAtiva() {
    const conta = obterContaAtiva();
    const contaJaTinhaSaldo = localStorage.getItem(`quantum_saldo_${conta}`) !== null;

    saldo = obterSaldoSalvo(conta, SALDO_INICIAL_CONTA_NOVA);
    if (!contaJaTinhaSaldo) {
        localStorage.setItem(`quantum_saldo_${conta}`, saldo);
    }

    sincronizarDisplay();
    renderizarHistoricoExtrato();
}

// Processa um saque: valida a trava de segurança e o saldo disponível, depois debita e registra o extrato
function sacar() {
    const conta = obterContaAtiva();
    let saldoAtual = parseFloat(localStorage.getItem(`quantum_saldo_${conta}`));
    if (isNaN(saldoAtual)) {
        saldoAtual = SALDO_INICIAL_CONTA_NOVA;
    }

    const valorSaque = parseFloat(document.getElementById('valSaque').value) || 0;
    const carenciaAtiva = document.getElementById('checkCarencia')?.checked || false;

    if (carenciaAtiva) {
        alert("ORDEM REJEITADA: A Trava de Segurança (Carência Ativa) está ligada.");
        return;
    }

    if (valorSaque <= 0 || valorSaque > saldoAtual) {
        alert("SALDO INSALUBRE / INCOMPATÍVEL: Saldo insuficiente nesta conta.");
        return;
    }

    saldoAtual -= valorSaque;
    saldo = saldoAtual;
    salvarSaldo(conta, saldoAtual);
    registrarExtrato(conta, valorSaque, saldoAtual);

    document.getElementById('valSaque').value = '';
    mudarContaAtiva();
}

// Adiciona um novo saque ao início do histórico de extratos da conta
function registrarExtrato(conta, valorResgatado, saldoRestante) {
    const novoRegistro = {
        id: Math.floor(100000 + Math.random() * 900000),
        data: new Date().toLocaleString('pt-BR'),
        valorResgatado,
        saldoRestante,
        usuario: conta.toUpperCase()
    };

    const historico = JSON.parse(localStorage.getItem(`quantum_historico_${conta}`)) || [];
    historico.unshift(novoRegistro);
    localStorage.setItem(`quantum_historico_${conta}`, JSON.stringify(historico));
}

function renderizarHistoricoExtrato() {
    const container = document.getElementById('historicoExtratos');
    if (!container) return;

    const conta = obterContaAtiva();
    const historico = JSON.parse(localStorage.getItem(`quantum_historico_${conta}`)) || [];

    if (historico.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-500 italic text-center py-4">Nenhum saque registrado na conta de ${conta.toUpperCase()}.</p>`;
        return;
    }

    container.innerHTML = historico.map(extrato => `
        <div class="receipt-box border border-slate-800 bg-slate-950/40 p-4 rounded-xl flex flex-col gap-3 mb-2">
            <p class="text-center font-bold text-amber-500 tracking-wider text-xs">📄 EXTRATO DE OPERAÇÃO - TITULAR: ${extrato.usuario}</p>
            <div class="flex justify-between text-xs text-slate-400">
                <span>Ordem ID:</span>
                <span class="font-mono text-slate-300">#${extrato.id}</span>
            </div>
            <div class="flex justify-between text-xs text-slate-400">
                <span>Data/Hora Terminal:</span>
                <span class="font-mono text-slate-300">${extrato.data}</span>
            </div>
            <div class="border-t border-slate-900 my-1"></div>
            <div class="flex justify-between text-xs text-slate-300 font-bold">
                <span>Débito Efetuado:</span>
                <span class="text-rose-400">-${extrato.valorResgatado.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
            <div class="border-t border-slate-800 my-1"></div>
            <div class="flex justify-between text-xs text-emerald-400 font-bold uppercase tracking-wide">
                <span>Saldo Remanescente:</span>
                <span>${extrato.saldoRestante.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
        </div>
    `).join('');
}

function limparHistoricoExtrato() {
    const conta = obterContaAtiva();
    if (confirm(`Deseja apagar permanentemente o histórico da conta ${conta.toUpperCase()}?`)) {
        localStorage.removeItem(`quantum_historico_${conta}`);
        renderizarHistoricoExtrato();
    }
}
