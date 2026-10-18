import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { afterEach, beforeEach, describe, it } from "node:test";
import db from "../src/config/db.js";
import { forgotPassToken } from "../src/controllers/generateToken.controller.js";
import { validateCode } from "../src/controllers/passwordReset.controller.js";

const originalQuery = db.query;
const originalResetSecret = process.env.JWT_RESET_PASS;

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

describe("password reset code verification", () => {
    const code = "004219";
    let token;

    beforeEach(() => {
        process.env.JWT_RESET_PASS = "test-reset-secret";
        token = forgotPassToken({
            id: 42,
            username: "test-user",
            email: "test@example.com",
            role: "user"
        });
        db.query = async () => [[{
            codehash: createHash("sha256").update(code).digest("hex")
        }], []];
    });

    afterEach(() => {
        db.query = originalQuery;
        if (originalResetSecret === undefined) {
            delete process.env.JWT_RESET_PASS;
        } else {
            process.env.JWT_RESET_PASS = originalResetSecret;
        }
    });

    it("accepts the matching six-digit code for the active reset request", async () => {
        const response = createResponse();
        let queryParameters;
        db.query = async (_sql, parameters) => {
            queryParameters = parameters;
            return [[{
                codehash: createHash("sha256").update(code).digest("hex")
            }], []];
        };

        await validateCode({ body: { code }, cookies: { forgotPasstoken: token } }, response);

        assert.equal(response.statusCode, 200);
        assert.equal(response.body.valid, true);
        assert.equal(response.body.resetToken, token);
        assert.deepEqual(queryParameters, [
            42,
            createHash("sha256").update(token).digest("hex")
        ]);
    });

    it("rejects an incorrect code", async () => {
        const response = createResponse();

        await validateCode({ body: { code: "123456" }, cookies: { forgotPasstoken: token } }, response);

        assert.equal(response.statusCode, 401);
        assert.equal(response.body.valid, false);
    });

    it("rejects codes that are not exactly six digits", async () => {
        const response = createResponse();

        await validateCode({ body: { code: "42AB" }, cookies: { forgotPasstoken: token } }, response);

        assert.equal(response.statusCode, 400);
        assert.equal(response.body.valid, false);
    });

    it("rejects a missing reset cookie", async () => {
        const response = createResponse();

        await validateCode({ body: { code }, cookies: {} }, response);

        assert.equal(response.statusCode, 401);
        assert.equal(response.body.valid, false);
    });
});
