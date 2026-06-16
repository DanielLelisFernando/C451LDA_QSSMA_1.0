const ncForm = document.getElementById('ncForm');
const modalIA = document.getElementById('modalIA');
const loading = document.getElementById('loading');
const textOriginal = document.getElementById('textOriginal');
const textSuggestion = document.getElementById('textSuggestion');
const btnSubstituir = document.getElementById('btnSubstituir');
const btnCopiar = document.getElementById('btnCopiar');
const btnIgnorar = document.getElementById('btnIgnorar');
const btnLimpar = document.getElementById('btnLimpar');
const btnGerarSugestoes = document.getElementById('btnGerarSugestoes');

let currentField = null;

/**
 * Chama a API de assistência da IA para o campo especificado.
 */
async function assistIA(fieldId) {
    const fieldElement = document.getElementById(fieldId);
    if (!fieldElement) return;

    const content = fieldElement.value.trim();

    // Segurança: Prevenção de chamadas vazias ou apenas espaços
    if (!content || content.length < 5) {
        alert('Por favor, descreva o conteúdo com pelo menos 5 caracteres antes de solicitar a assistência da IA.');
        return;
    }

    currentField = fieldId;
    showLoading(true);

    try {
        const response = await fetch('/api/assist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ field: fieldId, content })
        });

        const data = await response.json();

        if (response.ok) {
            openModal(data.original, data.suggestion);
        } else {
            alert('Erro: ' + (data.error || 'Falha ao consultar IA.'));
        }
    } catch (error) {
        console.error('Erro ao chamar IA:', error);
        alert('Erro de conexão com o servidor. Verifique se o backend está rodando.');
    } finally {
        showLoading(false);
    }
}

/**
 * Abre o modal com a sugestão da IA.
 */
function openModal(original, suggestion) {
    textOriginal.textContent = original;
    textSuggestion.value = suggestion;
    modalIA.style.display = 'flex';
}

/**
 * Fecha o modal.
 */
function closeModal() {
    modalIA.style.display = 'none';
    textOriginal.textContent = '';
    textSuggestion.value = '';
    currentField = null;
}

/**
 * Mostra ou esconde o overlay de carregamento.
 */
function showLoading(show) {
    loading.style.display = show ? 'flex' : 'none';
}

// Ações do Modal
btnSubstituir.addEventListener('click', () => {
    if (currentField) {
        document.getElementById(currentField).value = textSuggestion.value;
        closeModal();
    }
});

btnCopiar.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(textSuggestion.value);
        alert('Sugestão copiada para a área de transferência!');
    } catch (err) {
        // Fallback para o método antigo se necessário
        textSuggestion.select();
        document.execCommand('copy');
        alert('Sugestão copiada!');
    }
});

btnIgnorar.addEventListener('click', closeModal);

// Fechar modal ao clicar fora do conteúdo
window.addEventListener('click', (event) => {
    if (event.target === modalIA) {
        closeModal();
    }
});

// Ações do Formulário
btnLimpar.addEventListener('click', () => {
    if (confirm('Deseja realmente limpar todos os campos?')) {
        ncForm.reset();
    }
});

btnGerarSugestoes.addEventListener('click', () => {
    alert('Esta função analisará todos os campos preenchidos sequencialmente. (Funcionalidade em desenvolvimento)');
    // Poderia implementar uma lógica para percorrer todos os campos e sugerir melhorias.
});

ncForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(ncForm);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch('/api/save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.success) {
            alert('Dados salvos com sucesso (Simulação)!\n\nDados: ' + JSON.stringify(result.data, null, 2));
        }
    } catch (error) {
        alert('Erro ao salvar os dados.');
    }
});
