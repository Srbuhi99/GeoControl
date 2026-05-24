import { SensorRepository } from "@repositories/SensorRepository";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { ConflictError } from "@errors/ConflictError";
import { NotFoundError } from "@errors/NotFoundError";

const mockFind = jest.fn();
const mockFindOne = jest.fn();
const mockSave = jest.fn();
const mockUpdate = jest.fn();
const mockRemove = jest.fn();
const mockCreate = jest.fn();

jest.mock("@database", () => ({
    AppDataSource: {
        getRepository: () => ({
            find: mockFind,
            findOne: mockFindOne,
            save: mockSave,
            update: mockUpdate,
            remove: mockRemove,
            create: mockCreate,
        }),
    },
}));

describe("SensorRepository: mocked database", () => {
    const repo = new SensorRepository();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("getSensorByMacAddress", () => {
        it("should return sensor when found", async () => {
            const foundSensor = new SensorDAO();
            foundSensor.macAddress = "sensor01";

            mockFind.mockResolvedValue([foundSensor]);

            const result = await repo.getSensorByMacAddress("sensor01");
            expect(result).toBe(foundSensor);
            expect(mockFind).toHaveBeenCalledWith({ where: { macAddress: "sensor01" } });
        });

        it("should throw NotFoundError when sensor not found", async () => {
            mockFind.mockResolvedValue([]);

            await expect(
                repo.getSensorByMacAddress("non-existent-sensor")
            ).rejects.toThrow(NotFoundError);
        });
    });

    describe("getSensorsByGatewayMac", () => {
        it("should return sensors for a gateway", async () => {
            const sensors = [
                new SensorDAO(),
                new SensorDAO()
            ];
            sensors[0].macAddress = "sensor01";
            sensors[1].macAddress = "sensor02";

            mockFind.mockResolvedValue(sensors);

            const result = await repo.getSensorsByGatewayMac("gateway01");
            expect(result).toBe(sensors);
            expect(mockFind).toHaveBeenCalledWith({
                where: { gateway: { macAddress: "gateway01" } }
            });
        });

        it("should return empty array when no sensors found", async () => {
            mockFind.mockResolvedValue([]);

            const result = await repo.getSensorsByGatewayMac("gateway01");
            expect(result).toEqual([]);
        });
    });

    describe("createSensor", () => {
        it("should create a new sensor successfully", async () => {
            mockFind.mockResolvedValue([]);

            const gateway = new GatewayDAO();
            gateway.macAddress = "gateway01";

            const savedSensor = new SensorDAO();
            savedSensor.macAddress = "sensor01";
            savedSensor.name = "Temperature Sensor";
            savedSensor.description = "Temperature sensor";
            savedSensor.variable = "temperature";
            savedSensor.unit = "C";
            savedSensor.gateway = gateway;

            mockCreate.mockReturnValue(savedSensor);
            mockSave.mockResolvedValue(savedSensor);

            const result = await repo.createSensor(
                "sensor01",
                "Temperature Sensor",
                "Temperature sensor",
                "temperature",
                "C",
                gateway
            );

            expect(result).toBe(savedSensor);
            expect(mockCreate).toHaveBeenCalledWith({
                macAddress: "sensor01",
                name: "Temperature Sensor",
                description: "Temperature sensor",
                variable: "temperature",
                unit: "C",
                gateway,
            });
        });

        it("should throw ConflictError if macAddress exists", async () => {
            const existingSensor = new SensorDAO();
            existingSensor.macAddress = "sensor01";

            mockFind.mockResolvedValue([existingSensor]);

            await expect(
                repo.createSensor(
                    "sensor01",
                    "Temperature Sensor",
                    "Temperature sensor",
                    "temperature",
                    "C",
                    new GatewayDAO()
                )
            ).rejects.toThrow(ConflictError);
        });
    });

    describe("updateSensor", () => {
        it("should update sensor successfully", async () => {
            const existSensor = new SensorDAO();
            existSensor.macAddress = "sensor01";
            existSensor.name = "OldName";
            existSensor.description = "OldDesc";
            existSensor.variable = "oldVar";
            existSensor.unit = "oldUnit";

            mockFind.mockResolvedValue([existSensor]);
            mockUpdate.mockResolvedValue({ affected: 1 });

            await repo.updateSensor(
                "sensor01",
                "NewName",
                "NewDesc",
                "newVar",
                "newUnit"
            );

            expect(mockUpdate).toHaveBeenCalledWith(
                { macAddress: "sensor01" },
                {
                    name: "NewName",
                    description: "NewDesc",
                    variable: "newVar",
                    unit: "newUnit"
                }
            );
        });

        it("should throw ConflictError if no changes detected", async () => {
            const existSensor = new SensorDAO();
            existSensor.macAddress = "sensor01";
            existSensor.name = "SameName";
            existSensor.description = "SameDesc";
            existSensor.variable = "sameVar";
            existSensor.unit = "sameUnit";

            mockFind.mockResolvedValue([existSensor]);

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

        it("should throw ConflictError when new MAC address is empty", async () => {
            const existSensor = new SensorDAO();
            existSensor.macAddress = "sensor01";

            mockFind.mockResolvedValue([existSensor]);

            await expect(
                repo.updateSensor(
                    "sensor01",
                    "NewName",
                    "NewDesc",
                    "newVar",
                    "newUnit",
                    ""
                )
            ).rejects.toThrow(ConflictError);
        });

        it("should throw ConflictError when new MAC address is already in use", async () => {
            const existSensor = new SensorDAO();
            existSensor.macAddress = "sensor01";

            const existingSensorWithNewMac = new SensorDAO();
            existingSensorWithNewMac.macAddress = "sensor02";

            mockFind.mockResolvedValue([existSensor]);
            mockFindOne.mockResolvedValue(existingSensorWithNewMac);

            await expect(
                repo.updateSensor(
                    "sensor01",
                    "NewName",
                    "NewDesc",
                    "newVar",
                    "newUnit",
                    "sensor02"
                )
            ).rejects.toThrow(ConflictError);
        });

        it("should handle database error during update", async () => {
            const existSensor = new SensorDAO();
            existSensor.macAddress = "sensor01";

            mockFind.mockResolvedValue([existSensor]);
            mockFindOne.mockResolvedValue(null);
            mockUpdate.mockRejectedValue(new Error("Database error"));

            await expect(
                repo.updateSensor(
                    "sensor01",
                    "NewName",
                    "NewDesc",
                    "newVar",
                    "newUnit",
                    "sensor02"
                )
            ).rejects.toThrow("Failed to update sensor: Database error");
        });

        it("should update MAC address and other fields successfully", async () => {
            const existSensor = new SensorDAO();
            existSensor.macAddress = "sensor01";
            existSensor.name = "OldName";
            existSensor.description = "OldDesc";
            existSensor.variable = "oldVar";
            existSensor.unit = "oldUnit";

            mockFind.mockResolvedValue([existSensor]);
            mockFindOne.mockResolvedValue(null);
            mockUpdate.mockResolvedValue({ affected: 1 });

            await repo.updateSensor(
                "sensor01",
                "NewName",
                "NewDesc",
                "newVar",
                "newUnit",
                "sensor02"
            );

            expect(mockUpdate).toHaveBeenCalledTimes(2);
            expect(mockUpdate).toHaveBeenNthCalledWith(1,
                { macAddress: "sensor01" },
                { macAddress: "sensor02" }
            );
            expect(mockUpdate).toHaveBeenNthCalledWith(2,
                { macAddress: "sensor02" },
                {
                    name: "NewName",
                    description: "NewDesc",
                    variable: "newVar",
                    unit: "newUnit"
                }
            );
        });
    });

    describe("deleteSensor", () => {
        it("should delete sensor successfully", async () => {
            const sensor = new SensorDAO();
            sensor.macAddress = "sensor01";

            mockFind.mockResolvedValue([sensor]);
            mockRemove.mockResolvedValue(undefined);

            await repo.deleteSensor("sensor01");

            expect(mockRemove).toHaveBeenCalledWith(sensor);
        });

        it("should throw NotFoundError when sensor not found", async () => {
            mockFind.mockResolvedValue([]);

            await expect(
                repo.deleteSensor("non-existent-sensor")
            ).rejects.toThrow(NotFoundError);
        });

        it("should propagate error when remove fails", async () => {
            const sensor = new SensorDAO();
            sensor.macAddress = "sensor01";

            mockFind.mockResolvedValue([sensor]);
            mockRemove.mockRejectedValue(new Error("Failed to remove sensor"));

            await expect(
                repo.deleteSensor("sensor01")
            ).rejects.toThrow("Failed to remove sensor");
        });
    });
}); 