import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import { UserType } from "@models/UserType";
import { User as UserDTO } from "@dto/User";

describe("User E2E Tests", () => {
  let adminToken: string;
  let operatorToken: string;
  let viewerToken: string;

  const newUser: UserDTO = {
    username: "testuser_e2e",
    password: "testpassword_e2e",
    type: UserType.Operator,
  };
  const anotherNewUser: UserDTO = {
    username: "another_testuser_e2e",
    password: "another_testpassword_e2e",
    type: UserType.Viewer,
  };

  beforeAll(async () => {
    await beforeAllE2e();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe("GET /api/v1/users", () => {
    it("get all users (Admin role)", async () => {
      const res = await request(app)
          .get("/api/v1/users")
          .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(3);

      const usernames = res.body.map((u: any) => u.username).sort();
      const types = res.body.map((u: any) => u.type).sort();

      expect(usernames).toEqual(["admin", "operator", "viewer"]);
      expect(types).toEqual(["admin", "operator", "viewer"]);
    });

    it("get all users: 401 Unauthorized (No token)", async () => {
      const res = await request(app).get("/api/v1/users");

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/No token provided/);
    });

    it("get all users: 403 InsufficientRights (Operator role)", async () => {
      const res = await request(app)
          .get("/api/v1/users")
          .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Insufficient rights/);
    });

    it("get all users: 403 InsufficientRights (Viewer role)", async () => {
      const res = await request(app)
          .get("/api/v1/users")
          .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Insufficient rights/);
    });
  });

  describe("POST /api/v1/users", () => {
    it("create user (Admin role)", async () => {
      const res = await request(app)
          .post("/api/v1/users")
          .set("Authorization", `Bearer ${adminToken}`)
          .send(newUser);

      expect(res.status).toBe(201);

      const allUsersRes = await request(app)
          .get("/api/v1/users")
          .set("Authorization", `Bearer ${adminToken}`);
      expect(allUsersRes.status).toBe(200);
      expect(allUsersRes.body.length).toBe(4);
      expect(allUsersRes.body.some((u: any) => u.username === newUser.username)).toBe(true);
    });

    it("create user: 401 Unauthorized (No token)", async () => {
      const res = await request(app).post("/api/v1/users").send(anotherNewUser);

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/No token provided/);
    });

    it("create user: 403 InsufficientRights (Operator role)", async () => {
      const res = await request(app)
          .post("/api/v1/users")
          .set("Authorization", `Bearer ${operatorToken}`)
          .send(anotherNewUser);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Insufficient rights/);
    });

    it("create user: 403 InsufficientRights (Viewer role)", async () => {
      const res = await request(app)
          .post("/api/v1/users")
          .set("Authorization", `Bearer ${viewerToken}`)
          .send(anotherNewUser);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Insufficient rights/);
    });

    it("create user: 409 Conflict (User already exists)", async () => {
      const res = await request(app)
          .post("/api/v1/users")
          .set("Authorization", `Bearer ${adminToken}`)
          .send(newUser);

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/already exists/i);
    });
  });

  describe("GET /api/v1/users/:userName", () => {
    it("get user by username (Admin role)", async () => {
      const usernameToGet = TEST_USERS.operator.username;

      const res = await request(app)
          .get(`/api/v1/users/${usernameToGet}`)
          .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.username).toBe(usernameToGet);
      expect(res.body.type).toBe(UserType.Operator);
      expect(res.body).not.toHaveProperty("password");
    });

    it("get user by username: 401 Unauthorized (No token)", async () => {
      const usernameToGet = TEST_USERS.operator.username;
      const res = await request(app).get(`/api/v1/users/${usernameToGet}`);

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/No token provided/);
    });

    it("get user by username: 403 InsufficientRights (Operator role)", async () => {
      const usernameToGet = TEST_USERS.admin.username;
      const res = await request(app)
          .get(`/api/v1/users/${usernameToGet}`)
          .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Insufficient rights/);
    });

    it("get user by username: 403 InsufficientRights (Viewer role)", async () => {
      const usernameToGet = TEST_USERS.admin.username;
      const res = await request(app)
          .get(`/api/v1/users/${usernameToGet}`)
          .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Insufficient rights/);
    });

    it("get user by username: 404 Not Found (Admin role, non-existent user)", async () => {
      const nonExistentUsername = "nonexistentuser";

      const res = await request(app)
          .get(`/api/v1/users/${nonExistentUsername}`)
          .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(/not found/i);
    });
  });

  describe("DELETE /api/v1/users/:userName", () => {
    beforeAll(async () => {
      const tempUser: UserDTO = {
        username: "user_to_delete",
        password: "deletepass",
        type: UserType.Operator,
      };
      await request(app)
          .post("/api/v1/users")
          .set("Authorization", `Bearer ${adminToken}`)
          .send(tempUser);
    });

    it("delete user (Admin role)", async () => {
      const usernameToDelete = "user_to_delete";

      const res = await request(app)
          .delete(`/api/v1/users/${usernameToDelete}`)
          .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(204);

      const allUsersRes = await request(app)
          .get("/api/v1/users")
          .set("Authorization", `Bearer ${adminToken}`);
      expect(allUsersRes.status).toBe(200);
      expect(allUsersRes.body.some((u: any) => u.username === usernameToDelete)).toBe(false);
    });

    it("delete user: 401 Unauthorized (No token)", async () => {
      const usernameToDelete = TEST_USERS.operator.username;
      const res = await request(app).delete(`/api/v1/users/${usernameToDelete}`);

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/No token provided/);
    });

    it("delete user: 403 InsufficientRights (Operator role)", async () => {
      const usernameToDelete = TEST_USERS.admin.username;
      const res = await request(app)
          .delete(`/api/v1/users/${usernameToDelete}`)
          .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Insufficient rights/);
    });

    it("delete user: 403 InsufficientRights (Viewer role)", async () => {
      const usernameToDelete = TEST_USERS.admin.username;
      const res = await request(app)
          .delete(`/api/v1/users/${usernameToDelete}`)
          .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Insufficient rights/);
    });

    it("delete user: 404 Not Found (Admin role, non-existent user)", async () => {
      const nonExistentUsername = "nonexistentuser_to_delete";

      const res = await request(app)
          .delete(`/api/v1/users/${nonExistentUsername}`)
          .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(/not found/i);
    });
  });
});