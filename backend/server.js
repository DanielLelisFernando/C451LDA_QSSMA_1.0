const express = require('express');
const cors = require('cors');
const path = require('path');
const { generateResponse, checkStatus, MODEL } = require('../services/ollamaService/ollamaClient');
const { BASE_PROMPT, PROMPTS } = require('../prompts/qualityPrompts');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Endpoint de Health Check
app.get('/api/health', async (req, res) => {
    const status = await checkStatus();
    
    const response = {
        server: "online",
        ollama: status.online ? "online" : "offline",
        model: MODEL,
        timestamp: new Date().toISOString()
    };

    if (!status.online || !status.modelOnline) {
        response.error = status.error;
    }

    res.json(response);
});

// Endpoint para assistência da IA
app.post('/api/assist', async (req, res) => {
    let { field, content } = req.body;

    // Verificações de Segurança e Validação
    if (!field || !content || content.trim().length === 0) {
        return res.status(400).json({ error: 'Conteúdo não pode estar vazio.' });
    }

    content = content.trim();

    if (content.length < 5) {
        return res.status(400).json({ error: 'O conteúdo é muito curto para análise (mínimo 5 caracteres).' });
    }

    if (content.length > 2000) {
        return res.status(400).json({ error: 'O conteúdo excede o limite de 2000 caracteres permitido.' });
    }

    const specificPrompt = PROMPTS[field.toUpperCase()];
    if (!specificPrompt) {
        return res.status(400).json({ error: 'Tipo de campo inválido para assistência de IA.' });
    }

    // Sanitização básica: remover tags HTML simples e escapar aspas
    const sanitizedContent = content
        .replace(/<[^>]*>?/gm, '')
        .replace(/"/g, '\\"');

    const fullPrompt = `${BASE_PROMPT}\n\nAção solicitada: ${specificPrompt}\n\nTexto original do usuário: "${sanitizedContent}"\n\nRetorne apenas o texto melhorado.`;

    try {
        const suggestion = await generateResponse(fullPrompt);
        res.json({ original: content, suggestion: suggestion.trim() });
    } catch (error) {
        console.error('Erro na assistência da IA:', error);
        res.status(500).json({ error: error.message || 'Falha ao processar assistência da IA.' });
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
