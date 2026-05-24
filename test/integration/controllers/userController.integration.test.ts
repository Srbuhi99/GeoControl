import * as userController from "@controllers/userController";
import { UserDAO } from "@dao/UserDAO";
import { UserType } from "@models/UserType";
import { UserRepository } from "@repositories/UserRepository";
import { User as UserDTO } from "@dto/User"; // 导入 UserDTO，以符合 createUser 的参数类型

jest.mock("@repositories/UserRepository");

describe("UserController integration", () => {
  it("get User: mapperService integration", async () => {
    const fakeUserDAO: UserDAO = {
      username: "testuser",
      password: "secret",
      type: UserType.Operator
    };

    const expectedDTO = {
      username: fakeUserDAO.username,
      type: fakeUserDAO.type
    };

    (UserRepository as jest.Mock).mockImplementation(() => ({
      getUserByUsername: jest.fn().mockResolvedValue(fakeUserDAO)
    }));

    const result = await userController.getUser("testuser");

    expect(result).toEqual({
      username: expectedDTO.username,
      type: expectedDTO.type
    });
    expect(result).not.toHaveProperty("password");
  });

  it("getAllUsers: should return an array of UserDTOs without passwords", async () => {
    const fakeUserDAOs: UserDAO[] = [
      {
        username: "user1",
        password: "pass1",
        type: UserType.Operator,
      },
      {
        username: "user2",
        password: "pass2",
        type: UserType.Admin,
      },
    ];

    const expectedDTOs: UserDTO[] = [
      {
        username: "user1",
        type: UserType.Operator,
      },
      {
        username: "user2",
        type: UserType.Admin,
      },
    ];

    (UserRepository as jest.Mock).mockImplementation(() => ({
      getAllUsers: jest.fn().mockResolvedValue(fakeUserDAOs),
    }));

    const result = await userController.getAllUsers();

    expect(result).toEqual(expectedDTOs);
    result.forEach((user) => {
      expect(user).not.toHaveProperty("password");
    });
  });

  it("createUser: should call UserRepository.createUser with correct parameters", async () => {
    const newUserDTO: UserDTO = {
      username: "newuser",
      password: "newpassword",
      type: UserType.Operator,
    };

    const mockCreateUser = jest.fn().mockResolvedValue(undefined); // createUser 返回 void

    (UserRepository as jest.Mock).mockImplementation(() => ({
      createUser: mockCreateUser,
    }));

    await userController.createUser(newUserDTO);

    expect(mockCreateUser).toHaveBeenCalledTimes(1);

    expect(mockCreateUser).toHaveBeenCalledWith(
        newUserDTO.username,
        newUserDTO.password,
        newUserDTO.type
    );
  });

  it("deleteUser: should call UserRepository.deleteUser with the correct username", async () => {
    const usernameToDelete = "userToDelete";

    const mockDeleteUser = jest.fn().mockResolvedValue(undefined); // deleteUser 返回 void

    (UserRepository as jest.Mock).mockImplementation(() => ({
      deleteUser: mockDeleteUser,
    }));

    await userController.deleteUser(usernameToDelete);

    expect(mockDeleteUser).toHaveBeenCalledTimes(1);

    expect(mockDeleteUser).toHaveBeenCalledWith(usernameToDelete);
  });
});