const campoCpf = document.getElementById("cpf");

// Máscara de CPF automática
if (campoCpf) {
    campoCpf.addEventListener("input", function () {
        let cpf = campoCpf.value.replace(/\D/g, "").substring(0, 11);
        
        if (cpf.length > 9) {
            cpf = cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{1,2}).*/, "$1.$2.$3-$4");
        } else if (cpf.length > 6) {
            cpf = cpf.replace(/^(\d{3})(\d{3})(\d{1,3}).*/, "$1.$2.$3");
        } else if (cpf.length > 3) {
            cpf = cpf.replace(/^(\d{3})(\d{1,3}).*/, "$1.$2");
        }
        
        campoCpf.value = cpf;
    });
}

// Busca de cidades por estado (API do IBGE)
const campoEstado = document.getElementById("estado");
const campoCidade = document.getElementById("cidade");

if (campoEstado && campoCidade) {
    campoEstado.addEventListener("change", function () {
        const uf = campoEstado.value;

        if (!uf) {
            campoCidade.innerHTML = '<option value="">Selecione o estado primeiro</option>';
            return;
        }

        campoCidade.innerHTML = '<option value="">Carregando unidades locais...</option>';

        fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`)
            .then(res => res.json())
            .then(data => {
                campoCidade.innerHTML = '<option value="">Selecione a cidade</option>';
                data.forEach(cidade => {
                    const option = document.createElement("option");
                    option.value = cidade.nome;
                    option.textContent = cidade.nome;
                    campoCidade.appendChild(option);
                });
            })
            .catch(error => {
                console.error("Erro ao carregar cidades:", error);
                campoCidade.innerHTML = '<option value="">Erro ao carregar, tente novamente</option>';
            });
    });
}