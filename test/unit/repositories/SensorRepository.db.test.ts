import { SensorRepository } from "@repositories/SensorRepository";
import {
    initializeTestDataSource,
    closeTestDataSource,
    TestDataSource
} from "@test/setup/test-datasource";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { ConflictError } from "@errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

beforeAll(async () => {
    await initializeTestDataSource();
});

afterAll(async () => {
    await closeTestDataSource();
});

beforeEach(async () => {
    await TestDataSource.getRepository(SensorDAO).clear();
    await TestDataSource.getRepository(GatewayDAO).clear();
    await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("SensorRepository: SQLite in-memory", () => {
    const repo = new SensorRepository();

    it("create sensor successfully", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({
            code: "net01",
            name: "Network 1",
            description: "Test Network"
        });
        await networkRepo.save(network);

        const gatewayRepo = TestDataSource.getRepository(GatewayDAO);
        const gateway = gatewayRepo.create({
            macAddress: "00:11:22:33:44:55",
            name: "Gateway1",
            description: "Test Gateway",
            network: network
        });
        await gatewayRepo.save(gateway);

        const sensor = await repo.createSensor(
            "sensor01",
            "Temperature Sensor",
            "Temperature sensor",
            "temperature",
            "C",
            gateway
        );

        expect(sensor).toMatchObject({
            macAddress: "sensor01",
            name: "Temperature Sensor",
            description: "Temperature sensor",
            variable: "temperature",
            unit: "C",
            gateway: expect.objectContaining({ macAddress: "00:11:22:33:44:55" })
        });
    });

    it("create sensor: conflict error on duplicate macAddress", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net02", name: "Net2" });
        await networkRepo.save(network);

        const gatewayRepo = TestDataSource.getRepository(GatewayDAO);
        const gateway = gatewayRepo.create({
            macAddress: "00:11:22:33:44:56",
            name: "GW1",
            description: "desc",
            network: network
        });
        await gatewayRepo.save(gateway);

        await repo.createSensor(
            "sensor01",
            "Sensor1",
            "desc",
            "temp",
            "C",
            gateway
        );

        await expect(
            repo.createSensor(
                "sensor01",
                "Sensor2",
                "desc2",
                "temp",
                "C",
                gateway
            )
        ).rejects.toThrow(ConflictError);
    });

    it("get sensor by macAddress: success", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net03", name: "Net3" });
        await networkRepo.save(network);

        const gatewayRepo = TestDataSource.getRepository(GatewayDAO);
        const gateway = gatewayRepo.create({
            macAddress: "00:11:22:33:44:57",
            name: "GW3",
            description: "desc3",
            network: network
        });
        await gatewayRepo.save(gateway);

        await repo.createSensor(
            "sensor01",
            "Sensor1",
            "desc",
            "temp",
            "C",
            gateway
        );

        const found = await repo.getSensorByMacAddress("sensor01");
        expect(found.macAddress).toBe("sensor01");
        expect(found.name).toBe("Sensor1");
    });

    it("get sensor by macAddress: not found error", async () => {
        await expect(
            repo.getSensorByMacAddress("non-existent-sensor")
        ).rejects.toThrow(NotFoundError);
    });

    it("get sensors by gateway mac: success", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net04", name: "Net4" });
        await networkRepo.save(network);

        const gatewayRepo = TestDataSource.getRepository(GatewayDAO);
        const gateway = gatewayRepo.create({
            macAddress: "00:11:22:33:44:58",
            name: "GW4",
            description: "desc4",
            network: network
        });
        await gatewayRepo.save(gateway);

        await repo.createSensor(
            "sensor01",
            "Sensor1",
            "desc1",
            "temp",
            "C",
            gateway
        );

        await repo.createSensor(
            "sensor02",
            "Sensor2",
            "desc2",
            "humidity",
            "%",
            gateway
        );

        const sensors = await repo.getSensorsByGatewayMac("00:11:22:33:44:58");
        expect(sensors.length).toBe(2);
        expect(sensors[0].macAddress).toBe("sensor01");
        expect(sensors[1].macAddress).toBe("sensor02");
    });

    it("get sensors by gateway mac: empty array when no sensors", async () => {
        const sensors = await repo.getSensorsByGatewayMac("non-existent-gateway");
        expect(sensors).toEqual([]);
    });

    it("update sensor successfully", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net05", name: "Net5" });
        await networkRepo.save(network);

        const gatewayRepo = TestDataSource.getRepository(GatewayDAO);
        const gateway = gatewayRepo.create({
            macAddress: "00:11:22:33:44:59",
            name: "GW5",
            description: "desc5",
            network: network
        });
        await gatewayRepo.save(gateway);

        await repo.createSensor(
            "sensor01",
            "Sensor1",
            "desc",
            "temp",
            "C",
            gateway
        );

        await repo.updateSensor(
            "sensor01",
            "Updated Sensor",
            "Updated desc",
            "temperature",
            "F"
        );

        const updated = await repo.getSensorByMacAddress("sensor01");
        expect(updated.name).toBe("Updated Sensor");
        expect(updated.description).toBe("Updated desc");
        expect(updated.unit).toBe("F");
    });

    it("update sensor: conflict error if no change", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net06", name: "Net6" });
        await networkRepo.save(network);

        const gatewayRepo = TestDataSource.getRepository(GatewayDAO);
        const gateway = gatewayRepo.create({
            macAddress: "00:11:22:33:44:60",
            name: "GW6",
            description: "desc6",
            network: network
        });
        await gatewayRepo.save(gateway);

        await repo.createSensor(
            "sensor01",
            "Sensor1",
            "desc",
            "temp",
            "C",
            gateway
        );

        await expect(
            repo.updateSensor(
                "sensor01",
                undefined,
                undefined,
                undefined,
                undefined
            )
        ).rejects.toThrow(ConflictError);
    });

    it("delete sensor successfully", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net07", name: "Net7" });
        await networkRepo.save(network);

        const gatewayRepo = TestDataSource.getRepository(GatewayDAO);
        const gateway = gatewayRepo.create({
            macAddress: "00:11:22:33:44:61",
            name: "GW7",
            description: "desc7",
            network: network
        });
        await gatewayRepo.save(gateway);

        await repo.createSensor(
            "sensor01",
            "Sensor1",
            "desc",
            "temp",
            "C",
            gateway
        );

        await repo.deleteSensor("sensor01");

        await expect(
            repo.getSensorByMacAddress("sensor01")
        ).rejects.toThrow(NotFoundError);
    });
}); 