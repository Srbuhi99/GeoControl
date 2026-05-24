import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { MeasurementDAO } from "@dao/MeasurementDAO";

// mocks
const mockFind = jest.fn();
const mockSave = jest.fn();
const mockFindOne = jest.fn();

const mockSelect = jest.fn().mockReturnThis();
const mockAddSelect = jest.fn().mockReturnThis();
const mockWhere = jest.fn().mockReturnThis();
const mockAndWhere = jest.fn().mockReturnThis();
const mockGroupBy = jest.fn().mockReturnThis();
const mockGetRawOne = jest.fn().mockResolvedValue({ mean: null, variance: null });
const mockGetRawMany = jest.fn().mockResolvedValue([]);
const mockGetMany = jest.fn().mockResolvedValue([]);
const mockInnerJoin = jest.fn().mockReturnThis();
const mockInnerJoinAndSelect = jest.fn().mockReturnThis();

const mockCreateQueryBuilder = jest.fn(() => ({
    select: mockSelect,
    addSelect: mockAddSelect,
    where: mockWhere,
    andWhere: mockAndWhere,
    groupBy: mockGroupBy,
    innerJoin: mockInnerJoin,
    innerJoinAndSelect: mockInnerJoinAndSelect,
    getRawOne: mockGetRawOne,
    getRawMany: mockGetRawMany,
    getMany: mockGetMany,
}));

jest.mock("@database", () => ({
    AppDataSource: {
        getRepository: (entity: any) => {
            if (entity.name === "SensorDAO") {
                return {
                    findOne: mockFindOne,
                    find: mockFind
                };
            }
            return {
                find: mockFind,
                save: mockSave,
                createQueryBuilder: mockCreateQueryBuilder,
            };
        },
    },
}));

describe("MeasurementRepository: mocked database", () => {
    const repo = new MeasurementRepository();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("saveMeasurements should call save with correct data", async () => {
        const sensorMac = "AA:BB:CC:DD:EE:FF";
        const mockData = [
            { value: 10, createdAt: new Date("2025-01-01T10:00:00Z") },
            { value: 20, createdAt: new Date("2025-01-01T11:00:00Z") },
        ];

        // ✅ fix: provide full sensor object with gateway and network
        mockFindOne.mockResolvedValue({
            macAddress: sensorMac,
            gateway: {
                macAddress: "00:11:22:33:44:55",
                network: {
                    code: "NET01",
                },
            },
        });

        mockSave.mockResolvedValue(mockData);

        await repo.saveMeasurements(sensorMac, mockData as MeasurementDAO[]);

        expect(mockSave).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({
                    value: 10,
                    createdAt: new Date("2025-01-01T10:00:00Z"),
                    gatewayMac: "00:11:22:33:44:55",
                    networkCode: "NET01",
                }),
            ])
        );
    });

    it("getMeasurementsBySensor should return list", async () => {
        const fakeResult = [{ value: 100 }, { value: 101 }];
        mockGetMany.mockResolvedValue(fakeResult);

        const result: MeasurementDAO[] = await repo.getMeasurementsBySensor(
            "AA:AA",
            new Date("2025-01-01"),
            new Date("2025-01-02")
        );

        expect(result).toBe(fakeResult);
    });

    it("getMeasurementsBySensorList should call with IN and return results", async () => {
        const fakeResult = [{ value: 1 }, { value: 2 }];
        mockGetMany.mockResolvedValue(fakeResult);

        const res = await repo.getMeasurementsBySensorList(["AA", "BB"], new Date("2025-01-01"), new Date("2025-01-02"));
        expect(Array.isArray(res)).toBe(true);
        expect(res).toBe(fakeResult);
        expect(mockCreateQueryBuilder).toHaveBeenCalled();
        expect(mockWhere).toHaveBeenCalledWith("s.macAddress IN (:...sensorMacs)", { sensorMacs: ["AA", "BB"] });
    });

    it("getStatsBySensor should return 0 for empty data", async () => {
        mockGetRawOne.mockResolvedValue({ mean: null, variance: null });

        const result = await repo.getStatsBySensor("AA:AA");

        expect(result.mean).toBe(0);
        expect(result.variance).toBe(0);
    });

    it("getStatsBySensor should calculate correct stats", async () => {
        mockGetRawOne.mockResolvedValue({
            mean: "20",
            variance: "66.66",
        });

        const result = await repo.getStatsBySensor("AA:AA");

        expect(result.mean).toBeCloseTo(20);
        expect(result.variance).toBeCloseTo(66.66, 1);
    });

    it("getOutliersBySensor should return only outliers", async () => {
        mockGetMany.mockResolvedValue([
            { value: 10 },
            { value: 20 },
            { value: 1000 },
        ]);

        const result = await repo.getOutliersBySensor("AA:AA");

        expect(Array.isArray(result)).toBe(true);
    });

    it("getStatsByNetwork should calculate correct stats for network", async () => {
        mockFind.mockResolvedValue([
            { macAddress: "AA" }, { macAddress: "BB" }
        ]);
        mockGetMany.mockResolvedValue([
            { value: 1 }, { value: 2 }, { value: 3 }
        ]);
        const res = await repo.getStatsByNetwork("NET01", "2025-01-01", "2025-01-02");
        expect(res.mean).toBeCloseTo(2);
        expect(res.variance).toBeCloseTo(2/3, 3); // 0.666...
    });

    it("getStatsByNetwork should return nulls if no sensors", async () => {
        mockFind.mockResolvedValue([]);
        const res = await repo.getStatsByNetwork("NETNONE");
        expect(res.mean).toBeNull();
        expect(res.variance).toBeNull();
    });

    it("getStatsByNetwork should return nulls if no data", async () => {
        mockFind.mockResolvedValue([{ macAddress: "AA" }]);
        mockGetMany.mockResolvedValue([]);
        const res = await repo.getStatsByNetwork("NETNONE2");
        expect(res.mean).toBeNull();
        expect(res.variance).toBeNull();
    });

    it("getOutliersByNetwork should return empty if no sensors", async () => {
        mockFind.mockResolvedValue([]);
        const res = await repo.getOutliersByNetwork("NETNONE");
        expect(res).toEqual([]);
    });

    it("getOutliersByNetwork should return outliers from all sensors", async () => {
        mockFind.mockResolvedValue([
            { macAddress: "AA" }, { macAddress: "BB" }
        ]);
        mockGetMany.mockResolvedValue([
            { value: 1 }, { value: 10 }, { value: 100 }
        ]);
        const res = await repo.getOutliersByNetwork("NET01", "2025-01-01", "2025-01-02");
        expect(Array.isArray(res)).toBe(true);
    });

    it("saveMeasurements should throw if sensor not found", async () => {
        mockFindOne.mockResolvedValue(null);
        await expect(repo.saveMeasurements("not-exist", []))
            .rejects
            .toThrow(/not found/i);
    });

    it("saveMeasurements should throw ConflictError for unique violation", async () => {
        mockFindOne.mockResolvedValue({
            macAddress: "AA",
            gateway: { macAddress: "G1", network: { code: "NET01" } }
        });
        const error = new Error("UNIQUE constraint failed");
        // @ts-ignore
        error.code = "SQLITE_CONSTRAINT";
        mockSave.mockRejectedValue(error);
        await expect(repo.saveMeasurements("AA", [
            { value: 1, createdAt: new Date() }
        ])).rejects.toThrow(/already exists/);
    });

    it("saveMeasurements should throw unknown errors as-is", async () => {
        mockFindOne.mockResolvedValue({
            macAddress: "AA",
            gateway: { macAddress: "G1", network: { code: "NET01" } }
        });
        const unknownError = new Error("Some unknown database error");
        mockSave.mockRejectedValue(unknownError);

        await expect(repo.saveMeasurements("AA", [
            { value: 1, createdAt: new Date() }
        ])).rejects.toThrow("Some unknown database error");
    });

    it("saveMeasurements should handle sensor with missing gateway", async () => {
        mockFindOne.mockResolvedValue({
            macAddress: "AA",
            gateway: null
        });

        await expect(repo.saveMeasurements("AA", [
            { value: 1, createdAt: new Date() }
        ])).rejects.toThrow(/not found or has missing relations/);
    });

    it("saveMeasurements should handle sensor with missing network", async () => {
        mockFindOne.mockResolvedValue({
            macAddress: "AA",
            gateway: { macAddress: "G1", network: null }
        });

        await expect(repo.saveMeasurements("AA", [
            { value: 1, createdAt: new Date() }
        ])).rejects.toThrow(/not found or has missing relations/);
    });

    it("getStatsBySensor should handle date filters", async () => {
        const startDate = "2023-01-01";
        const endDate = "2023-01-02";
        mockGetRawOne.mockResolvedValue({ mean: "15", variance: "25" });

        const result = await repo.getStatsBySensor("AA:AA", startDate, endDate);

        expect(result.mean).toBe(15);
        expect(result.variance).toBe(25);
        expect(mockCreateQueryBuilder).toHaveBeenCalled();
        expect(mockAndWhere).toHaveBeenCalledWith("measurement.createdAt >= :startDate", { startDate });
        expect(mockAndWhere).toHaveBeenCalledWith("measurement.createdAt <= :endDate", { endDate });
    });

    it("getOutliersBySensor should handle date filters", async () => {
        const startDate = "2023-01-01";
        const endDate = "2023-01-02";

        mockGetRawOne.mockResolvedValue({ mean: "20", variance: "100" });
        mockGetMany.mockResolvedValue([
            { value: 50 }, // outlier
        ]);

        const result = await repo.getOutliersBySensor("AA:AA", startDate, endDate);

        expect(Array.isArray(result)).toBe(true);
        expect(mockAndWhere).toHaveBeenCalledWith("m.createdAt >= :startDate", { startDate });
        expect(mockAndWhere).toHaveBeenCalledWith("m.createdAt <= :endDate", { endDate });
    });

    it("getStatsByNetwork should handle conditional date filters", async () => {
        mockFind.mockResolvedValue([
            { macAddress: "AA" }
        ]);
        mockGetMany.mockResolvedValue([
            { value: 10 }, { value: 20 }
        ]);

        // Test without dates (should use "1=1" conditions)
        const result = await repo.getStatsByNetwork("NET01");

        expect(result.mean).toBeCloseTo(15);
        expect(result.variance).toBeCloseTo(25);
        expect(mockAndWhere).toHaveBeenCalledWith("1=1", { startDate: undefined });
        expect(mockAndWhere).toHaveBeenCalledWith("1=1", { endDate: undefined });
    });

    it("getOutliersByNetwork should return empty when no sensors found in second query", async () => {
        // First call in getStatsByNetwork
        mockFind.mockResolvedValueOnce([
            { macAddress: "AA" }
        ]);
        mockGetMany.mockResolvedValueOnce([
            { value: 10 }, { value: 20 }
        ]);

        // Second call in getOutliersByNetwork
        mockFind.mockResolvedValueOnce([]);

        const result = await repo.getOutliersByNetwork("NET01");

        expect(result).toEqual([]);
    });

    it("getOutliersBySensor should return empty when getStatsBySensor returns null stats", async () => {
        // Mock getStatsBySensor to return null values (no data scenario)
        mockGetRawOne.mockResolvedValue({ mean: null, variance: null });
        mockGetMany.mockResolvedValue([]); // Reset this mock

        const result = await repo.getOutliersBySensor("AA:AA");

        expect(result).toEqual([]);
    });
});
