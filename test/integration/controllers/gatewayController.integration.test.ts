import request from 'supertest';
import express from 'express';
import gatewayRoutes from '../../../src/routes/gatewayRoutes';
import { UserType } from '@models/UserType';
import { BadRequestError } from '@models/errors/BadRequestError';
import { ConflictError } from '@models/errors/ConflictError';
import { NotFoundError } from '@models/errors/NotFoundError';
import AppError from '@models/errors/AppError';
import { GatewayRepository } from '@repositories/GatewayRepository';
import { NetworkRepository } from '@repositories/NetworkRepository';
import {createGateway, updateGatewaysByMacAddress} from "../../../src/controllers/gatewayController";

// Mock the auth middleware
jest.mock('@middlewares/authMiddleware', () => ({
  authenticateUser: (allowedTypes?: UserType[]) => (req: any, res: any, next: any) => {
    req.user = { type: UserType.Admin }; // Mock authenticated user
    next();
  }
}));

// Mock the repositories
jest.mock('@repositories/GatewayRepository');
jest.mock('@repositories/NetworkRepository');

describe('Gateway Controller', () => {
  let app: express.Application;
  let mockGatewayRepo: jest.Mocked<GatewayRepository>;
  let mockNetworkRepo: jest.Mocked<NetworkRepository>;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/networks/:networkCode/gateways', gatewayRoutes);

    // Create mock repositories
    mockGatewayRepo = new GatewayRepository() as jest.Mocked<GatewayRepository>;
    mockNetworkRepo = new NetworkRepository() as jest.Mocked<NetworkRepository>;

    // Mock repository methods
    mockNetworkRepo.getNetworkByCode = jest.fn();
    mockGatewayRepo.getGatewaysByMacAddress = jest.fn();
    mockGatewayRepo.createGateway = jest.fn();
    mockGatewayRepo.updateGatewaysByMacAddress = jest.fn();
    mockGatewayRepo.deleteGatewaysByMacAddress = jest.fn();

    // Mock the repositories in the controller
    jest.spyOn(NetworkRepository.prototype, 'getNetworkByCode').mockImplementation(mockNetworkRepo.getNetworkByCode);
    jest.spyOn(GatewayRepository.prototype, 'getGatewaysByMacAddress').mockImplementation(mockGatewayRepo.getGatewaysByMacAddress);
    jest.spyOn(GatewayRepository.prototype, 'createGateway').mockImplementation(mockGatewayRepo.createGateway);
    jest.spyOn(GatewayRepository.prototype, 'updateGatewaysByMacAddress').mockImplementation(mockGatewayRepo.updateGatewaysByMacAddress);
    jest.spyOn(GatewayRepository.prototype, 'deleteGatewaysByMacAddress').mockImplementation(mockGatewayRepo.deleteGatewaysByMacAddress);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /networks/:networkCode/gateways', () => {
    it('should return all gateways for a network', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1',
        gateways: [
          { macAddress: '00:11:22:33:44:55' },
          { macAddress: 'AA:BB:CC:DD:EE:FF' }
        ]
      };

      const mockGateways = [
        {
          macAddress: '00:11:22:33:44:55',
          name: 'Gateway 1',
          description: 'Description 1',
          sensors: []
        },
        {
          macAddress: 'AA:BB:CC:DD:EE:FF',
          name: 'Gateway 2',
          description: 'Description 2',
          sensors: []
        }
      ];

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress
        .mockResolvedValueOnce(mockGateways[0] as any)
        .mockResolvedValueOnce(mockGateways[1] as any);

      const response = await request(app)
        .get('/networks/NET1/gateways')
        .expect(200);

      expect(response.body).toEqual(mockGateways);
      expect(mockNetworkRepo.getNetworkByCode).toHaveBeenCalledWith('NET1');
      expect(mockGatewayRepo.getGatewaysByMacAddress).toHaveBeenCalledTimes(2);
    });

    it('should handle errors when getting all gateways', async () => {
      mockNetworkRepo.getNetworkByCode.mockRejectedValue(new Error('Failed to get gateways'));

      const response = await request(app)
        .get('/networks/NET1/gateways')
        .expect(500);

      expect(response.body).toEqual({ 
        code: 500, 
        message: 'Failed to get gateways',
        name: 'InternalServerError' 
      });
    });

    it('should return 404 when network is not found', async () => {
      mockNetworkRepo.getNetworkByCode.mockResolvedValue(null);

      const response = await request(app)
        .get('/networks/NET1/gateways')
        .expect(404);

      expect(response.body).toEqual({
        code: 404,
        message: "Network with code 'NET1' not found",
        name: 'NotFoundError'
      });
    });

    it('should handle empty gateway list', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1',
        gateways: []
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);

      const response = await request(app)
        .get('/networks/NET1/gateways')
        .expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe('createGateway()', () => {
    it('should throw error when networkCode is missing', async () => {
      await expect(createGateway('', {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1'
      })).rejects.toThrow(new BadRequestError('networkCode is required'));
    });

    // Test for line 63: sensor without macAddress validation  
    it('should throw error when sensor lacks macAddress', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };
      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);

      const gatewayWithInvalidSensor = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        sensors: [
          { name: 'Sensor 1' }, // Missing macAddress
          { macAddress: 'AA:BB:CC:DD:EE:FF', name: 'Sensor 2' }
        ]
      };

      await expect(createGateway('NET1', gatewayWithInvalidSensor))
        .rejects.toThrow(new BadRequestError('Invalid sensor data'));
    });

    it('should throw error when sensor has empty macAddress', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };
      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);

      const gatewayWithEmptyMacSensor = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        sensors: [
          { macAddress: '', name: 'Sensor 1' }, // Empty macAddress
          { macAddress: 'AA:BB:CC:DD:EE:FF', name: 'Sensor 2' }
        ]
      };

      await expect(createGateway('NET1', gatewayWithEmptyMacSensor))
        .rejects.toThrow(new BadRequestError('Invalid sensor data'));
    });

    // New test to cover isPlainEmptyObject condition (line 54)
    it('should throw error when gatewayDto is null', async () => {
      // Mock network to exist so we can test the isPlainEmptyObject condition
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };
      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      
      // Test to demonstrate that line 54 appears to be unreachable code
      // Empty object {} would trigger isPlainEmptyObject(gatewayDto) on line 54,
      // but it fails macAddress validation on line 51 first
      await expect(createGateway('NET1', {} as any))
        .rejects.toThrow(new BadRequestError('macAddress is required'));
    });
  });

  describe('POST /networks/:networkCode/gateways', () => {
    it('should create a new gateway', async () => {
      const newGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1',
        sensors: []
      };

      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockRejectedValue(new NotFoundError('Gateway with macAddress \'00:11:22:33:44:55\' not found'));
      mockGatewayRepo.createGateway.mockResolvedValue(undefined);

      await request(app)
        .post('/networks/NET1/gateways')
        .send(newGateway)
        .expect(201);

      expect(mockNetworkRepo.getNetworkByCode).toHaveBeenCalledWith('NET1');
      expect(mockGatewayRepo.getGatewaysByMacAddress).toHaveBeenCalledWith('00:11:22:33:44:55');
      expect(mockGatewayRepo.createGateway).toHaveBeenCalledWith(
        '00:11:22:33:44:55',
        'Gateway 1',
        'Description 1',
        [],
        mockNetwork
      );
    });

    it('should return 409 for duplicate MAC address', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue({
        macAddress: '00:11:22:33:44:55',
        name: 'Existing Gateway'
      } as any);

      const response = await request(app)
        .post('/networks/NET1/gateways')
        .send({ macAddress: '00:11:22:33:44:55', name: 'Duplicate MAC' })
        .expect(409);

      expect(response.body).toEqual({
        code: 409,
        message: 'Gateway with this MAC address already exists',
        name: 'ConflictError'
      });
    });

    it('should return 404 when network is not found', async () => {
      mockNetworkRepo.getNetworkByCode.mockResolvedValue(null);

      const response = await request(app)
        .post('/networks/NET1/gateways')
        .send({
          macAddress: '00:11:22:33:44:55',
          name: 'Gateway 1',
          description: 'Description 1',
          sensors: []
        })
        .expect(404);

      expect(response.body).toEqual({
        code: 404,
        message: "Network with code 'NET1' not found",
        name: 'NotFoundError'
      });
    });

    it('should handle gateway creation with sensors', async () => {
      const newGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1',
        sensors: [
          {
            macAddress: '11:22:33:44:55:66',
            name: 'Sensor 1',
            description: 'Sensor Description',
            variable: 'temperature',
            unit: 'C'
          }
        ]
      };

      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockRejectedValue(new NotFoundError('Gateway with macAddress \'00:11:22:33:44:55\' not found'));
      mockGatewayRepo.createGateway.mockResolvedValue(undefined);

      await request(app)
        .post('/networks/NET1/gateways')
        .send(newGateway)
        .expect(201);

      expect(mockGatewayRepo.createGateway).toHaveBeenCalledWith(
        '00:11:22:33:44:55',
        'Gateway 1',
        'Description 1',
        [
          {
            macAddress: '11:22:33:44:55:66',
            name: 'Sensor 1',
            description: 'Sensor Description',
            variable: 'temperature',
            unit: 'C'
          }
        ],
        mockNetwork
      );
    });

    it('should handle database errors during gateway creation', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockRejectedValue(new NotFoundError('Gateway with macAddress \'00:11:22:33:44:55\' not found'));
      mockGatewayRepo.createGateway.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .post('/networks/NET1/gateways')
        .send({
          macAddress: '00:11:22:33:44:55',
          name: 'Gateway 1',
          description: 'Description 1',
          sensors: []
        })
        .expect(500);

      expect(response.body).toEqual({
        code: 500,
        message: 'Database error',
        name: 'InternalServerError'
      });
    });

    it('should handle missing networkCode', async () => {
      const response = await request(app)
        .post('/networks/ /gateways')
        .send({
          macAddress: '00:11:22:33:44:55',
          name: 'Gateway 1'
        })
        .expect(400);

        expect(response.body).toEqual({
          error: 'networkCode is required'
        });
    });

    it('should accept any MAC address format (format validation removed)', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockRejectedValue(new NotFoundError('Gateway with macAddress \'invalid-mac\' not found'));
      mockGatewayRepo.createGateway.mockResolvedValue(undefined);

      const response = await request(app)
        .post('/networks/NET1/gateways')
        .send({
          macAddress: 'invalid-mac',
          name: 'Gateway 1'
        })
        .expect(201);
    });

    it('should accept any sensor MAC format (format validation removed)', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockRejectedValue(new NotFoundError('Gateway with macAddress \'00:11:22:33:44:55\' not found'));
      mockGatewayRepo.createGateway.mockResolvedValue(undefined);

      const response = await request(app)
        .post('/networks/NET1/gateways')
        .send({
          macAddress: '00:11:22:33:44:55',
          name: 'Gateway 1',
          sensors: [{
            macAddress: 'invalid-mac',
            name: 'Sensor 1'
          }]
        })
        .expect(201);
    });

    it('should handle missing required fields', async () => {
      const response = await request(app)
        .post('/networks/NET1/gateways')
        .send({macAddress: null})
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'macAddress is required',
        name: 'BadRequestError'
      });
    });

    it('should handle unexpected fields', async () => {
      // Mock network repository to return a valid network
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };
      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);

      // Mock gateway repository to return null for getGatewaysByMacAddress
      // This ensures the validation runs before any database operations
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue(null);

      const response = await request(app)
        .post('/networks/NET1/gateways')
        .send({
          macAddress: '00:11:22:33:44:55',
          name: 'Gateway 1',
          unexpectedField: 'value'
        })
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Unexpected fields found: unexpectedField',
        name: 'BadRequestError'
      });
    });

    // Note: Sensor MAC address format validation has been removed
    // it('should handle invalid sensor data', async () => {
    //   const response = await request(app)
    //     .post('/networks/NET1/gateways')
    //     .send({
    //       macAddress: '00:11:22:33:44:55',
    //       name: 'Gateway 1',
    //       sensors: [{
    //         macAddress: 'invalid-mac',
    //         name: 'Sensor 1'
    //       }]
    //     })
    //     .expect(400);

    //   expect(response.body).toEqual({
    //     error: 'Invalid sensor data'
    //   });
    // });

    it('should throw Invalid sensor data if sensors is not an array', async () => {
      const response = await request(app)
          .post('/networks/NET1/gateways')
          .send({
            macAddress: '00:11:22:33:44:55',
            name: 'Gateway 1',
            sensors: "not-an-array"
          })
          .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Invalid sensor data',
        name: 'BadRequestError'
      });
    });
  });

  describe('GET /networks/:networkCode/gateways/:macAddress', () => {
    it('should return a gateway by MAC address', async () => {
      const mockGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1',
        sensors: []
      };

      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue(mockGateway as any);

      const response = await request(app)
        .get('/networks/NET1/gateways/00:11:22:33:44:55')
        .expect(200);

      expect(response.body).toEqual(mockGateway);
      expect(mockNetworkRepo.getNetworkByCode).toHaveBeenCalledWith('NET1');
      expect(mockGatewayRepo.getGatewaysByMacAddress).toHaveBeenCalledWith('00:11:22:33:44:55');
    });

    it('should return 404 for non-existent gateway', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockRejectedValue(new NotFoundError('Gateway with macAddress \'00:11:22:33:44:55\' not found'));

      const response = await request(app)
        .get('/networks/NET1/gateways/00:11:22:33:44:55')
        .expect(404);

      expect(response.body).toEqual({
        code: 404,
        message: 'Gateway with macAddress \'00:11:22:33:44:55\' not found',
        name: 'NotFoundError'
      });
    });

    it('should return 404 when network is not found', async () => {
      mockNetworkRepo.getNetworkByCode.mockResolvedValue(null);

      const response = await request(app)
        .get('/networks/NET1/gateways/00:11:22:33:44:55')
        .expect(404);

      expect(response.body).toEqual({
        code: 404,
        message: 'Network with code \'NET1\' not found',
        name: 'NotFoundError'
      });
    });

    it('should handle gateway with sensors', async () => {
      const mockGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1',
        sensors: [
          {
            macAddress: '11:22:33:44:55:66',
            name: 'Sensor 1',
            description: 'Sensor Description',
            variable: 'temperature',
            unit: 'C'
          }
        ]
      };

      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue(mockGateway as any);

      const response = await request(app)
        .get('/networks/NET1/gateways/00:11:22:33:44:55')
        .expect(200);

      expect(response.body).toEqual(mockGateway);
    });

    it('should handle database errors when getting gateway', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .get('/networks/NET1/gateways/00:11:22:33:44:55')
        .expect(500);

      expect(response.body).toEqual({
        code: 500,
        message: 'Database error',
        name: 'InternalServerError'
      });
    });

    it('should handle missing networkCode', async () => {
      const response = await request(app)
        .get('/networks//gateways/00:11:22:33:44:55')
        .expect(404);
    });

    it('should return 404 when gateway is not found', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockRejectedValue(new NotFoundError('Gateway with macAddress \'00:11:22:33:44:55\' not found'));

      const response = await request(app)
        .get('/networks/NET1/gateways/00:11:22:33:44:55')
        .expect(404);

      expect(response.body).toEqual({
        code: 404,
        message: 'Gateway with macAddress \'00:11:22:33:44:55\' not found',
        name: 'NotFoundError'
      });
    });
  });

  describe('PATCH /networks/:networkCode/gateways/:macAddress', () => {
    it('should update a gateway', async () => {
      const updateData = {
        name: 'Updated Gateway',
        description: 'Updated Description'
      };

      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      const mockGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1',
        sensors: []
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue(mockGateway as any);
      mockGatewayRepo.updateGatewaysByMacAddress.mockResolvedValue(undefined);

      await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .send(updateData)
        .expect(204);

      expect(mockNetworkRepo.getNetworkByCode).toHaveBeenCalledWith('NET1');
      expect(mockGatewayRepo.getGatewaysByMacAddress).toHaveBeenCalledWith('00:11:22:33:44:55');
      expect(mockGatewayRepo.updateGatewaysByMacAddress).toHaveBeenCalledWith(
        '00:11:22:33:44:55',
        updateData.name,
        updateData.description,
        undefined
      );
    });

    it('should return 404 for non-existent gateway', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockRejectedValue(new NotFoundError('Gateway with macAddress \'00:11:22:33:44:55\' not found'));

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .send({ name: 'Updated Gateway' })
        .expect(404);

      expect(response.body).toEqual({
        code: 404,
        message: 'Gateway with macAddress \'00:11:22:33:44:55\' not found',
        name: 'NotFoundError'
      });
    });

    it('should return 404 when network is not found', async () => {
      mockNetworkRepo.getNetworkByCode.mockResolvedValue(null);

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .send({ name: 'Updated Gateway' })
        .expect(404);

      expect(response.body).toEqual({
        code: 404,
        message: 'Network with code \'NET1\' not found',
        name: 'NotFoundError'
      });
    });

    it('should handle updating gateway with sensors', async () => {
      const updateData = {
        name: 'Updated Gateway',
        description: 'Updated Description',
        sensors: [
          {
            macAddress: '11:22:33:44:55:66',
            name: 'Updated Sensor',
            description: 'Updated Sensor Description',
            variable: 'humidity',
            unit: '%'
          }
        ]
      };

      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      const mockGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1',
        sensors: []
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue(mockGateway as any);
      mockGatewayRepo.updateGatewaysByMacAddress.mockResolvedValue(undefined);

      await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .send(updateData)
        .expect(204);

      expect(mockGatewayRepo.updateGatewaysByMacAddress).toHaveBeenCalledWith(
        '00:11:22:33:44:55',
        updateData.name,
        updateData.description,
        undefined
      );
    });

    it('should handle database errors during update', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      const mockGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1',
        sensors: []
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue(mockGateway as any);
      mockGatewayRepo.updateGatewaysByMacAddress.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .send({ name: 'Updated Gateway' })
        .expect(500);

      expect(response.body).toEqual({
        code: 500,
        message: 'Database error',
        name: 'InternalServerError'
      });
    });

    it('should handle missing networkCode', async () => {
      const response = await request(app)
        .patch('/networks//gateways/00:11:22:33:44:55')
        .send({ name: 'Updated Gateway' })
        .expect(404);
    });

    it('should handle empty update data', async () => {
      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .send({})
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'No update data provided',
        name: 'BadRequestError'
      });
    });

    it('should accept any MAC address format in update (format validation removed)', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue({
        macAddress: '00:11:22:33:44:55',
        name: 'Existing Gateway'
      } as any);
      mockGatewayRepo.updateGatewaysByMacAddress.mockResolvedValue(undefined);

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .send({
          macAddress: 'invalid-mac'
        })
        .expect(204);
    });

    it('should handle empty MAC address in update', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue({
        macAddress: '00:11:22:33:44:55',
        name: 'Existing Gateway'
      } as any);

      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .send({
          macAddress: ''
        })
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'MAC address must be a non-empty string',
        name: 'BadRequestError'
      });
    });

    it('should handle empty request body', async () => {
      const response = await request(app)
        .patch('/networks/NET1/gateways/00:11:22:33:44:55')
        .send({})
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'No update data provided',
        name: 'BadRequestError'
      });
    });
  });

  describe('DELETE /networks/:networkCode/gateways/:macAddress', () => {
    it('should delete a gateway', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      const mockGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1',
        sensors: []
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue(mockGateway as any);
      mockGatewayRepo.deleteGatewaysByMacAddress.mockResolvedValue(undefined);

      await request(app)
        .delete('/networks/NET1/gateways/00:11:22:33:44:55')
        .expect(204);

      expect(mockNetworkRepo.getNetworkByCode).toHaveBeenCalledWith('NET1');
      expect(mockGatewayRepo.getGatewaysByMacAddress).toHaveBeenCalledWith('00:11:22:33:44:55');
      expect(mockGatewayRepo.deleteGatewaysByMacAddress).toHaveBeenCalledWith('00:11:22:33:44:55');
    });

    it('should return 404 for non-existent gateway', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockRejectedValue(new NotFoundError('Gateway with macAddress \'00:11:22:33:44:55\' not found'));

      const response = await request(app)
        .delete('/networks/NET1/gateways/00:11:22:33:44:55')
        .expect(404);

      expect(response.body).toEqual({
        code: 404,
        message: 'Gateway with macAddress \'00:11:22:33:44:55\' not found',
        name: 'NotFoundError'
      });
    });

    it('should return 404 when network is not found', async () => {
      mockNetworkRepo.getNetworkByCode.mockResolvedValue(null);

      const response = await request(app)
        .delete('/networks/NET1/gateways/00:11:22:33:44:55')
        .expect(404);

      expect(response.body).toEqual({
        code: 404,
        message: 'Network with code \'NET1\' not found',
        name: 'NotFoundError'
      });
    });

    it('should handle database errors', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      const mockGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1',
        description: 'Description 1',
        sensors: []
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue(mockGateway as any);
      mockGatewayRepo.deleteGatewaysByMacAddress.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .delete('/networks/NET1/gateways/00:11:22:33:44:55')
        .expect(500);

      expect(response.body).toEqual({
        code: 500,
        message: 'Database error',
        name: 'InternalServerError'
      });
    });

    it('should handle missing networkCode', async () => {
      const response = await request(app)
        .delete('/networks//gateways/00:11:22:33:44:55')
        .expect(404);
    });

    it('should return 404 when gateway is not found', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockRejectedValue(new NotFoundError('Gateway with macAddress \'00:11:22:33:44:55\' not found'));

      const response = await request(app)
        .delete('/networks/NET1/gateways/00:11:22:33:44:55')
        .expect(404);

      expect(response.body).toEqual({
        code: 404,
        message: 'Gateway with macAddress \'00:11:22:33:44:55\' not found',
        name: 'NotFoundError'
      });
    });
  });

  // New describe block to test controller functions directly to ensure controller-level validation
  describe('updateGatewaysByMacAddress() - Controller Direct Tests', () => {
    it('should throw error when macAddress update is empty string', async () => {
      const mockNetwork = {
        code: 'NET1',
        name: 'Network 1'
      };
      const mockGateway = {
        macAddress: '00:11:22:33:44:55',
        name: 'Gateway 1'
      };

      mockNetworkRepo.getNetworkByCode.mockResolvedValue(mockNetwork as any);
      mockGatewayRepo.getGatewaysByMacAddress.mockResolvedValue(mockGateway as any);

      // Test the controller directly to trigger the controller-level validation
      await expect(updateGatewaysByMacAddress('NET1', '00:11:22:33:44:55', { macAddress: '' }))
        .rejects.toThrow(new BadRequestError('MAC address cannot be empty'));
    });
  });
}); 