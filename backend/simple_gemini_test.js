require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

function log(message) {
    fs.appendFileSync('debug_log.txt', message + '\n');
    console.log(message);
}

async function test() {
    try {
        fs.writeFileSync('debug_log.txt', 'Starting test...\n');
        const apiKey = process.env.GEMINI_API_KEY;
        log('API Key present: ' + (!!apiKey));
        if (apiKey) log('API Key prefix: ' + apiKey.substring(0, 4));

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'models/gemini-2.0-flash' });

        log('Sending request to models/gemini-2.0-flash...');
        const result = await model.generateContent('Hello');
        const response = await result.response;
        const text = response.text();
        log('Response: ' + text);
    } catch (error) {
        log('Error caught!');
        log('Error string: ' + error.toString());
        log('Error message: ' + error.message);
        if (error.response) {
            log('Error status: ' + error.response.status);
            log('Error statusText: ' + error.response.statusText);
        }
    }
}

test();
