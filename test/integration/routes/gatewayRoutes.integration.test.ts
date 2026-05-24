import request from 'supertest';
import express from 'express';
import gatewayRoutes from '../../../src/routes/gatewayRoutes';
import { UserType } from '@models/UserType';
import * as gatewayController from '@controllers/gatewayController';
import { BadRequestError } from '@models/errors/BadRequestError';
import { ConflictError } from '@models/errors/ConflictError';
import AppError from '@models/errors/AppError';

// Mock the auth middleware
jest.mock('@middlewares/authMiddleware', () => ({
  authenticateUser: (allowedTypes?: UserType[]) => (req: any, res: any, next: any) => {
    // Set the user type from the header
    req.user = { type: req.headers['x-user-type'] };
    // Check if user type is allowed
    if (allowedTypes && !allowedTypes.includes(req.user.type)) {
      throw new AppError('Insufficient rights', 403);
    }
    next();
  }
}));

// Mock the gateway controller
jest.mock('@controllers/gatewayController');

describe('Gateway Routes', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/networks/:networkCode/gateways', gatewayRoutes);
    // Add error handling middleware
    app.use((err: any, req: any, res: any, next: any) => {
      if (err instanceof BadRequestError) {
        res.status(400).json({
          error: err.message
        });
      } else if (err instanceof ConflictError) {
        res.status(409).json({
          error: err.message
        });
      } else if (err instanceof AppError) {
        res.status(err.status).json({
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

  describe('GET /networks/:networkCode/gateways', () => {
    it('should return all gateways for a network', async () => {
      const mockGateways = [
        { macAddress: '00:11:22:33:44:55', name: 'Gateway 1', description: 'Description 1' },
        { macAddress: 'AA:BB:CC:DD:EE:FF', name: 'Gateway 2', description: 'Description 2' }
      ];

      (gatewayController.getAllGatewaysByNetworkCode as jest.Mock).mockResolvedValue(mockGateways);

      const response = await request(app)
        .get('/networks/NET1/gateways')
        .set('x-user-type', UserType.Viewer) // Any authenticated user can access
        .expect(200);

      expect(response.body).toEqual(mockGateways);
      expect(gatewayController.getAllGatewaysByNetworkCode).toHaveBeenCalledWith('NET1');
    });

    it('should return 400 when networkCode is an empty string', async () => {
      const response = await request(app)
          .get('/networks/ /gateways')
          .set('x-user-type', UserType.Viewer)
          .expect(400);

      expect(response.body).toEqual({ 
        error: 'networkCode is required'
      });
    });

    it('should handle errors when getting all gateways', async () => {
      const error = new Error('Failed to get gateways');
      (gatewayController.getAllGatewaysByNetworkCode as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .get('/networks/NET1/gateways')
        .set('x-user-type', UserType.Viewer)
        .expect(500);

      expect(response.body).toEqual({
        code: 500,
        message: 'Failed to get gateways',
        name: 'InternalServerError'
      });
    });
  });

  describe('POST /networks/:networkCode/gateways', () => {
    it('should create a new gateway (Admin)', async () => {
      const newGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1'
      };

      (gatewayController.createGateway as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .post('/networks/NET1/gateways')
        .set('x-user-type', UserType.Admin)
        .send(newGateway)
        .expect(201);

      expect(gatewayController.createGateway).toHaveBeenCalledWith('NET1', expect.any(Object));
    });

    it('should create a new gateway (Operator)', async () => {
      const newGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1'
      };

      (gatewayController.createGateway as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .post('/networks/NET1/gateways')
        .set('x-user-type', UserType.Operator)
        .send(newGateway)
        .expect(201);

      expect(gatewayController.createGateway).toHaveBeenCalledWith('NET1', expect.any(Object));
    });

    it('should return 403 for unauthorized user type', async () => {
      const newGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1'
      };

      const response = await request(app)
        .post('/networks/NET1/gateways')
        .set('x-user-type', UserType.Viewer) // Regular user not allowed
        .send(newGateway)
        .expect(403);

      expect(response.body).toEqual({
        error: 'Insufficient rights'
      });
    });

    it('should return 400 for unexpected fields', async () => {
      const newGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        unexpected: 'field'
      };

      (gatewayController.createGateway as jest.Mock).mockRejectedValue(new BadRequestError('Unexpected fields found: unexpected'));

      const response = await request(app)
        .post('/networks/NET1/gateways')
        .set('x-user-type', UserType.Admin)
        .send(newGateway)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Unexpected fields found: unexpected',
        name: 'BadRequestError'
      });
    });
  });

  describe('GET /networks/:networkCode/gateways/:gatewayMac', () => {
    it('should return a specific gateway', async () => {
      const mockGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1'
      };

      (gatewayController.getGatewaysByMacAddress as jest.Mock).mockResolvedValue(mockGateway);

      const response = await request(app)
        .get('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Viewer)
        .expect(200);

      expect(response.body).toEqual(mockGateway);
      expect(gatewayController.getGatewaysByMacAddress).toHaveBeenCalledWith('NET1', '00:11:22:33:44:55');
    });

    it('should handle errors when getting a specific gateway', async () => {
      const error = new Error('Gateway not found');
      (gatewayController.getGatewaysByMacAddress as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .get('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Viewer)
        .expect(500);

      expect(response.body).toEqual({
        code: 500,
        message: 'Gateway not found',
        name: 'InternalServerError'
      });
    });
  });

  describe('PATCH /networks/:networkCode/gateways/:gatewayMac', () => {
    it('should update a gateway (Admin)', async () => {
      const updatedGateway = {
        name: 'Updated Gateway 1',
        description: 'Updated Description 1'
      };

      (gatewayController.updateGatewaysByMacAddress as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(204);

      expect(gatewayController.updateGatewaysByMacAddress).toHaveBeenCalledWith(
        'NET1',
        '00:11:22:33:44:55',
        updatedGateway
      );
    });

    it('should return 403 for unauthorized user type', async () => {
      const updatedGateway = {
        name: 'Updated Gateway 1'
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Viewer)
        .send(updatedGateway)
        .expect(403);

      expect(response.body).toEqual({
        error: 'Insufficient rights'
      });
    });

    it('should return 400 for unexpected fields', async () => {
      const updatedGateway = {
        name: 'Updated Gateway 1',
        unexpected: 'field'
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Unexpected fields found: unexpected',
        name: 'BadRequestError'
      });
    });

    it('should return 400 when name is not a string', async () => {
      const updatedGateway = {
        name: 123 // Invalid type
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Gateway name must be a string',
        name: 'BadRequestError'
      });
    });

    it('should return 400 when name is empty string', async () => {
      const updatedGateway = {
        name: ''
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Gateway name cannot be empty',
        name: 'BadRequestError'
      });
    });

    it('should return 400 when name is null', async () => {
      const updatedGateway = {
        name: null
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Gateway name must be a string',
        name: 'BadRequestError'
      });
    });

    it('should return 400 when description is not a string', async () => {
      const updatedGateway = {
        description: 123 // Invalid type
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Gateway description must be a string',
        name: 'BadRequestError'
      });
    });

    it('should return 400 when macAddress is empty string', async () => {
      const updatedGateway = {
        macAddress: ''
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'MAC address must be a non-empty string',
        name: 'BadRequestError'
      });
    });

    it('should return 400 when macAddress is not a string', async () => {
      const updatedGateway = {
        macAddress: 123 // Invalid type
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'MAC address must be a non-empty string',
        name: 'BadRequestError'
      });
    });

    it('should return 400 when sensors is not an array', async () => {
      const updatedGateway = {
        sensors: 'not-an-array'
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Sensors must be an array',
        name: 'BadRequestError'
      });
    });

    it('should return 400 when sensor macAddress is missing', async () => {
      const updatedGateway = {
        sensors: [
          { name: 'Sensor 1' } // Missing macAddress
        ]
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Sensor MAC address is required',
        name: 'BadRequestError'
      });
    });

    it('should return 400 when sensor macAddress is empty', async () => {
      const updatedGateway = {
        sensors: [
          { macAddress: '' } // Empty macAddress
        ]
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Sensor MAC address is required',
        name: 'BadRequestError'
      });
    });

    it('should return 204 for empty request body', async () => {
      (gatewayController.updateGatewaysByMacAddress as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send({})
        .expect(204);

      expect(gatewayController.updateGatewaysByMacAddress).toHaveBeenCalledWith(
        'NET1',
        '00:11:22:33:44:55',
        {}
      );
    });

    it('should successfully update with valid sensors array', async () => {
      const updatedGateway = {
        name: 'Updated Gateway',
        sensors: [
          { macAddress: '11:22:33:44:55:66', name: 'Sensor 1' },
          { macAddress: '22:33:44:55:66:77', name: 'Sensor 2' }
        ]
      };

      (gatewayController.updateGatewaysByMacAddress as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(204);

      expect(gatewayController.updateGatewaysByMacAddress).toHaveBeenCalledWith(
        'NET1',
        '00:11:22:33:44:55',
        updatedGateway
      );
    });

    it('should handle controller errors during update operation', async () => {
      const updatedGateway = {
        name: 'Updated Gateway'
      };

      // Mock updateGatewaysByMacAddress to throw an error that will be caught by the route's catch block
      const error = new Error('Database connection failed during update');
      (gatewayController.updateGatewaysByMacAddress as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedGateway)
        .expect(500);

      expect(response.body).toEqual({
        code: 500,
        message: 'Database connection failed during update',
        name: 'InternalServerError'
      });
    });
  });

  describe('DELETE /networks/:networkCode/gateways/:gatewayMac', () => {
    it('should delete a gateway (Admin)', async () => {
      (gatewayController.deleteGatewaysByMacAddress as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .delete('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .expect(204);

      expect(gatewayController.deleteGatewaysByMacAddress).toHaveBeenCalledWith('NET1', '00:11:22:33:44:55');
    });

    it('should return 403 for unauthorized user type', async () => {
      const response = await request(app)
        .delete('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Viewer)
        .expect(403);

      expect(response.body).toEqual({
        error: 'Insufficient rights'
      });
    });

    it('should handle errors when deleting a gateway', async () => {
      const error = new Error('Failed to delete gateway');
      (gatewayController.deleteGatewaysByMacAddress as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .delete('/networks/NET1/gateways/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .expect(500);

      expect(response.body).toEqual({
        code: 500,
        message: 'Failed to delete gateway',
        name: 'InternalServerError'
      });
    });
  });

  describe('Method Not Allowed', () => {
    it('should return 405 for unsupported methods on base route', async () => {
      const response = await request(app)
        .put('/networks/NET1/gateways')
        .set('x-user-type', UserType.Admin)
        .expect(405);

      expect(response.body).toEqual({
        error: 'Method PUT Not Allowed'
      });
    });

    it('should return 405 for DELETE on base route', async () => {
      const response = await request(app)
        .delete('/networks/NET1/gateways')
        .set('x-user-type', UserType.Admin)
        .expect(405);

      expect(response.body).toEqual({
        error: 'Method DELETE Not Allowed'
      });
    });
  });
}); 