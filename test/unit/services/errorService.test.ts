import { createAppError } from "@services/errorService";
import { ErrorDTO } from "@dto/ErrorDTO";
import { AppError } from "@errors/AppError";
import { logError } from "@services/loggingService";
import { createErrorDTO } from "@services/mapperService";

// Mock dependencies
jest.mock("@services/loggingService");
jest.mock("@services/mapperService");

const mockLogError = logError as jest.MockedFunction<typeof logError>;
const mockCreateErrorDTO = createErrorDTO as jest.MockedFunction<typeof createErrorDTO>;

describe("ErrorService Unit Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createAppError", () => {
    it("should create ErrorDTO from standard AppError", () => {
      // Arrange
      const appError = new AppError("Resource not found", 404);
      const defaultErrorDTO: ErrorDTO = {
        code: 500,
        message: "Resource not found",
        name: "InternalServerError"
      };
      const expectedErrorDTO: ErrorDTO = {
        code: 404,
        message: "Resource not found",
        name: "Error"
      };

      mockCreateErrorDTO
        .mockReturnValueOnce(defaultErrorDTO) // First call - default 500 error
        .mockReturnValueOnce(expectedErrorDTO); // Second call - AppError override

      // Act
      const result = createAppError(appError);

      // Assert
      expect(mockCreateErrorDTO).toHaveBeenCalledTimes(2);
      expect(mockCreateErrorDTO).toHaveBeenNthCalledWith(1, 500, "Resource not found", "InternalServerError");
      expect(mockCreateErrorDTO).toHaveBeenNthCalledWith(2, 404, "Resource not found", "Error");
      expect(result).toEqual(expectedErrorDTO);
      expect(mockLogError).toHaveBeenCalledTimes(2);
      expect(mockLogError).toHaveBeenNthCalledWith(1, appError);
      expect(mockLogError).toHaveBeenNthCalledWith(2, `Error: Resource not found\nStacktrace:\n${appError.stack || "No stacktrace available"}`);
    });

    it("should create ErrorDTO from error with status property", () => {
      // Arrange
      const errorWithStatus = {
        status: 400, // This should be 'status' not 'code' based on the errorService logic
        message: "Bad Request",
        name: "ValidationError",
        stack: "Error stack trace here"
      };
      const defaultErrorDTO: ErrorDTO = {
        code: 500,
        message: "Bad Request",
        name: "InternalServerError"
      };
      const expectedErrorDTO: ErrorDTO = {
        code: 400,
        message: "Bad Request", 
        name: "ValidationError"
      };

      mockCreateErrorDTO
        .mockReturnValueOnce(defaultErrorDTO) // First call - default 500 error
        .mockReturnValueOnce(expectedErrorDTO); // Second call - status override

      // Act
      const result = createAppError(errorWithStatus);

      // Assert
      expect(mockCreateErrorDTO).toHaveBeenCalledTimes(2);
      expect(mockCreateErrorDTO).toHaveBeenNthCalledWith(1, 500, "Bad Request", "InternalServerError");
      expect(mockCreateErrorDTO).toHaveBeenNthCalledWith(2, 400, "Bad Request", "ValidationError");
      expect(result).toEqual(expectedErrorDTO);
      expect(mockLogError).toHaveBeenCalledTimes(2);
      expect(mockLogError).toHaveBeenNthCalledWith(1, errorWithStatus);
      expect(mockLogError).toHaveBeenNthCalledWith(2, "Error: Bad Request\nStacktrace:\nError stack trace here");
    });

    it("should create default 500 ErrorDTO for generic error", () => {
      // Arrange
      const genericError = new Error("Something went wrong");
      const defaultErrorDTO: ErrorDTO = {
        code: 500,
        message: "Something went wrong",
        name: "InternalServerError"
      };

      mockCreateErrorDTO.mockReturnValue(defaultErrorDTO); // Only called once - no override

      // Act
      const result = createAppError(genericError);

      // Assert
      expect(mockCreateErrorDTO).toHaveBeenCalledTimes(1);
      expect(mockCreateErrorDTO).toHaveBeenCalledWith(500, "Something went wrong", "InternalServerError");
      expect(result).toEqual(defaultErrorDTO);
      expect(mockLogError).toHaveBeenCalledTimes(2);
      expect(mockLogError).toHaveBeenNthCalledWith(1, genericError);
      expect(mockLogError).toHaveBeenNthCalledWith(2, `Error: Something went wrong\nStacktrace:\n${genericError.stack || "No stacktrace available"}`);
    });

    it("should handle error without message", () => {
      // Arrange
      const errorWithoutMessage = { status: 500 }; // Use 'status' not 'code'
      const defaultErrorDTO: ErrorDTO = {
        code: 500,
        message: "Internal Server Error",
        name: "InternalServerError"
      };
      const expectedErrorDTO: ErrorDTO = {
        code: 500,
        message: undefined, // The actual error has no message
        name: undefined // The actual error has no name
      };

      mockCreateErrorDTO
        .mockReturnValueOnce(defaultErrorDTO) // First call - default 500 error
        .mockReturnValueOnce(expectedErrorDTO); // Second call - status override

      // Act
      const result = createAppError(errorWithoutMessage);

      // Assert
      expect(mockCreateErrorDTO).toHaveBeenCalledTimes(2);
      expect(mockCreateErrorDTO).toHaveBeenNthCalledWith(1, 500, "Internal Server Error", "InternalServerError");
      expect(mockCreateErrorDTO).toHaveBeenNthCalledWith(2, 500, undefined, undefined);
      expect(result).toEqual(expectedErrorDTO);
      expect(mockLogError).toHaveBeenCalledTimes(2);
      expect(mockLogError).toHaveBeenNthCalledWith(2, "Error: undefined\nStacktrace:\nNo stacktrace available");
    });

    it("should handle error with stack trace", () => {
      // Arrange
      const errorWithStack = new Error("Test error with stack");
      const stackTrace = "Error: Test error with stack\n    at test (file.js:1:1)";
      errorWithStack.stack = stackTrace;

      const defaultErrorDTO: ErrorDTO = {
        code: 500,
        message: "Test error with stack",
        name: "InternalServerError"
      };

      mockCreateErrorDTO.mockReturnValue(defaultErrorDTO); // Only called once - generic Error doesn't have status

      // Act
      const result = createAppError(errorWithStack);

      // Assert
      expect(mockCreateErrorDTO).toHaveBeenCalledTimes(1);
      expect(result).toEqual(defaultErrorDTO);
      expect(mockLogError).toHaveBeenNthCalledWith(2, `Error: Test error with stack\nStacktrace:\n${stackTrace}`);
    });

    it("should handle error without stack trace", () => {
      // Arrange
      const errorWithoutStack = { message: "Test error without stack" };
      const defaultErrorDTO: ErrorDTO = {
        code: 500,
        message: "Test error without stack",
        name: "InternalServerError"
      };

      mockCreateErrorDTO.mockReturnValue(defaultErrorDTO); // Only called once - no status property

      // Act
      const result = createAppError(errorWithoutStack);

      // Assert
      expect(mockCreateErrorDTO).toHaveBeenCalledTimes(1);
      expect(result).toEqual(defaultErrorDTO);
      expect(mockLogError).toHaveBeenNthCalledWith(2, "Error: Test error without stack\nStacktrace:\nNo stacktrace available");
    });

    it("should handle status as string (invalid status)", () => {
      // Arrange
      const errorWithStringStatus = {
        status: "invalid", // String status should not trigger override
        message: "Error with invalid status",
        name: "BadError"
      };
      const defaultErrorDTO: ErrorDTO = {
        code: 500,
        message: "Error with invalid status",
        name: "InternalServerError"
      };

      mockCreateErrorDTO.mockReturnValue(defaultErrorDTO); // Only called once - string status doesn't qualify

      // Act
      const result = createAppError(errorWithStringStatus);

      // Assert
      expect(mockCreateErrorDTO).toHaveBeenCalledTimes(1);
      expect(mockCreateErrorDTO).toHaveBeenCalledWith(500, "Error with invalid status", "InternalServerError");
      expect(result).toEqual(defaultErrorDTO);
    });

    it("should handle AppError instance correctly", () => {
      // Arrange
      class CustomAppError extends AppError {
        constructor(message: string, status: number) {
          super(message, status);
          this.name = "CustomAppError";
        }
      }

      const customError = new CustomAppError("Custom error message", 422);
      const defaultErrorDTO: ErrorDTO = {
        code: 500,
        message: "Custom error message",
        name: "InternalServerError"
      };
      const expectedErrorDTO: ErrorDTO = {
        code: 422,
        message: "Custom error message",
        name: "CustomAppError"
      };

      mockCreateErrorDTO
        .mockReturnValueOnce(defaultErrorDTO) // First call - default 500 error
        .mockReturnValueOnce(expectedErrorDTO); // Second call - AppError override

      // Act
      const result = createAppError(customError);

      // Assert
      expect(mockCreateErrorDTO).toHaveBeenCalledTimes(2);
      expect(mockCreateErrorDTO).toHaveBeenNthCalledWith(1, 500, "Custom error message", "InternalServerError");
      expect(mockCreateErrorDTO).toHaveBeenNthCalledWith(2, 422, "Custom error message", "CustomAppError");
      expect(result).toEqual(expectedErrorDTO);
      expect(mockLogError).toHaveBeenCalledTimes(2);
    });
  });
});