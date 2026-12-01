
const request = require('supertest');
const app = require('../server');
const pool = require('../config/db');
const { randomUUID } = require('crypto');

// Unique email for every test execution
const testEmail = `test_${randomUUID()}@example.com`;

describe('POST /users Integration Test', () => {

    test('should successfully register and store a user in PostgreSQL', async () => {

        // Send actual POST request to API
        const response = await request(app)
            .post('/users')
            .send({
                name: 'Test User',
                email: testEmail
            });

        // Verify API response
        expect(response.statusCode).toBe(201);
        expect(response.body.message).toBe('User registered successfully');
        expect(response.body.user.name).toBe('Test User');
        expect(response.body.user.email).toBe(testEmail);

        // Verify actual database record
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [testEmail]
        );

        expect(result.rows.length).toBe(1);
        expect(result.rows[0].name).toBe('Test User');
        expect(result.rows[0].email).toBe(testEmail);
    });

    // Clean up test data after execution
    afterAll(async () => {
        try {
            await pool.query(
                'DELETE FROM users WHERE email = $1',
                [testEmail]
            );
        } finally {
            await pool.end();
        }
    });

});
