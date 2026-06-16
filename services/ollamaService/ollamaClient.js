const http = require('http');

const OLLAMA_URL = 'http://localhost:11434/api/generate';
const MODEL = 'qwen2.5:7b';

/**
 * Envia um prompt para o modelo Ollama local.
 * @param {string} prompt Texto enviado pelo usuário enriquecido com o contexto.
 * @returns {Promise<string>} Resposta da IA.
 */
async function generateResponse(prompt) {
    return new Promise((resolve, reject) => {
        const payload = JSON.stringify({
            model: MODEL,
            prompt: prompt,
            stream: false
        });

        const options = {
            hostname: 'localhost',
            port: 11434,
            path: '/api/generate',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': payload.length
            }
        };

        const req = http.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        const response = JSON.parse(data);
                        resolve(response.response);
                    } else {
                        reject(new Error(`Erro Ollama: ${res.statusCode} - ${data}`));
                    }
                } catch (e) {
                    reject(new Error(`Erro ao processar resposta do Ollama: ${e.message}`));
                }
            });
        });

        req.on('error', (error) => {
            reject(new Error(`Falha na conexão com Ollama: ${error.message}. Certifique-se de que o Ollama está rodando em http://localhost:11434`));
        });

        req.write(payload);
        req.end();
    });
}

module.exports = { generateResponse };
