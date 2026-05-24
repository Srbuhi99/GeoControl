import request from 'supertest';
import express from 'express';
import authenticationRoutes from '@routes/authenticationRoutes';
import { UserFromJSON } from '@dto/User';
import { getToken } from '@controllers/authController';

// Mock dependencies
jest.mock('@dto/User');
jest.mock('@controllers/authController');

const mockUserFromJSON = UserFromJSON as jest.MockedFunction<typeof UserFromJSON>;
const mockGetToken = getToken as jest.MockedFunction<typeof getToken>;

describe('AuthenticationRoutes Unit Tests', () => {
  let app: express.Application;

  beforeEach(() => {
    jest.clearAllMocks();
    
    app = express();
    app.use(express.json());
    app.use('/auth', authenticationRoutes);

    // Add error handling middleware to catch errors from next()
    app.use((err: any, req: any, res: any, next: any) => {
      res.status(500).json({ error: err.message });
    });
  });

  describe('POST /auth', () => {
    it('should return token for valid user credentials - lines 8-9', async () => {
      // Arrange - This tests the success path (lines 8-9)
      const mockUser = { username: 'testuser', password: 'password', type: 'Admin' };
      const mockToken = { token: 'mock-jwt-token' };

      mockUserFromJSON.mockReturnValue(mockUser as any);
      mockGetToken.mockResolvedValue(mockToken as any);

      // Act
      const response = await request(app)
        .post('/auth')
        .send({ username: 'testuser', password: 'password' })
        .expect(200);

      // Assert
      expect(response.body).toEqual(mockToken);
      expect(mockUserFromJSON).toHaveBeenCalledWith({ username: 'testuser', password: 'password' });
      expect(mockGetToken).toHaveBeenCalledWith(mockUser);
    });

    it('should handle controller errors via next() - lines 10-11', async () => {
      // Arrange - This tests the catch block (lines 10-11)
      const mockUser = { username: 'testuser', password: 'wrongpassword', type: 'Admin' };
      const controllerError = new Error('Invalid credentials');

      mockUserFromJSON.mockReturnValue(mockUser as any);
      mockGetToken.mockRejectedValue(controllerError);

      // Act
      const response = await request(app)
        .post('/auth')
        .send({ username: 'testuser', password: 'wrongpassword' })
        .expect(500);

      // Assert
      expect(response.body).toEqual({ error: 'Invalid credentials' });
      expect(mockUserFromJSON).toHaveBeenCalledWith({ username: 'testuser', password: 'wrongpassword' });
      expect(mockGetToken).toHaveBeenCalledWith(mockUser);
    });

    it('should handle UserFromJSON parsing errors', async () => {
      // Arrange
      const parsingError = new Error('Invalid user data format');
      mockUserFromJSON.mockImplementation(() => {
        throw parsingError;
      });

      // Act
      const response = await request(app)
        .post('/auth')
        .send({ invalidData: 'test' })
        .expect(500);

      // Assert
      expect(response.body).toEqual({ error: 'Invalid user data format' });
      expect(mockGetToken).not.toHaveBeenCalled();
    });

    it('should handle empty request body', async () => {
      // Arrange
      const mockUser = { username: '', password: '', type: 'Admin' };
      mockUserFromJSON.mockReturnValue(mockUser as any);
      mockGetToken.mockResolvedValue({ token: 'empty-token' } as any);

      // Act
      const response = await request(app)
        .post('/auth')
        .send({})
        .expect(200);

      // Assert
      expect(mockUserFromJSON).toHaveBeenCalledWith({});
      expect(mockGetToken).toHaveBeenCalledWith(mockUser);
    });
  });
}); 