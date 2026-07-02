// Redireciona para o login se não houver sessão ativa, ou para o dashboard
// se um usuário já logado tentar acessar as telas de login/cadastro
function verificarAutenticacao() {
    const token = localStorage.getItem('quantum_token');
    const path = window.location.pathname;
    const telaLogin = path.endsWith('index.html') || path === '/' || path === '';
    const telaCadastro = path.endsWith('cadastro.html');

    if (!token && !telaLogin && !telaCadastro) {
        window.location.href = 'index.html';
    } else if (token && (telaLogin || telaCadastro)) {
        window.location.href = 'dashboard.html';
    }
}

// Valida o login contra a conta admin fixa ou contra as contas criadas em cadastro.html
function handleLogin(event) {
    event.preventDefault();

    const usuario = document.getElementById('user').value.trim().toLowerCase();
    const senha = document.getElementById('pass').value;

    const usuariosCadastrados = JSON.parse(localStorage.getItem('quantum_users')) || {};
    const credenciaisValidas = (usuario === 'admin' && senha === '1234')
        || usuariosCadastrados[usuario] === senha;

    if (!credenciaisValidas) {
        alert('Acesso negado: Credenciais inválidas.');
        return;
    }

    localStorage.setItem('quantum_token', 'session_active_2026');
    localStorage.setItem('quantum_conta_ativa', usuario);
    window.location.href = 'dashboard.html';
}

// Registra uma nova conta de usuário, impedindo nomes duplicados ou reservados
function handleCadastro(event) {
    event.preventDefault();

    const usuario = document.getElementById('cadUser').value.trim().toLowerCase();
    const senha = document.getElementById('cadPass').value;

    if (usuario === 'admin') {
        alert('O usuário "admin" já é reservado pelo sistema.');
        return;
    }

    const usuariosCadastrados = JSON.parse(localStorage.getItem('quantum_users')) || {};
    if (usuariosCadastrados[usuario]) {
        alert('Este nome de usuário já está em uso.');
        return;
    }

    usuariosCadastrados[usuario] = senha;
    localStorage.setItem('quantum_users', JSON.stringify(usuariosCadastrados));

    alert('Conta criada com sucesso! Redirecionando para a tela de autenticação...');
    window.location.href = 'index.html';
}

// Encerra a sessão, limpando o token e o usuário ativo para não travar o próximo login
function fazerLogout() {
    localStorage.removeItem('quantum_token');
    localStorage.removeItem('quantum_conta_ativa');
    window.location.href = 'index.html';
}

verificarAutenticacao();