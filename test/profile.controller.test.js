import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import pool from '../src/config/db.js';
import { getProfile } from '../src/controllers/profiles.Controller.js';

const originalQuery = pool.query;

function createResponse() {
    return {
        statusCode: null,
        body: null,
        status(statusCode) {
            this.statusCode = statusCode;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        }
    };
}

describe('getProfile controller', () => {
    afterEach(() => {
        pool.query = originalQuery;
    });

    it('rejects requests with missing or null userId', async () => {
        const response = createResponse();

        await getProfile({ user: {} }, response);

        assert.equal(response.statusCode, 401);
        assert.equal(response.body.success, false);
        assert.match(response.body.message, /Invalid profile token/i);
    });

    it('returns 404 when user is not found', async () => {
        pool.query = async (sql) => {
            if (sql.includes('FROM users')) {
                return [[], []];
            }
            return [[], []];
        };

        const response = createResponse();
        await getProfile({ user: { userId: 999 } }, response);

        assert.equal(response.statusCode, 404);
        assert.equal(response.body.success, false);
        assert.match(response.body.message, /User account not found/i);
    });

    it('returns user profile and socials when found', async () => {
        const mockUser = {
            id: 7,
            username: 'david1',
            email: 'david@gmail.com',
            role: 'user',
            created_at: '2026-10-07T11:43:33.000Z',
            updated_at: '2026-10-07T11:43:33.000Z',
            first_name: 'David',
            last_name: 'Miller',
            phone: '+1-555-0199',
            bio: 'Full Stack Developer',
            avatar_url: 'https://example.com/avatar.png'
        };

        const mockSocials = [
            { platform: 'linkedin', url: 'https://linkedin.com/in/david' },
            { platform: 'x', url: 'https://x.com/david' }
        ];

        pool.query = async (sql) => {
            if (sql.includes('FROM users')) {
                return [[mockUser], []];
            }
            if (sql.includes('FROM user_social_link')) {
                return [mockSocials, []];
            }
            return [[], []];
        };

        const response = createResponse();
        await getProfile({ user: { userId: 7 } }, response);

        assert.equal(response.statusCode, 200);
        assert.equal(response.body.success, true);
        assert.deepEqual(response.body.user, mockUser);
        assert.deepEqual(response.body.socials, mockSocials);
    });

    it('converts stored filesystem avatar paths to public URLs', async () => {
        pool.query = async (sql) => {
            if (sql.includes('FROM users')) {
                return [[{ id: 7, avatar_url: '/app/src/uploads/avatar/1791993108461.png' }], []];
            }
            if (sql.includes('FROM user_social_link')) {
                return [[], []];
            }
            return [[], []];
        };

        const response = createResponse();
        await getProfile({ user: { userId: 7 } }, response);

        assert.equal(response.statusCode, 200);
        assert.equal(response.body.user.avatar_url, '/uploads/avatar/1791993108461.png');
    });

    it('returns 500 when database query throws error', async () => {
        pool.query = async () => {
            throw new Error('Database connection failed');
        };

        const response = createResponse();
        await getProfile({ user: { userId: 7 } }, response);

        assert.equal(response.statusCode, 500);
        assert.equal(response.body.success, false);
        assert.match(response.body.message, /Unable to load profile/i);
    });
});
