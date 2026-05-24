import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as userController from "@controllers/userController";
import { UserType } from "@models/UserType";
import { User as UserDTO } from "@dto/User";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";

jest.mock("@services/authService");
jest.mock("@controllers/userController");

describe("UserRoutes integration", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("get all users", async () => {
    const mockUsers: UserDTO[] = [
      { username: "admin", type: UserType.Admin },
      { username: "viewer", type: UserType.Viewer }
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.getAllUsers as jest.Mock).mockResolvedValue(mockUsers);

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockUsers);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin
    ]);
    expect(userController.getAllUsers).toHaveBeenCalled();
  });

  it("get all users: 401 UnauthorizedError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: No token provided");
    });

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get all users: 403 InsufficientRightsError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", token);

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
  });

  it("create user", async () => {
    const newUser: UserDTO = {
      username: "newUser",
      password: "password123",
      type: UserType.Operator,
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.createUser as jest.Mock).mockResolvedValue(undefined); // createUser 返回 void

    const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", token)
        .send(newUser);

    expect(response.status).toBe(201);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
    ]);
    expect(userController.createUser).toHaveBeenCalledWith(newUser);
  });

  it("create user: 401 UnauthorizedError", async () => {
    const newUser: UserDTO = {
      username: "newUser",
      password: "password123",
      type: UserType.Operator,
    };

    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: No token provided");
    });

    const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", "Bearer invalid")
        .send(newUser);

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
    expect(userController.createUser).not.toHaveBeenCalled();
  });

  it("create user: 403 InsufficientRightsError", async () => {
    const newUser: UserDTO = {
      username: "newUser",
      password: "password123",
      type: UserType.Operator,
    };

    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", token)
        .send(newUser);

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
    expect(userController.createUser).not.toHaveBeenCalled();
  });

  it("get user by username", async () => {
    const username = "testuser";
    const mockUser: UserDTO = { username: "testuser", type: UserType.Operator };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.getUser as jest.Mock).mockResolvedValue(mockUser);

    const response = await request(app)
        .get(`/api/v1/users/${username}`)
        .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockUser);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
    ]);
    expect(userController.getUser).toHaveBeenCalledWith(username);
  });

  it("get user by username: 401 UnauthorizedError", async () => {
    const username = "testuser";

    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: No token provided");
    });

    const response = await request(app)
        .get(`/api/v1/users/${username}`)
        .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
    expect(userController.getUser).not.toHaveBeenCalled();
  });

  it("get user by username: 403 InsufficientRightsError", async () => {
    const username = "testuser";

    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
        .get(`/api/v1/users/${username}`)
        .set("Authorization", token);

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
    expect(userController.getUser).not.toHaveBeenCalled();
  });

  it("delete user", async () => {
    const usernameToDelete = "userToDelete";

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.deleteUser as jest.Mock).mockResolvedValue(undefined); // deleteUser 返回 void

    const response = await request(app)
        .delete(`/api/v1/users/${usernameToDelete}`)
        .set("Authorization", token);

    expect(response.status).toBe(204);
    expect(response.body).toEqual({}); // 204 No Content typically returns an empty body
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
    ]);
    expect(userController.deleteUser).toHaveBeenCalledWith(usernameToDelete);
  });

  it("delete user: 401 UnauthorizedError", async () => {
    const usernameToDelete = "userToDelete";

    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: No token provided");
    });

    const response = await request(app)
        .delete(`/api/v1/users/${usernameToDelete}`)
        .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
    expect(userController.deleteUser).not.toHaveBeenCalled();
  });

  it("delete user: 403 InsufficientRightsError", async () => {
    const usernameToDelete = "userToDelete";

    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
        .delete(`/api/v1/users/${usernameToDelete}`)
        .set("Authorization", token);

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
    expect(userController.deleteUser).not.toHaveBeenCalled();
  });
});