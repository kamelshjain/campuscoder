import * as XLSX from 'xlsx';
import { parseQuestionBankExcel } from '../services/excelParser';

function createMockExcel(): Buffer {
    const data = [
        {
            title: 'Test Question',
            question: 'Write a function that adds two numbers.',
            difficulty_level: 'easy',
            language: 'javascript',
            visible_input_1: '1, 2',
            visible_output_1: '3',
            visible_input_2: '10, 20',
            visible_output_2: '30',
            hidden_input_1: '0, 0',
            hidden_output_1: '0',
            hidden_input_2: '-1, -1',
            hidden_output_2: '-2'
        }
    ];

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Questions');

    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
}

async function verifyParser() {
    console.log('Creating mock Excel file...');
    const buffer = createMockExcel();

    console.log('Parsing Excel file...');
    try {
        const result = parseQuestionBankExcel(buffer);

        console.log('Parse Result:', JSON.stringify(result, null, 2));

        const question = result.questions[0];

        // Verification checks
        const visibleTests = question.test_cases.filter(tc => !tc.is_hidden);
        const hiddenTests = question.test_cases.filter(tc => tc.is_hidden);

        console.log('\nVerification Summary:');
        console.log(`Total Questions: ${result.questions.length}`);
        console.log(`Visible Test Cases: ${visibleTests.length} (Expected: 2)`);
        console.log(`Hidden Test Cases: ${hiddenTests.length} (Expected: 2)`);

        if (visibleTests.length === 2 && hiddenTests.length === 2) {
            console.log('SUCCESS: Parser correctly extracted visible and hidden test cases.');
        } else {
            console.error('FAILURE: Incorrect number of test cases parsed.');
        }

    } catch (error) {
        console.error('Error parsing Excel:', error);
    }
}

verifyParser();
