import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { NetworkRepository } from '@repositories/NetworkRepository';
import { NetworkDAO } from '@dao/NetworkDAO';
import AppError from '@models/errors/AppError';
import * as networkController from '@controllers/networkController';

// Mock the NetworkRepository
jest.mock('@repositories/NetworkRepository');

describe('Network Controller Tests', () => {
  let mockNetworkRepository: jest.Mocked<NetworkRepository>;
  const mockNetwork: NetworkDAO = {
    code: 'NET01',
    name: 'Test Network',
    description: 'Test Description',
    gateways: []
  };

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new mock instance for each test
    mockNetworkRepository = new NetworkRepository() as jest.Mocked<NetworkRepository>;
    
    // Mock all repository methods
    mockNetworkRepository.getAllNetworks = jest.fn();
    mockNetworkRepository.getNetworkByCode = jest.fn();
    mockNetworkRepository.createNetwork = jest.fn();
    mockNetworkRepository.updateNetwork = jest.fn();
    mockNetworkRepository.deleteNetwork = jest.fn();

    // Inject the mock repository into the controller
    (networkController as any).networkRepository = mockNetworkRepository;
  });

  describe('getAllNetworks', () => {
    it('should return all networks', async () => {
      const mockNetworks = [mockNetwork];
      mockNetworkRepository.getAllNetworks.mockResolvedValue(mockNetworks);

      const result = await networkController.getAllNetworks();
      
      expect(mockNetworkRepository.getAllNetworks).toHaveBeenCalled();
      expect(result).toEqual(mockNetworks);
    });

    it('should handle repository errors', async () => {
      mockNetworkRepository.getAllNetworks.mockRejectedValue(new Error('Database error'));

      await expect(networkController.getAllNetworks()).rejects.toThrow('Database error');
    });
  });

  describe('getNetwork', () => {
    it('should return a network by code', async () => {
      mockNetworkRepository.getNetworkByCode.mockResolvedValue(mockNetwork);

      const result = await networkController.getNetwork('NET01');
      
      expect(mockNetworkRepository.getNetworkByCode).toHaveBeenCalledWith('NET01');
      expect(result).toEqual(mockNetwork);
    });

    it('should handle non-existent network', async () => {
      mockNetworkRepository.getNetworkByCode.mockRejectedValue(new Error('Network not found'));

      await expect(networkController.getNetwork('NONEXISTENT')).rejects.toThrow('Network not found');
    });
  });

  describe('createNetwork', () => {
    it('should create a network with valid data', async () => {
      mockNetworkRepository.createNetwork.mockResolvedValue(mockNetwork);

      await networkController.createNetwork(mockNetwork);
      
      expect(mockNetworkRepository.createNetwork).toHaveBeenCalledWith(
        mockNetwork.code,
        mockNetwork.name,
        mockNetwork.description
      );
    });

    it('should create a network with only code', async () => {
      const networkWithOnlyCode = {
        code: 'NET01',
        name: undefined,
        description: undefined,
        gateways: []
      } as NetworkDAO;

      mockNetworkRepository.createNetwork.mockResolvedValue(networkWithOnlyCode);

      await networkController.createNetwork(networkWithOnlyCode);
      
      expect(mockNetworkRepository.createNetwork).toHaveBeenCalledWith(
        'NET01',
        undefined,
        undefined
      );
    });

    it('should throw error for missing code', async () => {
      const invalidNetwork = {
        name: 'Test Network',
        description: 'Test Description'
      } as NetworkDAO;

      await expect(networkController.createNetwork(invalidNetwork))
        .rejects.toThrow('Missing required field: code is required.');
    });

    it('should throw error for invalid code format', async () => {
      const invalidNetwork = {
        code: 'NET 01', // Contains space
        name: 'Test Network',
        description: 'Test Description'
      } as NetworkDAO;

      await expect(networkController.createNetwork(invalidNetwork))
        .rejects.toThrow('Network code must be alphanumeric with no spaces.');
    });

    it('should handle repository errors', async () => {
      mockNetworkRepository.createNetwork.mockRejectedValue(new Error('Database error'));

      await expect(networkController.createNetwork(mockNetwork))
        .rejects.toThrow('Database error');
    });

    it('should throw error for code of wrong type (number)', async () => {
      const invalidNetwork = {
        code: 12345, // number instead of string
        name: 'Test Network',
        description: 'Test Description'
      } as any;

      await expect(networkController.createNetwork(invalidNetwork))
        .rejects.toThrow('Network code must be a string.');
    });

    it('should throw error for extra/unexpected fields', async () => {
      const invalidNetwork = {
        code: 'NETEXTRA',
        name: 'Test Network',
        description: 'Test Description',
        extra: 'unexpected'
      } as any;

      await expect(networkController.createNetwork(invalidNetwork))
        .rejects.toThrow('Unexpected fields found: extra');
    });

    it('should throw error for unicode characters in code', async () => {
      const invalidNetwork = {
        code: 'NET\u{1F600}', // Unicode emoji
        name: 'Test Network',
        description: 'Test Description'
      } as NetworkDAO;

      await expect(networkController.createNetwork(invalidNetwork))
        .rejects.toThrow('Network code must be alphanumeric with no spaces.');
    });

    it('should throw error for whitespace-only code', async () => {
      const invalidNetwork = {
        code: '   ', // Only whitespace
        name: 'Test Network',
        description: 'Test Description'
      } as NetworkDAO;

      await expect(networkController.createNetwork(invalidNetwork))
        .rejects.toThrow('Network code must be alphanumeric with no spaces.');
    });

    it('should accept extremely long alphanumeric code', async () => {
      const longCode = 'A'.repeat(1000); // 1000 characters
      const validNetwork = {
        code: longCode,
        name: 'Test Network',
        description: 'Test Description'
      } as NetworkDAO;

      mockNetworkRepository.createNetwork.mockResolvedValue(validNetwork);
      await expect(networkController.createNetwork(validNetwork)).resolves.not.toThrow();
    });
  });

  describe('updateNetwork', () => {
    it('should update a network with valid data', async () => {
      mockNetworkRepository.updateNetwork.mockResolvedValue(mockNetwork);

      await networkController.updateNetwork('NET01', mockNetwork);
      
      expect(mockNetworkRepository.updateNetwork).toHaveBeenCalledWith(
        'NET01',
        mockNetwork.name,
        mockNetwork.description,
        mockNetwork.code
      );
    });

    it('should update a network with only name', async () => {
      const networkWithOnlyName = {
        code: 'NET01',
        name: 'Updated Name',
        description: undefined,
        gateways: []
      } as NetworkDAO;

      mockNetworkRepository.updateNetwork.mockResolvedValue(networkWithOnlyName);

      await networkController.updateNetwork('NET01', networkWithOnlyName);
      
      expect(mockNetworkRepository.updateNetwork).toHaveBeenCalledWith(
        'NET01',
        'Updated Name',
        undefined,
        'NET01'
      );
    });

    it('should update a network with only description', async () => {
      const networkWithOnlyDescription = {
        code: 'NET01',
        name: undefined,
        description: 'Updated Description',
        gateways: []
      } as NetworkDAO;

      mockNetworkRepository.updateNetwork.mockResolvedValue(networkWithOnlyDescription);

      await networkController.updateNetwork('NET01', networkWithOnlyDescription);
      
      expect(mockNetworkRepository.updateNetwork).toHaveBeenCalledWith(
        'NET01',
        undefined,
        'Updated Description',
        'NET01'
      );
    });

    it('should update a network with new code', async () => {
      const networkWithNewCode = {
        code: 'NET02',
        name: 'Test Network',
        description: 'Test Description',
        gateways: []
      } as NetworkDAO;

      mockNetworkRepository.updateNetwork.mockResolvedValue(networkWithNewCode);

      await networkController.updateNetwork('NET01', networkWithNewCode);
      
      expect(mockNetworkRepository.updateNetwork).toHaveBeenCalledWith(
        'NET01',
        'Test Network',
        'Test Description',
        'NET02'
      );
    });

    it('should throw error for empty code in update', async () => {
      const invalidNetwork = {
        code: '',
        name: 'Test Network',
        description: 'Test Description',
        gateways: []
      } as NetworkDAO;

      mockNetworkRepository.updateNetwork.mockRejectedValue(
        new Error('Network code cannot be empty')
      );

      await expect(networkController.updateNetwork('NET01', invalidNetwork))
        .rejects.toThrow('Network code cannot be empty');
    });

    it('should throw error for invalid code format in update', async () => {
      const invalidNetwork = {
        code: 'NET 01', // Contains space
        name: 'Test Network',
        description: 'Test Description',
        gateways: []
      } as NetworkDAO;

      await expect(networkController.updateNetwork('NET01', invalidNetwork))
        .rejects.toThrow('Network code must be alphanumeric with no spaces.');
    });

    it('should throw error for unexpected fields in update', async () => {
      const invalidNetwork = {
        code: 'NET01',
        name: 'Test Network',
        description: 'Test Description',
        unexpected: 'field',
        gateways: []
      } as any;

      await expect(networkController.updateNetwork('NET01', invalidNetwork))
        .rejects.toThrow('Unexpected fields found: unexpected');
    });

    it('should throw error for no changes in update', async () => {
      const sameNetwork = {
        code: 'NET01',
        name: 'Test Network',
        description: 'Test Description',
        gateways: []
      } as NetworkDAO;

      mockNetworkRepository.updateNetwork.mockRejectedValue(
        new Error('No changes detected for network NET01')
      );

      await expect(networkController.updateNetwork('NET01', sameNetwork))
        .rejects.toThrow('No changes detected for network NET01');
    });

    it('should handle non-existent network', async () => {
      mockNetworkRepository.updateNetwork.mockRejectedValue(new Error('Network not found'));

      await expect(networkController.updateNetwork('NONEXISTENT', mockNetwork))
        .rejects.toThrow('Network not found');
    });

    it('should handle repository errors', async () => {
      mockNetworkRepository.updateNetwork.mockRejectedValue(new Error('Database error'));

      await expect(networkController.updateNetwork('NET01', mockNetwork))
        .rejects.toThrow('Database error');
    });

    it('should update a network without code field', async () => {
      const networkWithoutCode = {
        name: 'Updated Name',
        description: 'Updated Description',
        gateways: []
      } as NetworkDAO;

      mockNetworkRepository.updateNetwork.mockResolvedValue({
        code: 'NET01',
        name: 'Updated Name',
        description: 'Updated Description',
        gateways: []
      });

      await networkController.updateNetwork('NET01', networkWithoutCode);
      
      expect(mockNetworkRepository.updateNetwork).toHaveBeenCalledWith(
        'NET01',
        'Updated Name',
        'Updated Description',
        undefined
      );
    });

    it('should update a network with null code', async () => {
      const networkWithNullCode = {
        code: null,
        name: 'Updated Name',
        description: 'Updated Description',
        gateways: []
      } as any;

      mockNetworkRepository.updateNetwork.mockResolvedValue({
        code: 'NET01',
        name: 'Updated Name',
        description: 'Updated Description',
        gateways: []
      });

      await networkController.updateNetwork('NET01', networkWithNullCode);
      
      expect(mockNetworkRepository.updateNetwork).toHaveBeenCalledWith(
        'NET01',
        'Updated Name',
        'Updated Description',
        null
      );
    });

    it('should update a network with undefined code', async () => {
      const networkWithUndefinedCode = {
        code: undefined,
        name: 'Updated Name',
        description: 'Updated Description',
        gateways: []
      } as NetworkDAO;

      mockNetworkRepository.updateNetwork.mockResolvedValue({
        code: 'NET01',
        name: 'Updated Name',
        description: 'Updated Description',
        gateways: []
      });

      await networkController.updateNetwork('NET01', networkWithUndefinedCode);
      
      expect(mockNetworkRepository.updateNetwork).toHaveBeenCalledWith(
        'NET01',
        'Updated Name',
        'Updated Description',
        undefined
      );
    });

    it('should update a network with empty string code', async () => {
      const networkWithEmptyCode = {
        code: '',
        name: 'Updated Name',
        description: 'Updated Description',
        gateways: []
      } as NetworkDAO;

      mockNetworkRepository.updateNetwork.mockRejectedValue(
        new Error('Network code cannot be empty')
      );

      await expect(networkController.updateNetwork('NET01', networkWithEmptyCode))
        .rejects.toThrow('Network code cannot be empty');
    });

    it('should throw error for non-string code in update', async () => {
      const networkWithNonStringCode = {
        code: 123, // number instead of string
        name: 'Updated Name',
        description: 'Updated Description',
        gateways: []
      } as any;

      await expect(networkController.updateNetwork('NET01', networkWithNonStringCode))
        .rejects.toThrow('Network code must be a string.');
    });
  });

  describe('deleteNetwork', () => {
    it('should delete a network', async () => {
      mockNetworkRepository.deleteNetwork.mockResolvedValue(undefined);

      await networkController.deleteNetwork('NET01');
      
      expect(mockNetworkRepository.deleteNetwork).toHaveBeenCalledWith('NET01');
    });

    it('should handle non-existent network', async () => {
      mockNetworkRepository.deleteNetwork.mockRejectedValue(new Error('Network not found'));

      await expect(networkController.deleteNetwork('NONEXISTENT'))
        .rejects.toThrow('Network not found');
    });

    it('should handle repository errors', async () => {
      mockNetworkRepository.deleteNetwork.mockRejectedValue(new Error('Database error'));

      await expect(networkController.deleteNetwork('NET01'))
        .rejects.toThrow('Database error');
    });

    it('should throw error for invalid code format in delete', async () => {
      mockNetworkRepository.deleteNetwork.mockRejectedValue(
        new Error('Network code must be alphanumeric with no spaces.')
      );

      await expect(networkController.deleteNetwork('NET 01'))
        .rejects.toThrow('Network code must be alphanumeric with no spaces.');
    });
  });
}); 