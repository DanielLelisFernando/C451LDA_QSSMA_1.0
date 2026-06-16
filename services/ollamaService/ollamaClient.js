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
                'Content-Length': Buffer.byteLength(payload)
            }
        };

        const req = http.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    if (res.statusCode === 200) {
                        const response = JSON.parse(data);
                        resolve(response.response);
                    } else if (res.statusCode === 404) {
                        reject(new Error(`Modelo '${MODEL}' não encontrado no Ollama. Execute 'ollama run ${MODEL}' no terminal.`));
                    } else {
                        reject(new Error(`Erro Ollama (Status ${res.statusCode}): ${data}`));
                    }
                } catch (e) {
                    reject(new Error(`Erro ao processar resposta do Ollama: ${e.message}`));
                }
            });
        });

        // Configuração de Timeout (30 segundos)
        req.setTimeout(30000, () => {
            req.destroy();
            reject(new Error('Tempo limite de resposta do Ollama excedido (Timeout).'));
        });

        req.on('error', (error) => {
            if (error.code === 'ECONNREFUSED') {
                reject(new Error('Ollama está desligado ou inacessível. Verifique se o serviço está rodando em http://localhost:11434'));
            } else {
                reject(new Error(`Falha na conexão com Ollama: ${error.message}`));
            }
        });

        req.write(payload);
        req.end();
    });
}

/**
 * Verifica o status do Ollama e a disponibilidade do modelo.
 */
async function checkStatus() {
    return new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 11434,
            path: '/api/tags',
            method: 'GET',
            timeout: 5000
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                if (res.statusCode === 200) {
                    try {
                        const json = JSON.parse(data);
                        const modelExists = json.models && json.models.some(m => m.name.includes(MODEL));
                        resolve({
                            online: true,
                            modelOnline: modelExists,
                            error: modelExists ? null : `Modelo ${MODEL} não encontrado.`
                        });
                    } catch (e) {
                        resolve({ online: true, modelOnline: false, error: 'Erro ao processar resposta das tags.' });
                    }
                } else {
                    resolve({ online: true, modelOnline: false, error: `Status ${res.statusCode}` });
                }
            });
        });

        req.on('error', (err) => {
            resolve({ online: false, modelOnline: false, error: err.message });
        });

        req.on('timeout', () => {
            req.destroy();
            resolve({ online: false, modelOnline: false, error: 'Timeout ao conectar ao Ollama' });
        });

        req.end();
    });
}

module.exports = { generateResponse, checkStatus, MODEL };
