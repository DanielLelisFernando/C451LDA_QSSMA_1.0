const express = require('express');
const cors = require('cors');
const path = require('path');
const { generateResponse } = require('../services/ollamaService/ollamaClient');
const { BASE_PROMPT, PROMPTS } = require('../prompts/qualityPrompts');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Endpoint para assistência da IA
app.post('/api/assist', async (req, res) => {
    const { field, content } = req.body;

    if (!field || !content) {
        return res.status(400).json({ error: 'Campo e conteúdo são obrigatórios.' });
    }

    const specificPrompt = PROMPTS[field.toUpperCase()];
    if (!specificPrompt) {
        return res.status(400).json({ error: 'Tipo de campo inválido para assistência de IA.' });
    }

    const fullPrompt = `${BASE_PROMPT}\n\nAção solicitada: ${specificPrompt}\n\nTexto original do usuário: "${content}"\n\nRetorne apenas o texto melhorado.`;

    try {
        const suggestion = await generateResponse(fullPrompt);
        res.json({ original: content, suggestion: suggestion.trim() });
    } catch (error) {
        console.error('Erro na assistência da IA:', error);
        res.status(500).json({ error: 'Falha ao processar assistência da IA. Verifique se o Ollama está ativo.' });
    }
});

// Endpoint para simular salvamento
app.post('/api/save', (req, res) => {
    const data = req.body;
    console.log('Dados recebidos para salvamento:', data);
    // Simulação de sucesso
    res.json({ success: true, data });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
