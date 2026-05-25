// Funções do Menu Lateral
function abrirMenu() {
    document.getElementById("sidebar").classList.add("active");
}

function fecharMenu() {
    document.getElementById("sidebar").classList.remove("active");
}

function toggleSubmenu() {
    document.getElementById("submenu-ti").classList.toggle("active");
}

// Função de Logout Segura
function logout() {
    // Redireciona para a rota do Flask que realmente destrói a sessão no servidor
    window.location.href = "/logout"; 
}

// Lógica de Ocultar Mensagem de Alerta Suavemente
setTimeout(function() {
    var msg = document.getElementById('mensagem-alerta');
    if (msg) {
        msg.style.opacity = '0'; // Faz sumir suavemente
        
        setTimeout(function() {
            msg.remove(); // Remove do HTML depois da animação
        }, 500);
    }
}, 3000);

// Lógica de Exibição das Diretrizes (Camuflagem da Base Legal)
function verificarAutorizacao() {
    var selectAutorizacao = document.getElementById("autorizacao_registro_select");
    var blocoDiretriz = document.getElementById("campo_diretriz_atendimento");
    var selectDiretriz = document.getElementById("diretriz_atendimento_select");

    // Se o paciente não autorizou o registro padrão, abre as opções de diretrizes clínicas (base legal)
    if (selectAutorizacao && selectAutorizacao.value === "Não") {
        blocoDiretriz.style.display = "block"; // Mostra o campo
        selectDiretriz.setAttribute("required", "required"); // Exige uma justificativa clínica
    } else if (selectAutorizacao) {
        blocoDiretriz.style.display = "none";  // Esconde o campo
        selectDiretriz.removeAttribute("required"); // Tira a obrigatoriedade
    }
}