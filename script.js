let produtos = JSON.parse(localStorage.getItem('produtos')) || [];
let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
let vendas = JSON.parse(localStorage.getItem('vendas')) || [];
let ordensServico = JSON.parse(localStorage.getItem('ordensServico')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

function reloadData() {
    produtos = JSON.parse(localStorage.getItem('produtos')) || [];
    carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    vendas = JSON.parse(localStorage.getItem('vendas')) || [];
    ordensServico = JSON.parse(localStorage.getItem('ordensServico')) || [];
}

document.addEventListener('DOMContentLoaded', function() {
    reloadData();
    if (currentUser) {
        showDashboard();
    } else {
        showLogin();
    }
    
    setupEventListeners();
    loadDashboardData();
});

function setupEventListeners() {
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    document.getElementById('formProduto').addEventListener('submit', handleCadastroProduto);
    
    document.getElementById('formOrdemServico').addEventListener('submit', handleOrdemServico);
}

function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username && password) {
        currentUser = {
            username: username,
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        document.getElementById('userWelcome').textContent = `Bem-vindo, ${username}!`;
        showDashboard();
    } else {
        alert('Por favor, preencha todos os campos.');
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLogin();
}

function showLogin() {
    document.getElementById('loginScreen').classList.add('active');
    document.getElementById('dashboardScreen').classList.remove('active');
}

function showDashboard() {
    document.getElementById('loginScreen').classList.remove('active');
    document.getElementById('dashboardScreen').classList.add('active');
    loadDashboardData();
}

function showScreen(screenId) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    document.getElementById(screenId).classList.add('active');
    
    event.target.classList.add('active');
    
    switch(screenId) {
        case 'produtosLista':
            loadProdutos();
            break;
        case 'carrinho':
            loadCarrinho();
            break;
        case 'estoque':
            loadEstoque();
            break;
        case 'ordemServico':
            loadOrdensServico();
            break;
        case 'dashboardContent':
            loadDashboardData();
            break;
    }
}

function loadDashboardData() {
    document.getElementById('totalProdutos').textContent = produtos.length;
    
    const hoje = new Date().toLocaleDateString('pt-BR');
    const vendasHoje = vendas.filter(venda => {
        return venda.data === hoje;
    });
    
    document.getElementById('vendasHoje').textContent = vendasHoje.length;
    document.getElementById('ordensServico').textContent = ordensServico.length;
    
    const faturamento = vendasHoje.reduce((total, venda) => total + (venda.valor || 0), 0);
    document.getElementById('faturamento').textContent = `R$ ${faturamento.toFixed(2).replace('.', ',')}`;
}

function handleCadastroProduto(e) {
    e.preventDefault();
    
    const produto = {
        id: Date.now(),
        descricao: document.getElementById('descricao').value,
        imagem: document.getElementById('imagem').value,
        precoVenda: parseFloat(document.getElementById('precoVenda').value),
        precoCusto: parseFloat(document.getElementById('precoCusto').value),
        fabricante: document.getElementById('fabricante').value,
        categoria: document.getElementById('categoria').value
    };
    
    produtos.push(produto);
    localStorage.setItem('produtos', JSON.stringify(produtos));
    
    reloadData();
    alert('Produto cadastrado com sucesso!');
    document.getElementById('formProduto').reset();
    loadDashboardData();
}

function loadProdutos() {
    const container = document.getElementById('produtosGrid');
    container.innerHTML = '';
    
    produtos.forEach(produto => {
        const produtoCard = document.createElement('div');
        produtoCard.className = 'produto-card';
        produtoCard.innerHTML = `
            <img src="${produto.imagem}" alt="${produto.descricao}" onerror="this.src='https://via.placeholder.com/300x200?text=Imagem+Indisponível'">
            <div class="produto-info">
                <h3>${produto.descricao}</h3>
                <div class="produto-preco">R$ ${produto.precoVenda.toFixed(2).replace('.', ',')}</div>
                <div class="produto-detalhes">
                    <p><strong>Fabricante:</strong> ${produto.fabricante}</p>
                    <p><strong>Categoria:</strong> ${produto.categoria}</p>
                </div>
                <button onclick="adicionarAoCarrinho(${produto.id})" class="btn-primary">
                    Adicionar ao Carrinho
                </button>
            </div>
        `;
        container.appendChild(produtoCard);
    });
}

function adicionarAoCarrinho(produtoId) {
    const produto = produtos.find(p => p.id === produtoId);
    const itemExistente = carrinho.find(item => item.id === produtoId);
    
    if (itemExistente) {
        itemExistente.quantidade++;
    } else {
        carrinho.push({
            ...produto,
            quantidade: 1
        });
    }
    
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    alert('Produto adicionado ao carrinho!');
}

function loadCarrinho() {
    const container = document.getElementById('itensCarrinho');
    container.innerHTML = '';
    
    if (carrinho.length === 0) {
        container.innerHTML = '<p>Carrinho vazio</p>';
        document.getElementById('totalCarrinho').textContent = 'R$ 0,00';
        return;
    }
    
    let total = 0;
    
    carrinho.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'carrinho-item';
        itemElement.innerHTML = `
            <img src="${item.imagem}" alt="${item.descricao}" onerror="this.src='https://via.placeholder.com/80x80?text=Sem+Imagem'">
            <div class="item-info">
                <h4>${item.descricao}</h4>
                <div class="item-preco">R$ ${item.precoVenda.toFixed(2).replace('.', ',')}</div>
                <div class="item-quantidade">
                    <button class="quantidade-btn" onclick="alterarQuantidade(${item.id}, -1)">-</button>
                    <span>${item.quantidade}</span>
                    <button class="quantidade-btn" onclick="alterarQuantidade(${item.id}, 1)">+</button>
                    <button class="btn-danger" onclick="removerDoCarrinho(${item.id})">Remover</button>
                </div>
            </div>
        `;
        container.appendChild(itemElement);
        
        total += item.precoVenda * item.quantidade;
    });
    
    document.getElementById('totalCarrinho').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

function alterarQuantidade(produtoId, delta) {
    const item = carrinho.find(item => item.id === produtoId);
    if (item) {
        item.quantidade += delta;
        if (item.quantidade <= 0) {
            removerDoCarrinho(produtoId);
        } else {
            localStorage.setItem('carrinho', JSON.stringify(carrinho));
            loadCarrinho();
        }
    }
}

function removerDoCarrinho(produtoId) {
    carrinho = carrinho.filter(item => item.id !== produtoId);
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    loadCarrinho();
}

function finalizarVenda() {
    if (carrinho.length === 0) {
        alert('Carrinho vazio!');
        return;
    }
    
    const formaPagamento = document.getElementById('formaPagamento').value;
    const total = carrinho.reduce((sum, item) => sum + (item.precoVenda * item.quantidade), 0);
    
    const venda = {
        id: Date.now(),
        data: new Date().toISOString(),
        itens: [...carrinho],
        total: total,
        formaPagamento: formaPagamento,
        vendedor: currentUser.username
    };
    
    carrinho.forEach(item => {
        vendas.push({
            id: Date.now() + Math.random(),
            data: new Date().toLocaleDateString('pt-BR'),
            item: item.descricao,
            descricao: item.descricao,
            vendedor: currentUser.username,
            formaPagamento: formaPagamento,
            valor: item.precoVenda * item.quantidade
        });
    });
    
    localStorage.setItem('vendas', JSON.stringify(vendas));
    
    // Limpar carrinho
    carrinho = [];
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    
    // Recarregar todos os dados
    reloadData();
    
    alert(`Venda finalizada! Total: R$ ${total.toFixed(2).replace('.', ',')}`);
    loadCarrinho();
    loadDashboardData();
}

function loadEstoque() {
    const tbody = document.getElementById('estoqueTableBody');
    tbody.innerHTML = '';
    
    vendas.forEach(venda => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${venda.data}</td>
            <td>${venda.item}</td>
            <td>${venda.descricao}</td>
            <td>${venda.vendedor}</td>
            <td>${venda.formaPagamento}</td>
            <td>R$ ${venda.valor.toFixed(2).replace('.', ',')}</td>
        `;
        tbody.appendChild(row);
    });
}

function handleOrdemServico(e) {
    e.preventDefault();
    
    const ordemServico = {
        id: Math.floor(Math.random() * 900) + 100,
        cliente: {
            nome: document.getElementById('clienteNome').value,
            telefone: document.getElementById('clienteTelefone').value
        },
        servico: {
            tipo: document.getElementById('servicoTipo').value,
            descricao: document.getElementById('servicoDescricao').value,
            valor: parseFloat(document.getElementById('servicoValor').value)
        },
        status: document.getElementById('servicoStatus').value,
        data: new Date().toLocaleDateString('pt-BR'),
        funcionario: currentUser.username
    };
    
    ordensServico.push(ordemServico);
    localStorage.setItem('ordensServico', JSON.stringify(ordensServico));
    
    reloadData();
    alert('Ordem de serviço criada com sucesso!');
    document.getElementById('formOrdemServico').reset();
    loadOrdensServico();
    loadDashboardData();
}

function loadOrdensServico() {
    const container = document.getElementById('ordensServicoLista');
    container.innerHTML = '';
    
    ordensServico.forEach(os => {
        const osElement = document.createElement('div');
        osElement.className = 'os-item';
        osElement.innerHTML = `
            <div class="os-header">
                <h4>OS #${os.id}</h4>
                <span class="os-status status-${os.status}">${os.status.toUpperCase()}</span>
            </div>
            <div class="os-details">
                <p><strong>Cliente:</strong> ${os.cliente.nome} - ${os.cliente.telefone}</p>
                <p><strong>Serviço:</strong> ${os.servico.tipo} - ${os.servico.descricao}</p>
                <p><strong>Valor:</strong> R$ ${os.servico.valor.toFixed(2).replace('.', ',')}</p>
                <p><strong>Data:</strong> ${os.data}</p>
                <p><strong>Funcionário:</strong> ${os.funcionario}</p>
                <div style="margin-top: 15px;">
                    ${os.status === 'concluido' ? 
                        `<button onclick="cobrarServico(${os.id})" class="btn-success">Cobrar Serviço</button>` :
                        `<button onclick="atualizarStatus(${os.id})" class="btn-primary">Atualizar Status</button>`
                    }
                </div>
            </div>
        `;
        container.appendChild(osElement);
    });
}

function atualizarStatus(osId) {
    const os = ordensServico.find(os => os.id === osId);
    if (os) {
        const novoStatus = prompt('Novo status (pendente/andamento/concluido):', os.status);
        if (novoStatus && ['pendente', 'andamento', 'concluido'].includes(novoStatus)) {
            os.status = novoStatus;
            localStorage.setItem('ordensServico', JSON.stringify(ordensServico));
            reloadData();
            loadOrdensServico();
        }
    }
}

function cobrarServico(osId) {
    const os = ordensServico.find(os => os.id === osId);
    if (os && os.status === 'concluido') {
        // Adicionar serviço ao carrinho
        const servicoItem = {
            id: Date.now(),
            descricao: `Serviço: ${os.servico.tipo} - ${os.servico.descricao}`,
            imagem: 'https://via.placeholder.com/200x200?text=Serviço',
            precoVenda: os.servico.valor,
            fabricante: 'Serviço',
            categoria: 'servicos',
            quantidade: 1
        };
        
        carrinho.push(servicoItem);
        localStorage.setItem('carrinho', JSON.stringify(carrinho));
        
        alert('Serviço adicionado ao carrinho!');
        showScreen('carrinho');
    }
}

// Funções utilitárias
function formatCurrency(value) {
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('pt-BR');
}