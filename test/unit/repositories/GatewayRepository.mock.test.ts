import { GatewayRepository } from "@repositories/GatewayRepository";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { SensorDAO } from "@dao/SensorDAO";
import { ConflictError } from "@errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { BadRequestError } from "@models/errors/BadRequestError";

const mockFind = jest.fn();
const mockFindOne = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();
const mockUpdate = jest.fn();

jest.mock("@database", () => ({
    AppDataSource: {
        getRepository: () => ({
            find: mockFind,
            findOne: mockFindOne,
            save: mockSave,
            remove: mockRemove,
            update: mockUpdate
        })
    }
}));

describe("GatewayRepository: mocked database - unique scenarios", () => {
    const repo = new GatewayRepository();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    // Only keep tests that are unique to mocking scenarios or test different aspects

    describe("updateGatewaysByMacAddress - Error Handling", () => {
        it("should throw BadRequestError when new MAC address is empty", async () => {
            const existGateway = new GatewayDAO();
            existGateway.macAddress = "00:11:22:33:44:55";
            existGateway.name = "OldName";
            existGateway.description = "OldDesc";

            mockFind.mockResolvedValue([existGateway]);

            await expect(
                repo.updateGatewaysByMacAddress(
                    "00:11:22:33:44:55",
                    "NewName",
                    "NewDesc",
                    ""
                )
            ).rejects.toThrow(BadRequestError);
        });

        it("should throw ConflictError when new MAC address is already in use", async () => {
            const existGateway = new GatewayDAO();
            existGateway.macAddress = "00:11:22:33:44:55";
            existGateway.name = "OldName";
            existGateway.description = "OldDesc";

            const existingGatewayWithNewMac = new GatewayDAO();
            existingGatewayWithNewMac.macAddress = "00:11:22:33:44:66";

            mockFind.mockResolvedValue([existGateway]);
            mockFindOne.mockResolvedValue(existingGatewayWithNewMac);

            await expect(
                repo.updateGatewaysByMacAddress(
                    "00:11:22:33:44:55",
                    "NewName",
                    "NewDesc",
                    "00:11:22:33:44:66"
                )
            ).rejects.toThrow(ConflictError);
        });

        it("should handle database error during update", async () => {
            const existGateway = new GatewayDAO();
            existGateway.macAddress = "00:11:22:33:44:55";
            existGateway.name = "OldName";
            existGateway.description = "OldDesc";

            mockFind.mockResolvedValue([existGateway]);
            mockFindOne.mockResolvedValue(null); // No existing gateway with new MAC
            mockUpdate.mockRejectedValue(new Error("Database error"));

            await expect(
                repo.updateGatewaysByMacAddress(
                    "00:11:22:33:44:55",
                    "NewName",
                    "NewDesc",
                    "00:11:22:33:44:66"
                )
            ).rejects.toThrow("Failed to update gateway: Database error");
        });

        it("should update MAC address and other fields successfully", async () => {
            const existGateway = new GatewayDAO();
            existGateway.macAddress = "00:11:22:33:44:55";
            existGateway.name = "OldName";
            existGateway.description = "OldDesc";

            mockFind.mockResolvedValue([existGateway]);
            mockFindOne.mockResolvedValue(null); // No existing gateway with new MAC
            mockUpdate.mockResolvedValue({ affected: 1 });

            await repo.updateGatewaysByMacAddress(
                "00:11:22:33:44:55",
                "NewName",
                "NewDesc",
                "00:11:22:33:44:66"
            );

            expect(mockUpdate).toHaveBeenCalledTimes(1);
            expect(mockUpdate).toHaveBeenCalledWith(
                { macAddress: "00:11:22:33:44:55" },
                { 
                    macAddress: "00:11:22:33:44:66",
                    name: "NewName", 
                    description: "NewDesc" 
                }
            );
        });
    });

    describe("Database Error Handling", () => {
        it("should handle database errors during create operation", async () => {
            mockFind.mockRejectedValue(new Error('Database connection failed'));

            await expect(
                repo.createGateway(
                    "00:11:22:33:44:55",
                    "Gateway1",
                    "desc",
                    [],
                    new NetworkDAO()
                )
            ).rejects.toThrow('Database connection failed');
        });

        it("should handle database errors during delete operation", async () => {
            mockFind.mockRejectedValue(new Error('Database connection failed'));

            await expect(repo.deleteGatewaysByMacAddress("00:11:22:33:44:55"))
                .rejects.toThrow('Database connection failed');
        });

        it("should handle database errors during get operation", async () => {
            mockFindOne.mockRejectedValue(new Error('Database connection failed'));

            await expect(repo.getGatewaysByMacAddress("00:11:22:33:44:55"))
                .rejects.toThrow('Database connection failed');
        });
    });
});
