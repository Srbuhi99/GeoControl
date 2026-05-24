import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SensorRepository } from '@repositories/SensorRepository';
import { GatewayRepository } from '@repositories/GatewayRepository';
import { NetworkRepository } from '@repositories/NetworkRepository';
import { SensorDAO } from '@dao/SensorDAO';
import { GatewayDAO } from '@dao/GatewayDAO';
import { NetworkDAO } from '@dao/NetworkDAO';
import * as sensorController from '@controllers/sensorController';
import { ConflictError } from '@errors/ConflictError';
import { BadRequestError } from '@errors/BadRequestError';
import { NotFoundError } from '@errors/NotFoundError';

// Mock the repositories
jest.mock('@repositories/SensorRepository');
jest.mock('@repositories/GatewayRepository');
jest.mock('@repositories/NetworkRepository');

describe('Sensor Controller Integration Tests', () => {
  let mockSensorRepository: jest.Mocked<SensorRepository>;
  let mockGatewayRepository: jest.Mocked<GatewayRepository>;
  let mockNetworkRepository: jest.Mocked<NetworkRepository>;

  const mockNetwork: NetworkDAO = {
    code: 'NET1',
    name: 'Test Network',
    description: 'Test Network Description',
    gateways: []
  };

  const mockGateway: GatewayDAO = {
    macAddress: '00:11:22:33:44:55',
    name: 'Test Gateway',
    description: 'Test Gateway Description',
    sensors: [],
    networkCode: 'NET1',
    network: mockNetwork
  };

  const mockSensor: SensorDAO = {
    macAddress: '11:22:33:44:55:66',
    name: 'Test Sensor',
    description: 'Test Sensor Description',
    variable: 'temperature',
    unit: 'C',
    gateway: mockGateway,
    gatewayMac: mockGateway.macAddress,
    measurements: []
  };

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create mock instances
    mockSensorRepository = {
      createSensor: jest.fn(),
      getSensorByMacAddress: jest.fn(),
      getSensorsByGatewayMac: jest.fn(),
      deleteSensor: jest.fn(),
      updateSensor: jest.fn()
    } as unknown as jest.Mocked<SensorRepository>;

    mockGatewayRepository = {
      getGatewaysByMacAddress: jest.fn()
    } as unknown as jest.Mocked<GatewayRepository>;

    mockNetworkRepository = {
      getNetworkByCode: jest.fn()
    } as unknown as jest.Mocked<NetworkRepository>;
    
    // Mock the constructors
    (SensorRepository as jest.Mock).mockImplementation(() => mockSensorRepository);
    (GatewayRepository as jest.Mock).mockImplementation(() => mockGatewayRepository);
    (NetworkRepository as jest.Mock).mockImplementation(() => mockNetworkRepository);
  });

  describe('createSensor', () => {
    it('should create a sensor successfully', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.createSensor.mockResolvedValue(undefined);

      await sensorController.createSensor(
        mockSensor.macAddress,
        mockSensor.name,
        mockSensor.description,
        mockSensor.variable,
        mockSensor.unit,
        mockNetwork.code,
        mockGateway.macAddress
      );

      expect(mockNetworkRepository.getNetworkByCode).toHaveBeenCalledWith(mockNetwork.code);
      expect(mockGatewayRepository.getGatewaysByMacAddress).toHaveBeenCalledWith(mockGateway.macAddress);
      expect(mockSensorRepository.createSensor).toHaveBeenCalledWith(
        mockSensor.macAddress,
        mockSensor.name,
        mockSensor.description,
        mockSensor.variable,
        mockSensor.unit,
        mockGateway
      );
    });

    it('should throw NotFoundError when network is not found', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(null);

      await expect(sensorController.createSensor(
        mockSensor.macAddress,
        mockSensor.name,
        mockSensor.description,
        mockSensor.variable,
        mockSensor.unit,
        'INVALID_NET',
        mockGateway.macAddress
      )).rejects.toThrow(new NotFoundError("Network with code 'INVALID_NET' not found"));

      expect(mockNetworkRepository.getNetworkByCode).toHaveBeenCalledWith('INVALID_NET');
      expect(mockGatewayRepository.getGatewaysByMacAddress).not.toHaveBeenCalled();
      expect(mockSensorRepository.createSensor).not.toHaveBeenCalled();
    });

    it('should handle database errors during sensor creation', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.createSensor.mockRejectedValue(new Error('Database error'));

      await expect(sensorController.createSensor(
        mockSensor.macAddress,
        mockSensor.name,
        mockSensor.description,
        mockSensor.variable,
        mockSensor.unit,
        mockNetwork.code,
        mockGateway.macAddress
      )).rejects.toThrow('Database error');
    });
  });

  describe('getSensorByMac', () => {
    it('should return a sensor by MAC address', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.getSensorByMacAddress.mockResolvedValue(mockSensor);

      const result = await sensorController.getSensorByMac(mockNetwork.code, mockGateway.macAddress, mockSensor.macAddress);

      expect(result).toEqual(mockSensor);
      expect(mockNetworkRepository.getNetworkByCode).toHaveBeenCalledWith(mockNetwork.code);
      expect(mockGatewayRepository.getGatewaysByMacAddress).toHaveBeenCalledWith(mockGateway.macAddress);
      expect(mockSensorRepository.getSensorByMacAddress).toHaveBeenCalledWith(mockSensor.macAddress);
    });

    it('should throw NotFoundError when network is not found', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(null);

      await expect(sensorController.getSensorByMac('INVALID_NET', mockGateway.macAddress, mockSensor.macAddress))
        .rejects.toThrow(new NotFoundError("Network with code 'INVALID_NET' not found"));

      expect(mockNetworkRepository.getNetworkByCode).toHaveBeenCalledWith('INVALID_NET');
      expect(mockGatewayRepository.getGatewaysByMacAddress).not.toHaveBeenCalled();
      expect(mockSensorRepository.getSensorByMacAddress).not.toHaveBeenCalled();
    });

    it('should return null when sensor is not found', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.getSensorByMacAddress.mockResolvedValue(null);

      const result = await sensorController.getSensorByMac(mockNetwork.code, mockGateway.macAddress, mockSensor.macAddress);

      expect(result).toBeNull();
      expect(mockSensorRepository.getSensorByMacAddress).toHaveBeenCalledWith(mockSensor.macAddress);
    });

    it('should handle database errors', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.getSensorByMacAddress.mockRejectedValue(new Error('Database error'));

      await expect(sensorController.getSensorByMac(mockNetwork.code, mockGateway.macAddress, mockSensor.macAddress))
        .rejects.toThrow('Database error');
    });
  });

  describe('getSensorsByGatewayMac', () => {
    it('should return all sensors for a gateway', async () => {
      const mockSensors = [mockSensor];
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.getSensorsByGatewayMac.mockResolvedValue(mockSensors);

      const result = await sensorController.getSensorsByGatewayMac(mockNetwork.code, mockGateway.macAddress);

      expect(result).toEqual(mockSensors);
      expect(mockNetworkRepository.getNetworkByCode).toHaveBeenCalledWith(mockNetwork.code);
      expect(mockGatewayRepository.getGatewaysByMacAddress).toHaveBeenCalledWith(mockGateway.macAddress);
      expect(mockSensorRepository.getSensorsByGatewayMac).toHaveBeenCalledWith(mockGateway.macAddress);
    });

    it('should throw NotFoundError when network is not found', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(null);

      await expect(sensorController.getSensorsByGatewayMac('INVALID_NET', mockGateway.macAddress))
        .rejects.toThrow(new NotFoundError("Network with code 'INVALID_NET' not found"));

      expect(mockNetworkRepository.getNetworkByCode).toHaveBeenCalledWith('INVALID_NET');
      expect(mockGatewayRepository.getGatewaysByMacAddress).not.toHaveBeenCalled();
      expect(mockSensorRepository.getSensorsByGatewayMac).not.toHaveBeenCalled();
    });

    it('should return empty array when no sensors found', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.getSensorsByGatewayMac.mockResolvedValue([]);

      const result = await sensorController.getSensorsByGatewayMac(mockNetwork.code, mockGateway.macAddress);

      expect(result).toEqual([]);
      expect(mockSensorRepository.getSensorsByGatewayMac).toHaveBeenCalledWith(mockGateway.macAddress);
    });

    it('should handle database errors', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.getSensorsByGatewayMac.mockRejectedValue(new Error('Database error'));

      await expect(sensorController.getSensorsByGatewayMac(mockNetwork.code, mockGateway.macAddress))
        .rejects.toThrow('Database error');
    });
  });

  describe('deleteSensor', () => {
    it('should delete a sensor successfully', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.deleteSensor.mockResolvedValue(undefined);

      await sensorController.deleteSensor(mockNetwork.code, mockGateway.macAddress, mockSensor.macAddress);

      expect(mockNetworkRepository.getNetworkByCode).toHaveBeenCalledWith(mockNetwork.code);
      expect(mockGatewayRepository.getGatewaysByMacAddress).toHaveBeenCalledWith(mockGateway.macAddress);
      expect(mockSensorRepository.deleteSensor).toHaveBeenCalledWith(mockSensor.macAddress);
    });

    it('should throw NotFoundError when network is not found', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(null);

      await expect(sensorController.deleteSensor('INVALID_NET', mockGateway.macAddress, mockSensor.macAddress))
        .rejects.toThrow(new NotFoundError("Network with code 'INVALID_NET' not found"));

      expect(mockNetworkRepository.getNetworkByCode).toHaveBeenCalledWith('INVALID_NET');
      expect(mockGatewayRepository.getGatewaysByMacAddress).not.toHaveBeenCalled();
      expect(mockSensorRepository.deleteSensor).not.toHaveBeenCalled();
    });

    it('should handle database errors during deletion', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.deleteSensor.mockRejectedValue(new Error('Database error'));

      await expect(sensorController.deleteSensor(mockNetwork.code, mockGateway.macAddress, mockSensor.macAddress))
        .rejects.toThrow('Database error');
    });
  });

  describe('updateSensor', () => {
    it('should update a sensor successfully', async () => {
      const updates = {
        name: 'Updated Sensor',
        description: 'Updated Description'
      };

      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.updateSensor.mockResolvedValue(undefined);

      await sensorController.updateSensor(mockNetwork.code, mockGateway.macAddress, mockSensor.macAddress, updates);

      expect(mockNetworkRepository.getNetworkByCode).toHaveBeenCalledWith(mockNetwork.code);
      expect(mockGatewayRepository.getGatewaysByMacAddress).toHaveBeenCalledWith(mockGateway.macAddress);
      expect(mockSensorRepository.updateSensor).toHaveBeenCalledWith(
        mockSensor.macAddress,
        updates.name,
        updates.description,
        undefined,
        undefined,
        undefined
      );
    });

    it('should throw NotFoundError when network is not found', async () => {
      const updates = { name: 'Updated Sensor' };
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(null);

      await expect(sensorController.updateSensor('INVALID_NET', mockGateway.macAddress, mockSensor.macAddress, updates))
        .rejects.toThrow(new NotFoundError("Network with code 'INVALID_NET' not found"));

      expect(mockNetworkRepository.getNetworkByCode).toHaveBeenCalledWith('INVALID_NET');
      expect(mockGatewayRepository.getGatewaysByMacAddress).not.toHaveBeenCalled();
      expect(mockSensorRepository.updateSensor).not.toHaveBeenCalled();
    });

    it('should throw error when MAC address is empty', async () => {
      const updates = {
        macAddress: ''
      };

      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);

      await expect(sensorController.updateSensor(mockNetwork.code, mockGateway.macAddress, mockSensor.macAddress, updates))
        .rejects.toThrow(BadRequestError);
    });

    it('should handle database errors during update', async () => {
      const updates = {
        name: 'Updated Sensor'
      };

      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.updateSensor.mockRejectedValue(new Error('Database error'));

      await expect(sensorController.updateSensor(mockNetwork.code, mockGateway.macAddress, mockSensor.macAddress, updates))
        .rejects.toThrow('Database error');
    });

    it('should update all fields when provided', async () => {
      const updates = {
        name: 'Updated Sensor',
        description: 'Updated Description',
        variable: 'humidity',
        unit: '%',
        macAddress: '22:33:44:55:66:77'
      };

      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);
      mockGatewayRepository.getGatewaysByMacAddress.mockResolvedValue(mockGateway);
      mockSensorRepository.updateSensor.mockResolvedValue(undefined);

      await sensorController.updateSensor(mockNetwork.code, mockGateway.macAddress, mockSensor.macAddress, updates);

      expect(mockSensorRepository.updateSensor).toHaveBeenCalledWith(
        mockSensor.macAddress,
        updates.name,
        updates.description,
        updates.variable,
        updates.unit,
        updates.macAddress
      );
    });
  });
});
