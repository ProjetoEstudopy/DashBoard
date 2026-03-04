let chartLinha, chartPizza, chartRadar;
const DASHBOARD_STORAGE_KEY = "dashboardValores";
const REPORT_STORAGE_KEY = "dashboardRelatorios";
const SALES_STORAGE_KEY = "dashboardVendas";

window.onload = () => {
    carregarValores();
    atualizarGraficos();
    inicializarNavegacao();
    inicializarRelatorios();
    inicializarVendas();
};

function carregarValores() {
    const dados = JSON.parse(localStorage.getItem(DASHBOARD_STORAGE_KEY));

    if (dados) {
        document.getElementById("valA").value = dados.A;
        document.getElementById("valB").value = dados.B;
        document.getElementById("valC").value = dados.C;
        document.getElementById("valD").value = dados.D;
    }
}

function salvarValores() {
    const valores = {
        A: Number(valA.value),
        B: Number(valB.value),
        C: Number(valC.value),
        D: Number(valD.value),
    };

    localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(valores));
    atualizarGraficos();
    alert("Valores salvos com sucesso!");
}

function limparValores() {
    document.getElementById("valA").value = "";
    document.getElementById("valB").value = "";
    document.getElementById("valC").value = "";
    document.getElementById("valD").value = "";

    localStorage.removeItem(DASHBOARD_STORAGE_KEY);
    atualizarGraficos();
    alert("Todos os valores foram apagados!");
}

function atualizarGraficos() {
    const A = Number(valA.value || 0);
    const B = Number(valB.value || 0);
    const C = Number(valC.value || 0);
    const D = Number(valD.value || 0);

    if (chartLinha) chartLinha.destroy();
    if (chartPizza) chartPizza.destroy();
    if (chartRadar) chartRadar.destroy();

    chartLinha = new Chart(graficoLinha, {
        type: "line",
        data: {
            labels: ["A", "B", "C", "D"],
            datasets: [{
                label: "Evolucao dos Valores",
                data: [A, B, C, D],
                borderWidth: 2,
                tension: 0.3
            }]
        }
    });

    chartPizza = new Chart(graficoPizza, {
        type: "pie",
        data: {
            labels: ["Faixa 1", "Faixa 2", "Faixa 3", "Faixa D"],
            datasets: [{
                data: [A, B, C, D]
            }]
        }
    });

    chartRadar = new Chart(graficoRadar, {
        type: "radar",
        data: {
            labels: ["A", "B", "C", "D"],
            datasets: [{
                label: "Comparacao",
                data: [A, B, C, D],
                borderWidth: 2
            }]
        }
    });
}

function inicializarNavegacao() {
    const itens = document.querySelectorAll(".sidebar li[data-target]");
    const secoes = document.querySelectorAll(".page-section");

    itens.forEach((item) => {
        item.addEventListener("click", () => {
            const alvo = item.dataset.target;

            itens.forEach((li) => li.classList.remove("active"));
            item.classList.add("active");

            secoes.forEach((secao) => secao.classList.remove("active"));
            document.getElementById(`section-${alvo}`).classList.add("active");
        });
    });
}

function inicializarRelatorios() {
    const form = document.getElementById("reportForm");
    if (!form) return;

    renderizarHistoricoRelatorios();

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const tipo = document.getElementById("reportType").value;
        const destino = document.getElementById("reportDestino").value.trim();
        const canal = document.getElementById("reportCanal").value;
        const resumo = document.getElementById("reportResumo").value.trim();

        if (!tipo || !destino || !canal || !resumo) {
            alert("Preencha os campos do direcionamento.");
            return;
        }

        const historico = obterHistoricoRelatorios();
        historico.unshift({
            data: new Date().toLocaleString("pt-BR"),
            tipo,
            destino,
            canal,
            status: "Nao enviado",
            resumo
        });

        localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(historico));
        form.reset();
        renderizarHistoricoRelatorios();
        alert("Registro salvo no relatorio.");
    });
}

function obterHistoricoRelatorios() {
    return JSON.parse(localStorage.getItem(REPORT_STORAGE_KEY)) || [];
}

function limparHistoricoRelatorios() {
    const confirmar = confirm("Deseja limpar todo o historico do relatorio?");
    if (!confirmar) return;

    localStorage.removeItem(REPORT_STORAGE_KEY);
    renderizarHistoricoRelatorios();
    alert("Historico limpo com sucesso.");
}

function editarRegistroRelatorio(index) {
    const historico = obterHistoricoRelatorios();
    const registro = historico[index];
    if (!registro) return;

    const tipo = prompt("Tipo de relatorio:", registro.tipo);
    if (tipo === null) return;

    const destino = prompt("Tarefas:", registro.destino);
    if (destino === null) return;

    const canal = prompt("Canal:", registro.canal);
    if (canal === null) return;

    const resumo = prompt("Resumo:", registro.resumo || "");
    if (resumo === null) return;

    const tipoFinal = tipo.trim();
    const destinoFinal = destino.trim();
    const canalFinal = canal.trim();
    const resumoFinal = resumo.trim();

    if (!tipoFinal || !destinoFinal || !canalFinal || !resumoFinal) {
        alert("Todos os campos precisam estar preenchidos para salvar a edicao.");
        return;
    }

    historico[index] = {
        ...registro,
        tipo: tipoFinal,
        destino: destinoFinal,
        canal: canalFinal,
        resumo: resumoFinal
    };

    localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(historico));
    renderizarHistoricoRelatorios();
    alert("Registro atualizado com sucesso.");
}

function renderizarHistoricoRelatorios() {
    const body = document.getElementById("reportHistoryBody");
    if (!body) return;

    const historico = obterHistoricoRelatorios();

    if (!historico.length) {
        body.innerHTML = `<tr><td colspan="7">Nenhum direcionamento registrado.</td></tr>`;
        return;
    }

    body.innerHTML = historico
        .map((item, index) => `
            <tr>
                <td>${item.data}</td>
                <td>${item.tipo}</td>
                <td>${item.destino}</td>
                <td>${item.canal}</td>
                <td>${item.status || "Nao enviado"}</td>
                <td>${item.resumo || "-"}</td>
                <td>
                    <button type="button" class="report-edit-btn" onclick="editarRegistroRelatorio(${index})">Editar</button>
                </td>
            </tr>
        `)
        .join("");
}

function inicializarVendas() {
    const form = document.getElementById("salesForm");
    if (!form) return;

    const dataInput = document.getElementById("salesDate");
    if (dataInput && !dataInput.value) {
        dataInput.value = new Date().toISOString().split("T")[0];
    }

    renderizarHistoricoVendas();

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const dataVenda = document.getElementById("salesDate").value;
        const produto = document.getElementById("salesProduct").value.trim();
        const quantidade = Number(document.getElementById("salesQuantity").value);
        const valorUnitario = Number(document.getElementById("salesUnitPrice").value);
        const cliente = document.getElementById("salesCustomer").value.trim();

        if (!dataVenda || !produto || !cliente || quantidade <= 0 || valorUnitario < 0) {
            alert("Preencha os campos de venda corretamente.");
            return;
        }

        const historico = obterHistoricoVendas();
        historico.unshift({
            registro: new Date().toLocaleString("pt-BR"),
            dataVenda,
            produto,
            quantidade,
            valorUnitario,
            total: quantidade * valorUnitario,
            cliente
        });

        localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(historico));
        form.reset();
        document.getElementById("salesDate").value = new Date().toISOString().split("T")[0];
        renderizarHistoricoVendas();
        alert("Venda registrada com sucesso.");
    });
}

function obterHistoricoVendas() {
    return JSON.parse(localStorage.getItem(SALES_STORAGE_KEY)) || [];
}

function limparHistoricoVendas() {
    const confirmar = confirm("Deseja limpar todo o historico de vendas?");
    if (!confirmar) return;

    localStorage.removeItem(SALES_STORAGE_KEY);
    renderizarHistoricoVendas();
    alert("Historico de vendas limpo com sucesso.");
}

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function renderizarHistoricoVendas() {
    const body = document.getElementById("salesHistoryBody");
    if (!body) return;

    const historico = obterHistoricoVendas();

    if (!historico.length) {
        body.innerHTML = `<tr><td colspan="7">Nenhuma venda registrada.</td></tr>`;
        return;
    }

    body.innerHTML = historico
        .map((item) => `
            <tr>
                <td>${item.registro}</td>
                <td>${item.dataVenda}</td>
                <td>${item.produto}</td>
                <td>${item.quantidade}</td>
                <td>${formatarMoeda(item.valorUnitario)}</td>
                <td>${formatarMoeda(item.total)}</td>
                <td>${item.cliente}</td>
            </tr>
        `)
        .join("");
}

document.getElementById("toggleTheme").onclick = () => {
    const btn = document.getElementById("toggleTheme");

    if (btn.style.backgroundColor === "white") {
        btn.style.backgroundColor = "black";
        btn.style.color = "white";
    } else {
        btn.style.backgroundColor = "white";
        btn.style.color = "black";
    }

    document.body.classList.toggle("dark");
};
