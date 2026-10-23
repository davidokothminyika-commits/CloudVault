import bcrypt from 'bcrypt';
import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import db from '../src/config/db.js';
import { login } from '../src/controllers/auth.controller.js';
import { logout } from '../src/controllers/logout.controller.js';
import { generateRefreshToken } from '../src/controllers/generateToken.controller.js';
import { refreshAccessToken } from '../src/routes/refreshToken.route.js';

const originalQuery = db.query;
process.env.JWT_SECRET = 'test-secret';

function createResponse() {
    return {
        statusCode: null,
        body: null,
        cookies: {},
        clearedCookies: {},
        status(statusCode) {
            this.statusCode = statusCode;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
        cookie(name, value, options) {
            this.cookies[name] = { value, options };
            return this;
        },
        clearCookie(name, options) {
            this.clearedCookies[name] = options;
            return this;
        }
    };
}

describe('logout controller', () => {
    it('clears access and refresh cookies', () => {
        const response = createResponse();

        logout({}, response);

        assert.equal(response.statusCode, 200);
        assert.equal(response.body.success, true);
        assert.deepEqual(Object.keys(response.clearedCookies), ['token', 'refreshToken']);
        assert.equal(response.clearedCookies.token.path, '/');
        assert.equal(response.clearedCookies.refreshToken.path, '/');
    });
});

describe('refresh token route', () => {
    beforeEach(() => {
        process.env.JWT_SECRET = 'test-secret';
        process.env.JWT_REFRESH_SECRET = 'refresh-secret';
    });

    it('issues a new access token when the refresh token is valid', () => {
        const refreshToken = generateRefreshToken({
            id: 1,
            username: 'user',
            email: 'user@example.com',
            role: 'user'
        });
        const response = createResponse();

        refreshAccessToken({ cookies: { refreshToken } }, response);

        assert.equal(response.statusCode, 200);
        assert.equal(response.body.success, true);
        assert.ok(response.cookies.token.value);
        assert.equal(response.cookies.token.options.path, '/');
    });
});

describe('login controller', () => {
    beforeEach(() => {
        process.env.JWT_SECRET = 'test-secret';
    });

    afterEach(() => {
        db.query = originalQuery;
    });

    it('rejects requests with missing credentials', async () => {
        const response = createResponse();

        await login({ body: { email: '', password: '' } }, response);

        assert.equal(response.statusCode, 409);
        assert.deepEqual(response.body.fields, ['email', 'password']);
    });

    it('rejects an unknown email', async () => {
        db.query = async () => [[], []];
        const response = createResponse();

        await login({ body: { email: 'missing@example.com', password: 'password' } }, response);

        assert.equal(response.statusCode, 401);
        assert.match(response.body.message, /Invalid email or password/);
    });

    it('rejects an incorrect password', async () => {
        const passwordHash = await bcrypt.hash('correct-password', 4);
        db.query = async () => [[{
            id: 1,
            email: 'user@example.com',
            username: 'user',
            password_hash: passwordHash
        }], []];
        const response = createResponse();

        await login({ body: { email: 'user@example.com', password: 'wrong-password' } }, response);

        assert.equal(response.statusCode, 401);
        assert.equal(response.cookies.token, undefined);
    });

    it('sets an authentication cookie for valid credentials', async () => {
        const passwordHash = await bcrypt.hash('correct-password', 4);
        db.query = async () => [[{
            id: 1,
            email: 'user@example.com',
            username: 'user',
            password_hash: passwordHash
        }], []];
        const response = createResponse();

        await login({ body: { email: 'user@example.com', password: 'correct-password' } }, response);

        assert.equal(response.statusCode, 200);
        assert.equal(response.body.success, true);
        assert.ok(response.cookies.token.value);
        assert.equal(response.cookies.token.options.httpOnly, true);
    });

    it('returns an internal server error when the database query fails', async () => {
        db.query = async () => {
            throw new Error('database unavailable');
        };
        const response = createResponse();

        await login({ body: { email: 'user@example.com', password: 'password' } }, response);

        assert.equal(response.statusCode, 500);
        assert.equal(response.body.success, false);
    });
});