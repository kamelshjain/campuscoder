import request from 'supertest';
import { app } from '../index';
import { supabase } from '../lib/supabase';

// Mock the Supabase client
jest.mock('../lib/supabase', () => ({
    supabase: {
        auth: {
            signUp: jest.fn(),
            signInWithPassword: jest.fn(),
            admin: {
                createUser: jest.fn(),
                deleteUser: jest.fn(),
            },
        },
        from: jest.fn(),
    },
}));

describe('Auth Routes', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /api/auth/register', () => {
        it('should register a new user', async () => {
            // Mock successful signup via admin
            (supabase.auth.admin.createUser as jest.Mock).mockResolvedValue({
                data: { user: { id: '123', email: 'test@example.com' } },
                error: null,
            });

            // Mock successful DB operations
            (supabase.from as jest.Mock).mockImplementation((table: string) => {
                if (table === 'colleges') {
                    return {
                        select: jest.fn().mockReturnValue({
                            eq: jest.fn().mockReturnValue({
                                single: jest.fn().mockResolvedValue({ data: { id: 'college-123' }, error: null })
                            })
                        })
                    };
                }
                if (table === 'users') {
                    return {
                        insert: jest.fn().mockReturnValue({
                            select: jest.fn().mockReturnValue({
                                single: jest.fn().mockResolvedValue({
                                    data: { id: '123', role: 'student', college_id: 'college-123' },
                                    error: null,
                                })
                            })
                        }),
                        select: jest.fn().mockReturnValue({
                            eq: jest.fn().mockReturnValue({
                                single: jest.fn().mockResolvedValue({
                                    data: { role: 'student', name: 'Test User' },
                                    error: null,
                                })
                            })
                        })
                    };
                }
                return {};
            });

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    email: 'test@example.com',
                    password: 'password123',
                    name: 'Test User',
                    role: 'student',
                    college_id: 'college-123'
                });

            expect(res.status).toBe(201);
            expect(res.body).toHaveProperty('message', 'User registered successfully');
        });

        it('should return 400 if email is missing', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    password: 'password123',
                });

            expect(res.status).toBe(400);
        });
    });

    describe('POST /api/auth/login', () => {
        it('should login a user', async () => {
            // Mock successful login
            (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
                data: {
                    session: {
                        access_token: 'fake-token',
                        refresh_token: 'fake-refresh-token',
                        expires_at: 1234567890
                    },
                    user: { id: '123' }
                },
                error: null,
            });

            // Mock profile fetch
            (supabase.from as jest.Mock).mockImplementation(() => ({
                select: jest.fn(() => ({
                    eq: jest.fn(() => ({
                        single: jest.fn().mockResolvedValue({
                            data: { role: 'student', name: 'Test User' },
                            error: null,
                        }),
                    })),
                })),
            }));

            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'test@example.com',
                    password: 'password123',
                });

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('session');
            expect(res.body.session).toHaveProperty('access_token');
        });
    });
});
