import { NetworkRepository } from "@repositories/NetworkRepository";
import { NetworkDAO } from "@dao/NetworkDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { AppDataSource } from "@database";
import { BadRequestError } from "@models/errors/BadRequestError";

const mockFind = jest.fn();
const mockFindOne = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();
const mockUpdate = jest.fn();

// Create mock networks that will be used consistently
const mockNetwork = new NetworkDAO();
mockNetwork.code = 'NET01';
mockNetwork.name = 'Test Network';
mockNetwork.description = 'Test Description';
mockNetwork.gateways = [];

const mockUpdatedNetwork = new NetworkDAO();
mockUpdatedNetwork.code = 'NET02';
mockUpdatedNetwork.name = 'Updated Name';
mockUpdatedNetwork.description = 'Updated Description';
mockUpdatedNetwork.gateways = [];

// Create a mock repository for transactions
const createMockRepo = (shouldThrowError = false) => ({
  findOne: jest.fn().mockImplementation(async (options) => {
    if (shouldThrowError) {
      throw new Error('Database error');
    }
    if (options?.where?.code === 'NONEXISTENT') {
      return null;
    }
    if (options?.where?.code === 'NET02') {
      return null; // No existing network with NET02 code
    }
    return mockNetwork;
  }),
  update: jest.fn().mockImplementation(async () => {
    if (shouldThrowError) {
      throw new Error('Database error');
    }
    return { affected: 1 };
  })
});

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      findOne: mockFindOne,
      save: mockSave,
      remove: mockRemove,
      update: mockUpdate
    }),
    transaction: jest.fn((callback) => {
      const mockRepo = {
        findOne: jest.fn().mockImplementation(async (options) => {
          if (options?.where?.code === 'NONEXISTENT') {
            return null;
          }
          if (options?.where?.code === 'NET02') {
            return null; // No existing network with NET02 code
          }
          return mockNetwork;
        }),
        save: jest.fn().mockImplementation(async (network) => {
          const savedNetwork = new NetworkDAO();
          Object.assign(savedNetwork, network);
          return savedNetwork;
        }),
        update: jest.fn().mockResolvedValue({ affected: 1 }),
        delete: jest.fn().mockResolvedValue({ affected: 1 })
      };
      return callback({
        getRepository: () => mockRepo
      });
    })
  }
}));

describe("NetworkRepository: mocked database - unique scenarios", () => {
  const repo = new NetworkRepository();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Only keep tests that are unique to mocking scenarios or test different aspects

  it("update network: code change with conflict", async () => {
    // Mock the transaction to simulate finding an existing network with the new code
    (AppDataSource.transaction as jest.Mock).mockImplementationOnce((callback) => {
      const mockRepo = {
        findOne: jest.fn()
          .mockResolvedValueOnce(mockNetwork) // First call for existing network
          .mockResolvedValueOnce(mockUpdatedNetwork), // Second call finds conflict
        update: jest.fn() // This should never be called due to conflict
      };
      return callback({
        getRepository: () => mockRepo
      });
    });

    await expect(
      repo.updateNetwork('NET01', 'Test Network', 'Test Description', 'NET02')
    ).rejects.toThrow(new ConflictError(`Network with code 'NET02' already exists`));
  });

  it("handles database errors during create operation", async () => {
    mockFind.mockRejectedValue(new Error('Database connection failed'));

    await expect(
      repo.createNetwork('NET01', 'Test Network', 'Test Description')
    ).rejects.toThrow('Database connection failed');
  });

  it("handles database errors during update operation", async () => {
    (AppDataSource.transaction as jest.Mock).mockImplementationOnce((callback) => {
      const mockRepo = {
        findOne: jest.fn().mockRejectedValue(new Error('Database error')),
        update: jest.fn(),
        save: jest.fn(),
        delete: jest.fn()
      };
      return callback({
        getRepository: () => mockRepo
      });
    });

    await expect(
      repo.updateNetwork('NET01', 'Updated Name', 'Updated Description')
    ).rejects.toThrow('Database error');
  });

  it("handles database errors during delete operation", async () => {
    mockFind.mockRejectedValue(new Error('Database connection failed'));

    await expect(repo.deleteNetwork('NET01')).rejects.toThrow('Database connection failed');
  });

  it("update network: code change - fails to retrieve updated network (line 144 coverage)", async () => {
    // Mock the transaction to simulate a scenario where the network is created but can't be retrieved
    (AppDataSource.transaction as jest.Mock).mockImplementationOnce((callback) => {
      const mockRepo = {
        findOne: jest.fn()
          .mockResolvedValueOnce(mockNetwork) // First call for existing network
          .mockResolvedValueOnce(null) // Second call for new code - no conflict
          .mockResolvedValueOnce(null), // Third call for updated network - fails to retrieve
        update: jest.fn().mockResolvedValue({ affected: 1 }),
        save: jest.fn().mockImplementation(async (network) => {
          const savedNetwork = new NetworkDAO();
          Object.assign(savedNetwork, network);
          return savedNetwork;
        }),
        delete: jest.fn().mockResolvedValue({ affected: 1 })
      };
      return callback({
        getRepository: () => mockRepo
      });
    });

    await expect(
      repo.updateNetwork('NET01', 'Updated Name', 'Updated Description', 'NET02')
    ).rejects.toThrow(new NotFoundError(`Failed to retrieve updated network with code 'NET02'`));
  });

  it("update network: regular update - fails to retrieve updated network (line 173 coverage)", async () => {
    // Mock the transaction to simulate a scenario where the network is updated but can't be retrieved
    (AppDataSource.transaction as jest.Mock).mockImplementationOnce((callback) => {
      const mockRepo = {
        findOne: jest.fn()
          .mockResolvedValueOnce(mockNetwork) // First call for existing network
          .mockResolvedValueOnce(null), // Second call for updated network - fails to retrieve
        update: jest.fn().mockResolvedValue({ affected: 1 })
      };
      return callback({
        getRepository: () => mockRepo
      });
    });

    await expect(
      repo.updateNetwork('NET01', 'Updated Name', 'Updated Description')
    ).rejects.toThrow(new NotFoundError(`Failed to retrieve updated network with code 'NET01'`));
  });

  it("update network: code change with undefined name (line 113 coverage)", async () => {
    const updatedNetwork = new NetworkDAO();
    updatedNetwork.code = 'NET02';
    updatedNetwork.name = mockNetwork.name; // Should keep original name
    updatedNetwork.description = 'Updated Description';
    updatedNetwork.gateways = [];

    // Mock the transaction to return the updated network
    (AppDataSource.transaction as jest.Mock).mockImplementationOnce((callback) => {
      const mockRepo = {
        findOne: jest.fn()
          .mockResolvedValueOnce(mockNetwork) // First call for existing network
          .mockResolvedValueOnce(null) // Second call for new code - no conflict
          .mockResolvedValueOnce(updatedNetwork), // Third call for updated network
        update: jest.fn().mockResolvedValue({ affected: 1 }),
        save: jest.fn().mockImplementation(async (network) => {
          const savedNetwork = new NetworkDAO();
          Object.assign(savedNetwork, network);
          return savedNetwork;
        }),
        delete: jest.fn().mockResolvedValue({ affected: 1 })
      };
      return callback({
        getRepository: () => mockRepo
      });
    });

    const result = await repo.updateNetwork(
      'NET01',
      undefined, // undefined name - should use original
      'Updated Description',
      'NET02'
    );

    expect(result.name).toBe(mockNetwork.name); // Should keep original name
  });

  it("update network: code change with undefined description (line 114 coverage)", async () => {
    const updatedNetwork = new NetworkDAO();
    updatedNetwork.code = 'NET02';
    updatedNetwork.name = 'Updated Name';
    updatedNetwork.description = mockNetwork.description; // Should keep original description
    updatedNetwork.gateways = [];

    // Mock the transaction to return the updated network
    (AppDataSource.transaction as jest.Mock).mockImplementationOnce((callback) => {
      const mockRepo = {
        findOne: jest.fn()
          .mockResolvedValueOnce(mockNetwork) // First call for existing network
          .mockResolvedValueOnce(null) // Second call for new code - no conflict
          .mockResolvedValueOnce(updatedNetwork), // Third call for updated network
        update: jest.fn().mockResolvedValue({ affected: 1 }),
        save: jest.fn().mockImplementation(async (network) => {
          const savedNetwork = new NetworkDAO();
          Object.assign(savedNetwork, network);
          return savedNetwork;
        }),
        delete: jest.fn().mockResolvedValue({ affected: 1 })
      };
      return callback({
        getRepository: () => mockRepo
      });
    });

    const result = await repo.updateNetwork(
      'NET01',
      'Updated Name',
      undefined, // undefined description - should use original
      'NET02'
    );

    expect(result.description).toBe(mockNetwork.description); // Should keep original description
  });
}); 