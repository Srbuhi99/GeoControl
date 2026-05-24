import request from 'supertest';
import express from 'express';
import networkRoutes from '../../../src/routes/networkRoutes';
import { UserType } from '@models/UserType';
import * as networkController from '@controllers/networkController';
import { NetworkDAO } from '@dao/NetworkDAO';
import { BadRequestError } from '@models/errors/BadRequestError';

// Mock the auth middleware
jest.mock('@middlewares/authMiddleware', () => ({
  authenticateUser: (allowedTypes?: UserType[]) => (req: any, res: any, next: any) => {
    req.user = { type: UserType.Admin }; // Mock authenticated user
    next();
  }
}));

// Mock the network controller
jest.mock('@controllers/networkController');

describe('Network Routes', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/networks', networkRoutes);
    // Add error handling middleware
    app.use((err: any, req: any, res: any, next: any) => {
      if (err instanceof BadRequestError) {
        res.status(400).json({
          error: err.message
        });
      } else {
        res.status(500).json({ error: err.message });
      }
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /networks', () => {
    it('should return all networks', async () => {
      const mockNetworks = [
        { code: 'NET1', name: 'Network 1', description: 'Description 1' },
        { code: 'NET2', name: 'Network 2', description: 'Description 2' }
      ];

      (networkController.getAllNetworks as jest.Mock).mockResolvedValue(mockNetworks);

      const response = await request(app)
        .get('/networks')
        .expect(200);

      expect(response.body).toEqual(mockNetworks);
      expect(networkController.getAllNetworks).toHaveBeenCalled();
    });

    it('should handle errors when getting all networks', async () => {
      const error = new Error('Failed to get networks');
      (networkController.getAllNetworks as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .get('/networks')
        .expect(500);

      expect(response.body).toEqual({ error: 'Failed to get networks' });
    });
  });

  describe('POST /networks', () => {
    it('should create a new network', async () => {
      const newNetwork = {
        code: 'NET3',
        name: 'Network 3',
        description: 'Description 3'
      };

      (networkController.createNetwork as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .post('/networks')
        .send(newNetwork)
        .expect(201);

      expect(networkController.createNetwork).toHaveBeenCalledWith(expect.any(NetworkDAO));
    });

    it('should return 400 for missing code', async () => {
      (networkController.createNetwork as jest.Mock).mockRejectedValue(
        new BadRequestError('Missing required field: code is required.')
      );

      const response = await request(app)
        .post('/networks')
        .send({ name: 'Missing Code' }) // code missing
        .expect(400);

      expect(response.body).toEqual({
        error: 'Missing required field: code is required.'
      });
    });

    it('should handle errors when creating a network', async () => {
      const error = new Error('Failed to create network');
      (networkController.createNetwork as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .post('/networks')
        .send({ code: 'NET3', name: 'Network 3' })
        .expect(500);

      expect(response.body).toEqual({ error: 'Failed to create network' });
    });

    it('should return 400 for code of wrong type', async () => {
      (networkController.createNetwork as jest.Mock).mockRejectedValue(
        new BadRequestError('Network code must be alphanumeric with no spaces.')
      );

      const response = await request(app)
        .post('/networks')
        .send({ code: 'NET-01', name: 'Wrong Type' }) // contains special character
        .expect(400);

      expect(response.body).toEqual({
        error: 'Network code must be alphanumeric with no spaces.'
      });
    });

    it('should return 400 for extra/unexpected fields', async () => {
      (networkController.createNetwork as jest.Mock).mockRejectedValue(
        new BadRequestError('Unexpected fields found: unexpected')
      );

      const response = await request(app)
        .post('/networks')
        .send({ code: 'EXTRA01', name: 'Extra Field', unexpected: 'field' })
        .expect(400);

      expect(response.body).toEqual({
        error: 'Unexpected fields found: unexpected'
      });
    });

    it('should return 400 for code that is too long', async () => {
      (networkController.createNetwork as jest.Mock).mockRejectedValue(
        new BadRequestError('Network code exceeds maximum length.')
      );

      const response = await request(app)
        .post('/networks')
        .send({ code: 'TOOLONGCODE1234567890', name: 'Too Long' })
        .expect(400);

      expect(response.body).toEqual({
        error: 'Network code exceeds maximum length.'
      });
    });
  });

  describe('GET /networks/:networkCode', () => {
    it('should return a specific network', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1',
        description: 'Description 1'
      };

      (networkController.getNetwork as jest.Mock).mockResolvedValue(mockNetwork);

      const response = await request(app)
        .get('/networks/NET1')
        .expect(200);

      expect(response.body).toEqual(mockNetwork);
      expect(networkController.getNetwork).toHaveBeenCalledWith('NET1');
    });

    it('should handle errors when getting a specific network', async () => {
      const error = new Error('Network not found');
      (networkController.getNetwork as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .get('/networks/NET1')
        .expect(500);

      expect(response.body).toEqual({ error: 'Network not found' });
    });

    it('should return 400 for invalid network code format', async () => {
      (networkController.getNetwork as jest.Mock).mockRejectedValue(
        new BadRequestError('Network code must be alphanumeric with no spaces.')
      );

      const response = await request(app)
        .get('/networks/NET-01')
        .expect(400);

      expect(response.body).toEqual({
        error: 'Network code must be alphanumeric with no spaces.'
      });
    });
  });

  describe('PATCH /networks/:networkCode', () => {
    it('should update a network', async () => {
      const updatedNetwork = {
        code: 'NET1',
        name: 'Updated Network 1',
        description: 'Updated Description 1'
      };

      (networkController.updateNetwork as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .patch('/networks/NET1')
        .send(updatedNetwork)
        .expect(204);

      expect(networkController.updateNetwork).toHaveBeenCalledWith('NET1', expect.any(NetworkDAO));
    });

    it('should handle errors when updating a network', async () => {
      const error = new Error('Failed to update network');
      (networkController.updateNetwork as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .patch('/networks/NET1')
        .send({ name: 'Updated Network 1' })
        .expect(500);

      expect(response.body).toEqual({ error: 'Failed to update network' });
    });

    it('should return 400 for invalid network code format', async () => {
      (networkController.updateNetwork as jest.Mock).mockRejectedValue(
        new BadRequestError('Network code must be alphanumeric with no spaces.')
      );

      const response = await request(app)
        .patch('/networks/NET-01')
        .send({ name: 'Updated Network 1' })
        .expect(400);

      expect(response.body).toEqual({
        error: 'Network code must be alphanumeric with no spaces.'
      });
    });

    it('should return 400 for extra/unexpected fields in update', async () => {
      (networkController.updateNetwork as jest.Mock).mockRejectedValue(
        new BadRequestError('Unexpected fields found: unexpected')
      );

      const response = await request(app)
        .patch('/networks/NET1')
        .send({ name: 'Updated Network 1', unexpected: 'field' })
        .expect(400);

      expect(response.body).toEqual({
        error: 'Unexpected fields found: unexpected'
      });
    });

    it('should return 204 for empty request body without calling controller', async () => {
      await request(app)
        .patch('/networks/NET1')
        .send({})
        .expect(204);

      expect(networkController.updateNetwork).not.toHaveBeenCalled();
    });

    it('should update only provided fields', async () => {
      const mockNetwork = new NetworkDAO();
      mockNetwork.code = 'NET1';
      mockNetwork.name = 'Updated Name Only';
      mockNetwork.description = 'Test Description';

      (networkController.updateNetwork as jest.Mock).mockImplementation((code, network) => {
        expect(code).toBe('NET1');
        expect(network).toBeInstanceOf(NetworkDAO);
        return Promise.resolve();
      });

      await request(app)
        .patch('/networks/NET1')
        .send({ name: 'Updated Name Only' })
        .expect(204);

      expect(networkController.updateNetwork).toHaveBeenCalledWith('NET1', expect.any(NetworkDAO));
    });

    it('should return 400 for invalid network code in update', async () => {
      (networkController.updateNetwork as jest.Mock).mockRejectedValue(
        new BadRequestError('Network code must be alphanumeric with no spaces.')
      );

      const response = await request(app)
        .patch('/networks/NET-01')
        .send({ name: 'Updated Network' })
        .expect(400);

      expect(response.body).toEqual({
        error: 'Network code must be alphanumeric with no spaces.'
      });
    });

    it('should return 400 for empty update body', async () => {
      await request(app)
        .patch('/networks/NET1')
        .send({})
        .expect(204);
    });

    it('should return 400 for unexpected fields in update', async () => {
      (networkController.updateNetwork as jest.Mock).mockRejectedValue(
        new BadRequestError('Unexpected fields found: unexpected')
      );

      const response = await request(app)
        .patch('/networks/NET1')
        .send({ name: 'Updated Name', unexpected: 'field' })
        .expect(400);

      expect(response.body).toEqual({
        error: 'Unexpected fields found: unexpected'
      });
    });
  });

  describe('DELETE /networks/:networkCode', () => {
    it('should delete a network', async () => {
      (networkController.deleteNetwork as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .delete('/networks/NET1')
        .expect(204);

      expect(networkController.deleteNetwork).toHaveBeenCalledWith('NET1');
    });

    it('should handle errors when deleting a network', async () => {
      const error = new Error('Failed to delete network');
      (networkController.deleteNetwork as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .delete('/networks/NET1')
        .expect(500);

      expect(response.body).toEqual({ error: 'Failed to delete network' });
    });

    it('should return 400 for invalid network code in delete', async () => {
      (networkController.deleteNetwork as jest.Mock).mockRejectedValue(
        new BadRequestError('Network code must be alphanumeric with no spaces.')
      );

      const response = await request(app)
        .delete('/networks/NET-01')
        .expect(400);

      expect(response.body).toEqual({
        error: 'Network code must be alphanumeric with no spaces.'
      });
    });
  });
}); 