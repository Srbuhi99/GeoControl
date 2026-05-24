import {
    createErrorDTO,
    createTokenDTO,
    createUserDTO,
    mapUserDAOToDTO,
    mapNetworkDAOToDTO,
    createGatewayDTO,
    mapGatewayDAOToDTO,
    createSensorDTO,
    mapSensorDAOToDTO,
    mapMeasurementDAOToDTO
} from "@services/mapperService";

import { UserDAO } from "@models/dao/UserDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { SensorDAO } from "@dao/SensorDAO";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { UserType } from "@models/UserType";
import { AppError } from "@errors/AppError";

describe("MapperService", () => {
    
    describe("createErrorDTO", () => {
        it("should create error DTO with all fields", () => {
            const result = createErrorDTO(400, "Bad Request", "BadRequestError");
            
            expect(result).toEqual({
                code: 400,
                message: "Bad Request",
                name: "BadRequestError"
            });
        });

        it("should create error DTO with only code", () => {
            const result = createErrorDTO(500);
            
            expect(result).toEqual({
                code: 500
            });
        });

        it("should create error DTO with code and message", () => {
            const result = createErrorDTO(404, "Not Found");
            
            expect(result).toEqual({
                code: 404,
                message: "Not Found"
            });
        });

        it("should create error DTO with code and name", () => {
            const result = createErrorDTO(401, undefined, "UnauthorizedError");
            
            expect(result).toEqual({
                code: 401,
                name: "UnauthorizedError"
            });
        });
    });

    describe("createTokenDTO", () => {
        it("should create token DTO", () => {
            const token = "abc123token";
            const result = createTokenDTO(token);
            
            expect(result).toEqual({
                token: "abc123token"
            });
        });

        it("should create token DTO with empty string", () => {
            const result = createTokenDTO("");
            
            expect(result).toEqual({
                token: ""
            });
        });
    });

    describe("createUserDTO", () => {
        it("should create user DTO with all fields", () => {
            const result = createUserDTO("testuser", UserType.Admin, "password123");
            
            expect(result).toEqual({
                username: "testuser",
                type: UserType.Admin,
                password: "password123"
            });
        });

        it("should create user DTO without password", () => {
            const result = createUserDTO("viewer", UserType.Viewer);
            
            expect(result).toEqual({
                username: "viewer",
                type: UserType.Viewer
            });
        });

        it("should create user DTO with undefined password", () => {
            const result = createUserDTO("operator", UserType.Operator, undefined);
            
            expect(result).toEqual({
                username: "operator",
                type: UserType.Operator
            });
        });
    });

    describe("mapUserDAOToDTO", () => {
        it("should map UserDAO to UserDTO", () => {
            const userDAO = new UserDAO();
            userDAO.username = "testuser";
            userDAO.type = UserType.Admin;
            userDAO.password = "hashedPassword";
            
            const result = mapUserDAOToDTO(userDAO);
            
            expect(result).toEqual({
                username: "testuser",
                type: UserType.Admin
            });
            expect(result.password).toBeUndefined();
        });

        it("should map UserDAO with Viewer type", () => {
            const userDAO = new UserDAO();
            userDAO.username = "viewer";
            userDAO.type = UserType.Viewer;
            
            const result = mapUserDAOToDTO(userDAO);
            
            expect(result).toEqual({
                username: "viewer",
                type: UserType.Viewer
            });
        });
    });

    describe("mapNetworkDAOToDTO", () => {
        it("should map NetworkDAO to NetworkDTO with all fields", () => {
            const gatewayDAO = new GatewayDAO();
            gatewayDAO.macAddress = "00:11:22:33:44:55";
            gatewayDAO.name = "Gateway 1";
            gatewayDAO.description = "Test Gateway";
            gatewayDAO.sensors = [];

            const networkDAO = new NetworkDAO();
            networkDAO.code = "NET01";
            networkDAO.name = "Network 1";
            networkDAO.description = "Test Network";
            networkDAO.gateways = [gatewayDAO];
            
            const result = mapNetworkDAOToDTO(networkDAO);
            
            expect(result.code).toBe("NET01");
            expect(result.name).toBe("Network 1");
            expect(result.description).toBe("Test Network");
            expect(result.gateways).toHaveLength(1);
        });

        it("should map NetworkDAO without optional fields", () => {
            const networkDAO = new NetworkDAO();
            networkDAO.code = "NET02";
            networkDAO.name = "Network 2";
            
            const result = mapNetworkDAOToDTO(networkDAO);
            
            expect(result).toEqual({
                code: "NET02",
                name: "Network 2"
            });
        });

        it("should throw AppError for null networkDAO", () => {
            expect(() => mapNetworkDAOToDTO(null as any)).toThrow(AppError);
            expect(() => mapNetworkDAOToDTO(null as any)).toThrow("Invalid NetworkDAO provided");
        });

        it("should throw AppError for undefined networkDAO", () => {
            expect(() => mapNetworkDAOToDTO(undefined as any)).toThrow(AppError);
            expect(() => mapNetworkDAOToDTO(undefined as any)).toThrow("Invalid NetworkDAO provided");
        });

        it("should throw AppError for networkDAO without code", () => {
            const networkDAO = new NetworkDAO();
            networkDAO.name = "Network without code";
            
            expect(() => mapNetworkDAOToDTO(networkDAO)).toThrow(AppError);
            expect(() => mapNetworkDAOToDTO(networkDAO)).toThrow("Invalid NetworkDAO provided");
        });

        it("should throw AppError for networkDAO with empty code", () => {
            const networkDAO = new NetworkDAO();
            networkDAO.code = "";
            networkDAO.name = "Network with empty code";
            
            expect(() => mapNetworkDAOToDTO(networkDAO)).toThrow(AppError);
            expect(() => mapNetworkDAOToDTO(networkDAO)).toThrow("Invalid NetworkDAO provided");
        });
    });

    describe("createGatewayDTO", () => {
        it("should create gateway DTO with all fields", () => {
            const sensors = [
                {
                    macAddress: "AA:BB:CC:DD:EE:FF",
                    name: "Sensor 1",
                    variable: "temperature",
                    unit: "C"
                }
            ];
            
            const result = createGatewayDTO(
                "00:11:22:33:44:55",
                "Gateway 1",
                "Test Gateway",
                sensors
            );
            
            expect(result).toEqual({
                macAddress: "00:11:22:33:44:55",
                name: "Gateway 1",
                description: "Test Gateway",
                sensors: sensors
            });
        });

        it("should create gateway DTO with no fields", () => {
            const result = createGatewayDTO();
            
            expect(result).toEqual({});
        });

        it("should create gateway DTO with only MAC address", () => {
            const result = createGatewayDTO("00:11:22:33:44:55");
            
            expect(result).toEqual({
                macAddress: "00:11:22:33:44:55"
            });
        });

        it("should create gateway DTO with empty sensors array excluded", () => {
            const result = createGatewayDTO(
                "00:11:22:33:44:55",
                "Gateway 1",
                "Test Gateway",
                []
            );
            
            expect(result).toEqual({
                macAddress: "00:11:22:33:44:55",
                name: "Gateway 1",
                description: "Test Gateway"
            });
            expect(result.sensors).toBeUndefined();
        });

        it("should keep non-empty arrays", () => {
            const sensors = [{ macAddress: "AA:BB:CC:DD:EE:FF", name: "Sensor 1", variable: "temperature", unit: "C" }];
            const result = createGatewayDTO("00:11:22:33:44:55", "Gateway", "Desc", sensors);
            
            expect(result.sensors).toBeDefined();
            expect(result.sensors).toEqual(sensors);
        });
    });

    describe("mapGatewayDAOToDTO", () => {
        it("should map GatewayDAO to GatewayDTO", () => {
            const gatewayDAO = new GatewayDAO();
            gatewayDAO.macAddress = "00:11:22:33:44:55";
            gatewayDAO.name = "Gateway 1";
            gatewayDAO.description = "Test Gateway";
            gatewayDAO.sensors = [];
            
            const result = mapGatewayDAOToDTO(gatewayDAO);
            
            expect(result).toEqual({
                macAddress: "00:11:22:33:44:55",
                name: "Gateway 1",
                description: "Test Gateway"
            });
        });

        it("should map GatewayDAO with minimal data", () => {
            const gatewayDAO = new GatewayDAO();
            gatewayDAO.macAddress = "00:11:22:33:44:55";
            
            const result = mapGatewayDAOToDTO(gatewayDAO);
            
            expect(result).toEqual({
                macAddress: "00:11:22:33:44:55"
            });
        });
    });

    describe("createSensorDTO", () => {
        it("should create sensor DTO with all fields", () => {
            const result = createSensorDTO(
                "AA:BB:CC:DD:EE:FF",
                "00:11:22:33:44:55",
                "Sensor 1",
                "Temperature Sensor",
                "temperature",
                "C"
            );
            
            // Note: The actual return type is SensorDTO which may not include all these fields
            // This tests the createSensorDTO function behavior, even if some fields get filtered out
            expect(result.macAddress).toBe("AA:BB:CC:DD:EE:FF");
            expect(result.name).toBe("Sensor 1");
            expect(result.description).toBe("Temperature Sensor");
            expect(result.variable).toBe("temperature");
            expect(result.unit).toBe("C");
        });

        it("should create sensor DTO with no fields", () => {
            const result = createSensorDTO();
            
            expect(result).toEqual({});
        });

        it("should create sensor DTO with only required fields", () => {
            const result = createSensorDTO("AA:BB:CC:DD:EE:FF", "00:11:22:33:44:55");
            
            expect(result.macAddress).toBe("AA:BB:CC:DD:EE:FF");
        });
    });

    describe("mapSensorDAOToDTO", () => {
        it("should map SensorDAO to SensorDTO", () => {
            const sensorDAO = new SensorDAO();
            sensorDAO.macAddress = "AA:BB:CC:DD:EE:FF";
            sensorDAO.gatewayMac = "00:11:22:33:44:55";
            sensorDAO.name = "Sensor 1";
            sensorDAO.description = "Temperature Sensor";
            sensorDAO.variable = "temperature";
            sensorDAO.unit = "C";
            
            const result = mapSensorDAOToDTO(sensorDAO);
            
            expect(result.macAddress).toBe("AA:BB:CC:DD:EE:FF");
            expect(result.name).toBe("Sensor 1");
            expect(result.description).toBe("Temperature Sensor");
            expect(result.variable).toBe("temperature");
            expect(result.unit).toBe("C");
        });

        it("should map SensorDAO with minimal data", () => {
            const sensorDAO = new SensorDAO();
            sensorDAO.macAddress = "AA:BB:CC:DD:EE:FF";
            sensorDAO.gatewayMac = "00:11:22:33:44:55";
            
            const result = mapSensorDAOToDTO(sensorDAO);
            
            expect(result.macAddress).toBe("AA:BB:CC:DD:EE:FF");
        });
    });

    describe("mapMeasurementDAOToDTO", () => {
        it("should map MeasurementDAO to MeasurementDTO with all fields", () => {
            const measurementDAO = new MeasurementDAO();
            measurementDAO.createdAt = new Date("2025-01-01T00:00:00Z");
            measurementDAO.value = 42.5;
            measurementDAO.isOutlier = true;
            
            const result = mapMeasurementDAOToDTO(measurementDAO);
            
            expect(result).toEqual({
                createdAt: new Date("2025-01-01T00:00:00Z"),
                value: 42.5,
                isOutlier: true
            });
        });

        it("should map MeasurementDAO with minimal data", () => {
            const measurementDAO = new MeasurementDAO();
            measurementDAO.createdAt = new Date("2025-01-01T00:00:00Z");
            measurementDAO.value = 25.0;
            
            const result = mapMeasurementDAOToDTO(measurementDAO);
            
            expect(result).toEqual({
                createdAt: new Date("2025-01-01T00:00:00Z"),
                value: 25.0
            });
        });

        it("should map MeasurementDAO with isOutlier false", () => {
            const measurementDAO = new MeasurementDAO();
            measurementDAO.createdAt = new Date("2025-01-01T00:00:00Z");
            measurementDAO.value = 20.0;
            measurementDAO.isOutlier = false;
            
            const result = mapMeasurementDAOToDTO(measurementDAO);
            
            expect(result).toEqual({
                createdAt: new Date("2025-01-01T00:00:00Z"),
                value: 20.0,
                isOutlier: false
            });
        });

        it("should exclude null isOutlier", () => {
            const measurementDAO = new MeasurementDAO();
            measurementDAO.createdAt = new Date("2025-01-01T00:00:00Z");
            measurementDAO.value = 30.0;
            measurementDAO.isOutlier = null;
            
            const result = mapMeasurementDAOToDTO(measurementDAO);
            
            expect(result).toEqual({
                createdAt: new Date("2025-01-01T00:00:00Z"),
                value: 30.0
            });
            expect(result.isOutlier).toBeUndefined();
        });
    });

    describe("removeNullAttributes (indirect testing)", () => {
        it("should remove null values", () => {
            const result = createUserDTO("test", UserType.Admin, null as any);
            
            expect(result).toEqual({
                username: "test",
                type: UserType.Admin
            });
            expect(result.password).toBeUndefined();
        });

        it("should remove undefined values", () => {
            const result = createSensorDTO("AA:BB:CC:DD:EE:FF", undefined);
            
            expect(result).toEqual({
                macAddress: "AA:BB:CC:DD:EE:FF"
            });
        });

        it("should remove empty arrays", () => {
            const result = createGatewayDTO("00:11:22:33:44:55", "Gateway", "Desc", []);
            
            expect(result).toEqual({
                macAddress: "00:11:22:33:44:55",
                name: "Gateway",
                description: "Desc"
            });
            expect(result.sensors).toBeUndefined();
        });

        it("should keep non-empty arrays", () => {
            const sensors = [{ macAddress: "AA:BB:CC:DD:EE:FF", name: "Sensor 1", variable: "temperature", unit: "C" }];
            const result = createGatewayDTO("00:11:22:33:44:55", "Gateway", "Desc", sensors);
            
            expect(result.sensors).toBeDefined();
            expect(result.sensors).toEqual(sensors);
        });

        it("should keep falsy but valid values", () => {
            const result = createErrorDTO(0, "", "");
            
            expect(result).toEqual({
                code: 0,
                message: "",
                name: ""
            });
        });
    });
}); 