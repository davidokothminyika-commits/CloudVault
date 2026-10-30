import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import pool from '../src/config/db.js';
import { myFiles } from '../src/controllers/file.controller.js';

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

describe('myFiles category search', () => {
    afterEach(() => {
        pool.query = originalQuery;
    });

    it('filters category searches by MIME type', async () => {
        let query;
        let parameters;
        pool.query = async (sql, values) => {
            query = sql;
            parameters = values;
            return [[], []];
        };

        const response = createResponse();
        await myFiles({ user: { id: 7 }, query: { search: ' VIDEOS ' } }, response);

        assert.equal(response.statusCode, 200);
        assert.match(query, /mime_type IN \(/);
        assert.doesNotMatch(query, /original_name LIKE/);
        assert.ok(parameters.includes('video/mp4'));
        assert.equal(parameters[0], 7);
    });

    it('filters other searches to MIME types outside supported categories', async () => {
        let query;
        pool.query = async (sql) => {
            query = sql;
            return [[], []];
        };

        const response = createResponse();
        await myFiles({ user: { id: 7 }, query: { search: 'other' } }, response);

        assert.equal(response.statusCode, 200);
        assert.match(query, /mime_type IS NULL OR mime_type NOT IN \(/);
    });

    it('keeps non-category searches as filename searches', async () => {
        let query;
        let parameters;
        pool.query = async (sql, values) => {
            query = sql;
            parameters = values;
            return [[], []];
        };

        const response = createResponse();
        await myFiles({ user: { id: 7 }, query: { search: 'quarterly report' } }, response);

        assert.equal(response.statusCode, 200);
        assert.match(query, /original_name LIKE \?/);
        assert.ok(parameters.includes('%quarterly report%'));
    });
});
