require('dotenv').config();
const axios = require('axios');
const fs = require('fs');

async function listModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('No API key found in .env');
        return;
    }

    console.log('Using API Key prefix:', apiKey.substring(0, 4));
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    try {
        console.log('Fetching models from REST API...');
        const response = await axios.get(url);
        const models = response.data.models;

        if (!models || models.length === 0) {
            console.log('No models found.');
            return;
        }

        const modelNames = models.map(m => m.name).join('\n');
        fs.writeFileSync('model_names.txt', modelNames);
        console.log('Model names written to model_names.txt');

    } catch (error) {
        console.error('Error fetching models:');
        if (error.response) {
            console.error(`Status: ${error.response.status} ${error.response.statusText}`);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error(error.message);
        }
    }
}

listModels();
