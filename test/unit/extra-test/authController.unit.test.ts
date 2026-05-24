import * as authController from "@controllers/authController";
import { User as UserDTO } from "@dto/User";
import { Token as TokenDTO } from "@models/dto/Token";
import { UserRepository } from "@repositories/UserRepository";
import { generateToken } from "@services/authService";
import { createTokenDTO, createUserDTO } from "@services/mapperService";
import { UnauthorizedError } from "@errors/UnauthorizedError";
import { UserDAO } from "@dao/UserDAO";
import { UserType } from "@models/UserType";

// Mock all dependencies
jest.mock("@repositories/UserRepository");
jest.mock("@services/authService");
jest.mock("@services/mapperService");

const MockedUserRepository = UserRepository as jest.MockedClass<typeof UserRepository>;
const mockGenerateToken = generateToken as jest.MockedFunction<typeof generateToken>;
const mockCreateTokenDTO = createTokenDTO as jest.MockedFunction<typeof createTokenDTO>;
const mockCreateUserDTO = createUserDTO as jest.MockedFunction<typeof createUserDTO>;

describe("AuthController Unit Tests", () => {
  let mockUserRepo: jest.Mocked<UserRepository>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockUserRepo = new MockedUserRepository() as jest.Mocked<UserRepository>;
    MockedUserRepository.mockImplementation(() => mockUserRepo);
  });

  describe("getToken", () => {
    const validUserDto: UserDTO = {
      username: "testuser",
      password: "correctpassword",
      type: UserType.Admin
    };

    const mockUserDao: UserDAO = {
      username: "testuser",
      password: "correctpassword", 
      type: UserType.Admin
    } as UserDAO;

    const mockTokenDto: TokenDTO = {
      token: "mock-jwt-token"
    };

    it("should return token for valid credentials", async () => {
      // Arrange
      mockUserRepo.getUserByUsername.mockResolvedValue(mockUserDao);
      mockCreateUserDTO.mockReturnValue(validUserDto);
      mockGenerateToken.mockReturnValue("mock-jwt-token");
      mockCreateTokenDTO.mockReturnValue(mockTokenDto);

      // Act
      const result = await authController.getToken(validUserDto);

      // Assert
      expect(mockUserRepo.getUserByUsername).toHaveBeenCalledWith("testuser");
      expect(mockCreateUserDTO).toHaveBeenCalledWith("testuser", UserType.Admin, "correctpassword");
      expect(mockGenerateToken).toHaveBeenCalledWith(validUserDto);
      expect(mockCreateTokenDTO).toHaveBeenCalledWith("mock-jwt-token");
      expect(result).toBe(mockTokenDto);
    });

    it("should throw UnauthorizedError for invalid password", async () => {
      // Arrange
      const invalidUserDto: UserDTO = {
        username: "testuser",
        password: "wrongpassword",
        type: UserType.Admin
      };

      mockUserRepo.getUserByUsername.mockResolvedValue(mockUserDao);

      // Act & Assert
      await expect(authController.getToken(invalidUserDto))
        .rejects.toThrow(new UnauthorizedError("Invalid password"));

      // Verify that token generation is not called
      expect(mockCreateUserDTO).not.toHaveBeenCalled();
      expect(mockGenerateToken).not.toHaveBeenCalled();
      expect(mockCreateTokenDTO).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when user not found", async () => {
      // Arrange
      const repositoryError = new Error("User not found");
      mockUserRepo.getUserByUsername.mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(authController.getToken(validUserDto))
        .rejects.toThrow(repositoryError);

      // Verify that password comparison is not reached
      expect(mockCreateUserDTO).not.toHaveBeenCalled();
      expect(mockGenerateToken).not.toHaveBeenCalled();
      expect(mockCreateTokenDTO).not.toHaveBeenCalled();
    });

    it("should handle different user types", async () => {
      // Arrange
      const viewerUserDto: UserDTO = {
        username: "viewer",
        password: "viewerpass",
        type: UserType.Viewer
      };

      const mockViewerDao: UserDAO = {
        username: "viewer",
        password: "viewerpass",
        type: UserType.Viewer
      } as UserDAO;

      mockUserRepo.getUserByUsername.mockResolvedValue(mockViewerDao);
      mockCreateUserDTO.mockReturnValue(viewerUserDto);
      mockGenerateToken.mockReturnValue("viewer-token");
      mockCreateTokenDTO.mockReturnValue({ token: "viewer-token" });

      // Act
      const result = await authController.getToken(viewerUserDto);

      // Assert
      expect(mockCreateUserDTO).toHaveBeenCalledWith("viewer", UserType.Viewer, "viewerpass");
      expect(result.token).toBe("viewer-token");
    });

    it("should handle empty password case", async () => {
      // Arrange
      const emptyPasswordDto: UserDTO = {
        username: "testuser",
        password: "",
        type: UserType.Admin
      };

      const mockUserDaoWithPassword: UserDAO = {
        username: "testuser",
        password: "actualpassword",
        type: UserType.Admin
      } as UserDAO;

      mockUserRepo.getUserByUsername.mockResolvedValue(mockUserDaoWithPassword);

      // Act & Assert
      await expect(authController.getToken(emptyPasswordDto))
        .rejects.toThrow(new UnauthorizedError("Invalid password"));
    });

    it("should handle case where stored password is empty", async () => {
      // Arrange
      const userDto: UserDTO = {
        username: "testuser",
        password: "somepassword",
        type: UserType.Admin
      };

      const mockUserDaoEmptyPassword: UserDAO = {
        username: "testuser",
        password: "",
        type: UserType.Admin
      } as UserDAO;

      mockUserRepo.getUserByUsername.mockResolvedValue(mockUserDaoEmptyPassword);

      // Act & Assert
      await expect(authController.getToken(userDto))
        .rejects.toThrow(new UnauthorizedError("Invalid password"));
    });

    it("should handle exact password match with special characters", async () => {
      // Arrange
      const complexPasswordDto: UserDTO = {
        username: "testuser",
        password: "P@ssw0rd!@#$%^&*()",
        type: UserType.Admin
      };

      const mockUserDaoComplex: UserDAO = {
        username: "testuser",
        password: "P@ssw0rd!@#$%^&*()",
        type: UserType.Admin
      } as UserDAO;

      mockUserRepo.getUserByUsername.mockResolvedValue(mockUserDaoComplex);
      mockCreateUserDTO.mockReturnValue(complexPasswordDto);
      mockGenerateToken.mockReturnValue("complex-token");
      mockCreateTokenDTO.mockReturnValue({ token: "complex-token" });

      // Act
      const result = await authController.getToken(complexPasswordDto);

      // Assert
      expect(result.token).toBe("complex-token");
      expect(mockUserRepo.getUserByUsername).toHaveBeenCalledWith("testuser");
    });
  });
}); 