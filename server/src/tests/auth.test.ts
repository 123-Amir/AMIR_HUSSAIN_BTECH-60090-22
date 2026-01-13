import request from "supertest";
import app from "../app";

describe("Auth flow", () => {
  it("should sign up and log in", async () => {
    const email = `test+${Date.now()}@example.com`;
    const password = "password123";

    const signupRes = await request(app).post("/api/auth/signup").send({ email, password, name: "Test" });
    expect(signupRes.status).toBe(200);
    expect(signupRes.body.token).toBeDefined();

    const loginRes = await request(app).post("/api/auth/login").send({ email, password });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeDefined();
  });
});
