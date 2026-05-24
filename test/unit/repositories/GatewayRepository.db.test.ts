import { GatewayRepository } from "@repositories/GatewayRepository";
import {
    initializeTestDataSource,
    closeTestDataSource,
    TestDataSource
} from "@test/setup/test-datasource";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { SensorDAO } from "@dao/SensorDAO";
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

describe("GatewayRepository: SQLite in-memory", () => {
    const repo = new GatewayRepository();

    it("create gateway successfully", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({
            code: "net01",
            name: "Network 1",
            description: "Test Network"
        });
        await networkRepo.save(network);

        const sensors: SensorDAO[] = [
            TestDataSource.getRepository(SensorDAO).create({
                macAddress: "sensor01",
                name: "Temperature Sensor",
                description: "Temperature sensor",
                variable: "temp",
                unit: "C",
                gateway: null as any,
            }),
        ];

        const gateway = await repo.createGateway(
            "00:11:22:33:44:55",
            "Gateway1",
            "desc",
            sensors,
            network
        );

        expect(gateway).toMatchObject({
            macAddress: "00:11:22:33:44:55",
            name: "Gateway1",
            description: "desc",
            network: expect.objectContaining({ code: "net01" }),
        });
        expect(gateway.sensors.length).toBe(1);
        expect(gateway.sensors[0].macAddress).toBe("sensor01");
    });

    it("create gateway: conflict error on duplicate macAddress", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net02", name: "Net2" });
        await networkRepo.save(network);

        await repo.createGateway(
            "00:11:22:33:44:56",
            "GW1",
            "desc",
            [],
            network
        );

        await expect(
            repo.createGateway(
                "00:11:22:33:44:56",
                "GW2",
                "desc2",
                [],
                network
            )
        ).rejects.toThrow(ConflictError);
    });

    it("get gateway by macAddress: success", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net03", name: "Net3" });
        await networkRepo.save(network);

        await repo.createGateway(
            "00:11:22:33:44:57",
            "GW3",
            "desc3",
            [],
            network
        );

        const found = await repo.getGatewaysByMacAddress("00:11:22:33:44:57");
        expect(found.macAddress).toBe("00:11:22:33:44:57");
        expect(found.name).toBe("GW3");
    });

    it("get gateway by macAddress: not found error", async () => {
        await expect(
            repo.getGatewaysByMacAddress("non-existent-mac")
        ).rejects.toThrow(NotFoundError);
    });

    it("update gateway successfully", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net04", name: "Net4" });
        await networkRepo.save(network);

        await repo.createGateway(
            "00:11:22:33:44:58",
            "GW4",
            "desc4",
            [],
            network
        );

        await repo.updateGatewaysByMacAddress(
            "00:11:22:33:44:58",
            "GW4 Updated",
            "desc updated"
        );

        const updated = await repo.getGatewaysByMacAddress("00:11:22:33:44:58");
        expect(updated.name).toBe("GW4 Updated");
        expect(updated.description).toBe("desc updated");
    });

    it("update gateway: name unchanged", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net07", name: "Net7" });
        await networkRepo.save(network);

        await repo.createGateway(
            "00:11:22:33:44:61",
            "GW7",
            "desc7",
            [],
            network
        );

        await repo.updateGatewaysByMacAddress(
            "00:11:22:33:44:61",
            undefined,
            "desc7-new"
        );

        const updated = await repo.getGatewaysByMacAddress("00:11:22:33:44:61");
        expect(updated.name).toBe("GW7");
        expect(updated.description).toBe("desc7-new");
    });

    it("update gateway: no change is allowed", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net05", name: "Net5" });
        await networkRepo.save(network);

        const gateway = await repo.createGateway(
            "00:11:22:33:44:59",
            "GW5",
            "desc5",
            [],
            network
        );

        // Should not throw an error when no changes are provided
        await expect(
            repo.updateGatewaysByMacAddress(
                "00:11:22:33:44:59",
                undefined,
                undefined
            )
        ).resolves.not.toThrow();
    });

    it("delete gateway successfully", async () => {
        const networkRepo = TestDataSource.getRepository(NetworkDAO);
        const network = networkRepo.create({ code: "net06", name: "Net6" });
        await networkRepo.save(network);

        await repo.createGateway(
            "00:11:22:33:44:60",
            "GW6",
            "desc6",
            [],
            network
        );

        await repo.deleteGatewaysByMacAddress("00:11:22:33:44:60");

        await expect(
            repo.getGatewaysByMacAddress("00:11:22:33:44:60")
        ).rejects.toThrow(NotFoundError);
    });
});
