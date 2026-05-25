async function login(event) {
    event.preventDefault();

    const usuario = document.getElementById("usuario").value;
    const senha = document.getElementById("senha").value;

    try {
        // Envia os dados para a rota de login no seu Flask
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            // Enviamos como form-urlencoded para o Flask capturar com request.form
            body: `usuario=${encodeURIComponent(usuario)}&senha=${encodeURIComponent(senha)}`
        });

        if (response.redirected) {
            // Se o login for bem sucedido, o Flask nos redirecionará para o dashboard
            window.location.href = response.url;
        } else {
            // Se o login falhar
            alert("Acesso negado: Verifique suas credenciais de usuário.");
        }
    } catch (error) {
        console.error("Erro na comunicação:", error);
        alert("Erro no servidor de autenticação. Tente novamente mais tarde.");
    }
}