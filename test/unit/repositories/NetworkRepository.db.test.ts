import { NetworkRepository } from "@repositories/NetworkRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";
import { NetworkDAO } from "@dao/NetworkDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { BadRequestError } from "@models/errors/BadRequestError";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("NetworkRepository: SQLite in-memory", () => {
  const repo = new NetworkRepository();

  it("create network with all fields", async () => {
    const network = await repo.createNetwork(
      'NET01',
      'Test Network',
      'Test Description'
    );
    expect(network).toMatchObject({
      code: 'NET01',
      name: 'Test Network',
      description: 'Test Description'
    });

    const found = await repo.getNetworkByCode('NET01');
    expect(found.code).toBe('NET01');
  });

  it("create network with only code", async () => {
    const network = await repo.createNetwork(
      'NET02',
      'Network 2',
      undefined
    );
    expect(network).toMatchObject({
      code: 'NET02',
      name: 'Network 2',
      description: null
    });

    const found = await repo.getNetworkByCode('NET02');
    expect(found.code).toBe('NET02');
    expect(found.name).toBe('Network 2');
    expect(found.description).toBeNull();
  });

  it("find network by code: not found", async () => {
    await expect(repo.getNetworkByCode('NONEXISTENT')).rejects.toThrow(
      NotFoundError
    );
  });

  it("create network: conflict", async () => {
    await repo.createNetwork('NET01', 'Test Network', 'Test Description');
    await expect(
      repo.createNetwork('NET01', 'Another Network', 'Another Description')
    ).rejects.toThrow(ConflictError);
  });

  it("update network", async () => {
    await repo.createNetwork('NET01', 'Test Network', 'Test Description');
    const updated = await repo.updateNetwork(
      'NET01',
      'Updated Network',
      'Updated Description'
    );
    expect(updated).toMatchObject({
      code: 'NET01',
      name: 'Updated Network',
      description: 'Updated Description'
    });
  });

  it("update network: not found", async () => {
    await expect(
      repo.updateNetwork('NONEXISTENT', 'New Name', 'New Description')
    ).rejects.toThrow(NotFoundError);
  });

  it("delete network", async () => {
    await repo.createNetwork('NET01', 'Test Network', 'Test Description');
    await repo.deleteNetwork('NET01');
    await expect(repo.getNetworkByCode('NET01')).rejects.toThrow(NotFoundError);
  });

  it("delete network: not found", async () => {
    await expect(repo.deleteNetwork('NONEXISTENT')).rejects.toThrow(
      NotFoundError
    );
  });

  it("get all networks", async () => {
    await repo.createNetwork('NET01', 'Network 1', 'Description 1');
    await repo.createNetwork('NET02', 'Network 2', 'Description 2');

    const networks = await repo.getAllNetworks();
    expect(networks).toHaveLength(2);
    expect(networks[0].code).toBe('NET01');
    expect(networks[1].code).toBe('NET02');
  });

  it("get all networks: empty", async () => {
    const networks = await repo.getAllNetworks();
    expect(networks).toHaveLength(0);
  });

  it("update network: no changes detected", async () => {
    await repo.createNetwork('NET01', 'Test Network', 'Test Description');
    await expect(
      repo.updateNetwork('NET01', 'Test Network', 'Test Description')
    ).rejects.toThrow(ConflictError);
  });

  it("update network: empty new code", async () => {
    await repo.createNetwork('NET01', 'Test Network', 'Test Description');
    await expect(
      repo.updateNetwork('NET01', 'Test Network', 'Test Description', '')
    ).rejects.toThrow(BadRequestError);
  });

  it("update network: code change with conflict", async () => {
    await repo.createNetwork('NET01', 'Test Network', 'Test Description');
    await repo.createNetwork('NET02', 'Existing Network', 'Existing Description');
    await expect(
      repo.updateNetwork('NET01', 'Test Network', 'Test Description', 'NET02')
    ).rejects.toThrow(ConflictError);
  });

  it("update network: code change success", async () => {
    await repo.createNetwork('NET01', 'Test Network', 'Test Description');
    const updated = await repo.updateNetwork(
      'NET01',
      'Updated Name',
      'Updated Description',
      'NET02'
    );
    expect(updated).toMatchObject({
      code: 'NET02',
      name: 'Updated Name',
      description: 'Updated Description'
    });

    await expect(repo.getNetworkByCode('NET01')).rejects.toThrow(NotFoundError);

    const found = await repo.getNetworkByCode('NET02');
    expect(found.code).toBe('NET02');
  });
}); 