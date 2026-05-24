// Mock the SensorRepository before any imports
const mockSensorRepoInstance = {
  getSensorsByGatewayMac: jest.fn(),
  deleteSensor: jest.fn()
};

jest.mock('@repositories/SensorRepository', () => ({
  SensorRepository: jest.fn().mockImplementation(() => mockSensorRepoInstance)
}));

import request from 'supertest';
import express from 'express';
import sensorRoutes from '../../../src/routes/sensorRoutes';
import { UserType } from '@models/UserType';
import * as sensorController from '@controllers/sensorController';
import { BadRequestError } from '@models/errors/BadRequestError';
import { ConflictError } from '@models/errors/ConflictError';
import AppError from '@models/errors/AppError';
import { SensorRepository } from '@repositories/SensorRepository';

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

// Mock the sensor controller
jest.mock('@controllers/sensorController');

describe('Sensor Routes', () => {
  let app: express.Application;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    app = express();
    app.use(express.json());
    app.use('/networks/:networkCode/gateways/:gatewayMac/sensors', sensorRoutes);
    // Add error handling middleware
    app.use((err: any, req: any, res: any, next: any) => {
      if (err instanceof BadRequestError) {
        res.status(400).json({
          code: 400,
          message: err.message,
          name: 'BadRequestError'
        });
      } else if (err instanceof ConflictError) {
        res.status(409).json({
          code: 409,
          message: err.message,
          name: 'ConflictError'
        });
      } else if (err instanceof AppError) {
        res.status(err.status).json({
          code: err.status,
          message: err.message,
          name: err.name
        });
      } else {
        res.status(500).json({ 
          code: 500,
          message: err.message,
          name: 'InternalServerError'
        });
      }
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Middleware validation', () => {
    it('should return 400 when networkCode is missing', async () => {
      const response = await request(app)
        .get('/networks/ /gateways/GW1/sensors')
        .set('x-user-type', UserType.Viewer)
        .expect(400);

      expect(response.body).toEqual({ 
        error: 'networkCode is required'
      });
    });

    it('should return 400 when gatewayMac is missing', async () => {
      const response = await request(app)
        .get('/networks/NET1/gateways/ /sensors')
        .set('x-user-type', UserType.Viewer)
        .expect(400);

      expect(response.body).toEqual({ 
        error: 'gatewayMac is required'
      });
    });
  });

  describe('GET /networks/:networkCode/gateways/:gatewayMac/sensors', () => {
    it('should return all sensors for a gateway', async () => {
      const mockSensors = [
        { macAddress: '00:11:22:33:44:55', name: 'Sensor 1', description: 'Description 1', variable: 'temp', unit: 'C' },
        { macAddress: 'AA:BB:CC:DD:EE:FF', name: 'Sensor 2', description: 'Description 2', variable: 'humidity', unit: '%' }
      ];

      (sensorController.getSensorsByGatewayMac as jest.Mock).mockResolvedValue(mockSensors);

      const response = await request(app)
        .get('/networks/NET1/gateways/GW1/sensors')
        .set('x-user-type', UserType.Viewer)
        .expect(200);

      expect(response.body).toEqual(mockSensors);
      expect(sensorController.getSensorsByGatewayMac).toHaveBeenCalledWith('NET1', 'GW1');
    });

    it('should handle errors when getting all sensors', async () => {
      const error = new Error('Failed to get sensors');
      (sensorController.getSensorsByGatewayMac as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .get('/networks/NET1/gateways/GW1/sensors')
        .set('x-user-type', UserType.Viewer)
        .expect(500);

      expect(response.body).toEqual({ 
        code: 500, 
        message: 'Failed to get sensors',
        name: 'InternalServerError' 
      });
    });
  });

  describe('POST /networks/:networkCode/gateways/:gatewayMac/sensors', () => {
    it('should create a new sensor (Admin)', async () => {
      const newSensor = {
        macAddress: '00:11:22:33:44:55',
        name: 'Temperature Sensor',
        description: 'External temperature sensor',
        variable: 'temperature',
        unit: 'C'
      };

      (sensorController.createSensor as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .post('/networks/NET1/gateways/GW1/sensors')
        .set('x-user-type', UserType.Admin)
        .send(newSensor)
        .expect(201);

      expect(sensorController.createSensor).toHaveBeenCalledWith(
        newSensor.macAddress,
        newSensor.name,
        newSensor.description,
        newSensor.variable,
        newSensor.unit,
        'NET1',
        'GW1'
      );
    });

    it('should create a new sensor (Operator)', async () => {
      const newSensor = {
        macAddress: '00:11:22:33:44:55',
        name: 'Temperature Sensor',
        description: 'External temperature sensor',
        variable: 'temperature',
        unit: 'C'
      };

      (sensorController.createSensor as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .post('/networks/NET1/gateways/GW1/sensors')
        .set('x-user-type', UserType.Operator)
        .send(newSensor)
        .expect(201);

      expect(sensorController.createSensor).toHaveBeenCalledWith(
        newSensor.macAddress,
        newSensor.name,
        newSensor.description,
        newSensor.variable,
        newSensor.unit,
        'NET1',
        'GW1'
      );
    });

    it('should create sensor with default values for optional fields', async () => {
      const newSensor = {
        macAddress: '00:11:22:33:44:55'
      };

      (sensorController.createSensor as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .post('/networks/NET1/gateways/GW1/sensors')
        .set('x-user-type', UserType.Admin)
        .send(newSensor)
        .expect(201);

      expect(sensorController.createSensor).toHaveBeenCalledWith(
        newSensor.macAddress,
        '',  // default name
        '',  // default description
        '',  // default variable
        '',  // default unit
        'NET1',
        'GW1'
      );
    });

    it('should return 403 for unauthorized user type', async () => {
      const newSensor = {
        macAddress: '00:11:22:33:44:55',
        name: 'Temperature Sensor'
      };

      const response = await request(app)
        .post('/networks/NET1/gateways/GW1/sensors')
        .set('x-user-type', UserType.Viewer)
        .send(newSensor)
        .expect(403);

      expect(response.body).toEqual({
        code: 403,
        message: 'Insufficient rights',
        name: 'Error'
      });
    });

    it('should return 400 for missing MAC address', async () => {
      const newSensor = {
        name: 'Temperature Sensor',
        description: 'External temperature sensor'
      };

      const response = await request(app)
        .post('/networks/NET1/gateways/GW1/sensors')
        .set('x-user-type', UserType.Admin)
        .send(newSensor)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'MAC address cannot be empty',
        name: 'BadRequestError'
      });
    });

    it('should return 400 for empty MAC address', async () => {
      const newSensor = {
        macAddress: '',
        name: 'Temperature Sensor',
        description: 'External temperature sensor',
        variable: 'temperature',
        unit: 'C'
      };

      (sensorController.createSensor as jest.Mock).mockRejectedValue(new BadRequestError('MAC address cannot be empty'));

      const response = await request(app)
        .post('/networks/NET1/gateways/GW1/sensors')
        .set('x-user-type', UserType.Admin)
        .send(newSensor)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'MAC address cannot be empty',
        name: 'BadRequestError'
      });
    });

    it('should return 409 for MAC address with spaces', async () => {
      const newSensor = {
        macAddress: '00 11 22 33 44 55',
        name: 'Temperature Sensor',
        description: 'External temperature sensor',
        variable: 'temperature',
        unit: 'C'
      };

      (sensorController.createSensor as jest.Mock).mockRejectedValue(new ConflictError('MAC address cannot contain spaces'));

      const response = await request(app)
        .post('/networks/NET1/gateways/GW1/sensors')
        .set('x-user-type', UserType.Admin)
        .send(newSensor)
        .expect(409);

      expect(response.body).toEqual({
        code: 409,
        message: 'MAC address cannot contain spaces',
        name: 'ConflictError'
      });
    });
  });

  describe('Method Not Allowed on base route', () => {
    it('should return 405 for DELETE on base route', async () => {
      const response = await request(app)
        .delete('/networks/NET1/gateways/GW1/sensors')
        .set('x-user-type', UserType.Admin)
        .expect(405);

      expect(response.body).toEqual({
        error: 'Method Not Allowed',
        message: 'DELETE method is not allowed on this endpoint'
      });
    });

    it('should return 405 for PATCH on base route', async () => {
      const response = await request(app)
        .patch('/networks/NET1/gateways/GW1/sensors')
        .set('x-user-type', UserType.Admin)
        .send({ name: 'test' })
        .expect(405);

      expect(response.body).toEqual({
        error: 'Method Not Allowed',
        message: 'PATCH method is not allowed on this endpoint'
      });
    });
  });

  describe('GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac', () => {
    it('should return a specific sensor', async () => {
      const mockSensor = {
        macAddress: '00:11:22:33:44:55',
        name: 'Temperature Sensor',
        description: 'External temperature sensor',
        variable: 'temperature',
        unit: 'C'
      };

      (sensorController.getSensorByMac as jest.Mock).mockResolvedValue(mockSensor);

      const response = await request(app)
        .get('/networks/NET1/gateways/GW1/sensors/00:11:22:33:44:55')
        .set('x-user-type', UserType.Viewer)
        .expect(200);

      expect(response.body).toEqual(mockSensor);
      expect(sensorController.getSensorByMac).toHaveBeenCalledWith('NET1', 'GW1', '00:11:22:33:44:55');
    });

    it('should handle errors when getting a specific sensor', async () => {
      const error = new Error('Sensor not found');
      (sensorController.getSensorByMac as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .get('/networks/NET1/gateways/GW1/sensors/00:11:22:33:44:55')
        .set('x-user-type', UserType.Viewer)
        .expect(500);

      expect(response.body).toEqual({ 
        code: 500,
        message: 'Sensor not found',
        name: 'InternalServerError'
      });
    });
  });

  describe('PATCH /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac', () => {
    it('should update a sensor (Admin)', async () => {
      const updatedSensor = {
        name: 'Updated Temperature Sensor',
        description: 'Updated description',
        variable: 'temperature',
        unit: 'C'
      };

      (sensorController.updateSensor as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .patch('/networks/NET1/gateways/GW1/sensors/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedSensor)
        .expect(204);

      expect(sensorController.updateSensor).toHaveBeenCalledWith(
        'NET1',
        'GW1',
        '00:11:22:33:44:55',
        updatedSensor
      );
    });

    it('should return 403 for unauthorized user type', async () => {
      const updatedSensor = {
        name: 'Updated Temperature Sensor',
        description: 'Updated description'
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/GW1/sensors/00:11:22:33:44:55')
        .set('x-user-type', UserType.Viewer)
        .send(updatedSensor)
        .expect(403);

      expect(response.body).toEqual({
        code: 403,
        message: 'Insufficient rights',
        name: 'Error'
      });
    });

    it('should return 400 for unexpected fields', async () => {
      const updatedSensor = {
        name: 'Updated Temperature Sensor',
        unexpected: 'field'
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/GW1/sensors/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedSensor)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'Unexpected fields found: unexpected',
        name: 'Error'
      });
    });

    it('should return 400 for empty MAC address in update', async () => {
      const updatedSensor = {
        macAddress: '',
        name: 'Updated Temperature Sensor'
      };

      const response = await request(app)
        .patch('/networks/NET1/gateways/GW1/sensors/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send(updatedSensor)
        .expect(400);

      expect(response.body).toEqual({
        code: 400,
        message: 'MAC address cannot be empty',
        name: 'Error'
      });
    });

    it('should return 204 for empty request body', async () => {
      await request(app)
        .patch('/networks/NET1/gateways/GW1/sensors/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .send({})
        .expect(204);
    });
  });

  describe('DELETE /networks/:networkCode/gateways/:gatewayMac/sensors/empty', () => {
    it('should delete sensor with empty MAC address when found', async () => {
      const mockSensors = [
        { macAddress: '00:11:22:33:44:55', name: 'Sensor 1' },
        { macAddress: '', name: 'Empty MAC Sensor' }  // Sensor with empty MAC
      ];

      mockSensorRepoInstance.getSensorsByGatewayMac.mockResolvedValue(mockSensors);
      mockSensorRepoInstance.deleteSensor.mockResolvedValue(undefined);

      await request(app)
        .delete('/networks/NET1/gateways/GW1/sensors/empty')
        .set('x-user-type', UserType.Admin)
        .expect(204);

      expect(mockSensorRepoInstance.getSensorsByGatewayMac).toHaveBeenCalledWith('GW1');
      expect(mockSensorRepoInstance.deleteSensor).toHaveBeenCalledWith('');
    });

    it('should return 204 when no sensor with empty MAC is found', async () => {
      const mockSensors = [
        { macAddress: '00:11:22:33:44:55', name: 'Sensor 1' },
        { macAddress: '11:22:33:44:55:66', name: 'Sensor 2' }
      ];

      mockSensorRepoInstance.getSensorsByGatewayMac.mockResolvedValue(mockSensors);

      await request(app)
        .delete('/networks/NET1/gateways/GW1/sensors/empty')
        .set('x-user-type', UserType.Admin)
        .expect(204);

      expect(mockSensorRepoInstance.getSensorsByGatewayMac).toHaveBeenCalledWith('GW1');
      expect(mockSensorRepoInstance.deleteSensor).not.toHaveBeenCalled();
    });

    it('should return 403 for unauthorized user type', async () => {
      const response = await request(app)
        .delete('/networks/NET1/gateways/GW1/sensors/empty')
        .set('x-user-type', UserType.Viewer)
        .expect(403);

      expect(response.body).toEqual({
        code: 403,
        message: 'Insufficient rights',
        name: 'Error'
      });
    });

    it('should handle errors when deleting empty MAC sensor', async () => {
      const error = new Error('Failed to get sensors');
      mockSensorRepoInstance.getSensorsByGatewayMac.mockRejectedValue(error);

      const response = await request(app)
        .delete('/networks/NET1/gateways/GW1/sensors/empty')
        .set('x-user-type', UserType.Admin)
        .expect(500);

      expect(response.body).toEqual({ 
        code: 500,
        message: 'Failed to get sensors',
        name: 'InternalServerError'
      });
    });
  });

  describe('DELETE /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac', () => {
    it('should delete a sensor (Admin)', async () => {
      (sensorController.deleteSensor as jest.Mock).mockResolvedValue(undefined);

      await request(app)
        .delete('/networks/NET1/gateways/GW1/sensors/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .expect(204);

      expect(sensorController.deleteSensor).toHaveBeenCalledWith('NET1', 'GW1', '00:11:22:33:44:55');
    });

    it('should return 403 for unauthorized user type', async () => {
      const response = await request(app)
        .delete('/networks/NET1/gateways/GW1/sensors/00:11:22:33:44:55')
        .set('x-user-type', UserType.Viewer)
        .expect(403);

      expect(response.body).toEqual({
        code: 403,
        message: 'Insufficient rights',
        name: 'Error'
      });
    });

    it('should handle errors when deleting a sensor', async () => {
      const error = new Error('Failed to delete sensor');
      (sensorController.deleteSensor as jest.Mock).mockRejectedValue(error);

      const response = await request(app)
        .delete('/networks/NET1/gateways/GW1/sensors/00:11:22:33:44:55')
        .set('x-user-type', UserType.Admin)
        .expect(500);

      expect(response.body).toEqual({ 
        code: 500,
        message: 'Failed to delete sensor',
        name: 'InternalServerError'
      });
    });
  });
}); 