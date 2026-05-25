async function recuperarSenha(event) {
    event.preventDefault();

    const cpf = document.getElementById("cpf").value;

    try {
        // Dispara uma requisição segura para o servidor Python (Flask)
        const response = await fetch('/api/recuperar_senha', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ cpf: cpf })
        });

        const data = await response.json();

        if (response.ok) {
            // Sucesso: Backend encontrou o usuário
            alert(
                "Credencial localizada com sucesso.\n\n" +
                "As instruções de redefinição de acesso foram enviadas para o e-mail: " + data.email + "\n\n" +
                "(Código de validação temporário para testes: " + data.codigo + ")"
            );
            
            // Aqui você pode redirecionar para a tela de digitar o código, se existir
            // window.location.href = "/validar_codigo"; 
        } else {
            // Erro: Backend não achou o CPF
            alert("Credencial não localizada no cadastro da unidade. Verifique o CPF digitado.");
        }

    } catch (error) {
        console.error("Erro de conexão:", error);
        alert("Não foi possível conectar ao servidor da unidade. Tente novamente em instantes.");
    }
}