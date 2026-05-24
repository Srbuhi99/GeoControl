jest.mock('@middlewares/authMiddleware', () => ({
    authenticateUser: (_roles?: any[]) => (req: any, res: any, next: any) => {
        req.user = {type: 'Admin'};
        next();
    }
}));

import request from 'supertest';
import express from 'express';
import measurementRoutes from '../../../src/routes/measurementRoutes';
import {MeasurementRepository} from '@repositories/MeasurementRepository';
import AppError from '@models/errors/AppError';
import * as measurementController from '@controllers/measurementController';
import * as sensorRepoModule from '@repositories/SensorRepository';

const mockFindOne = jest.fn();
const mockFind = jest.fn();
const mockFindBy = jest.fn();
const mockNetworkFindOne = jest.fn();

jest.mock('@config', () => ({
    CONFIG: {
        ROUTES: {
            V1_SENSORS: '/measurements/sensor',
            V1_NETWORKS: '/measurements/network'
        }
    }
}));

jest.mock('@database', () => ({
    AppDataSource: {
        getRepository: (entity: any) => {
            if (entity.name === 'SensorDAO') {
                return {findOne: mockFindOne, find: mockFind, findBy: mockFindBy};
            }
            if (entity.name === 'NetworkDAO') {
                return {findOne: mockNetworkFindOne};
            }
            if (entity.name === 'MeasurementDAO') {
                return {
                    save: jest.fn(),
                    createQueryBuilder: jest.fn(() => ({
                        innerJoinAndSelect: jest.fn().mockReturnThis(),
                        where: jest.fn().mockReturnThis(),
                        andWhere: jest.fn().mockReturnThis(),
                        getMany: jest.fn().mockResolvedValue([])
                    }))
                };
            }
            return {
                save: jest.fn(),
                createQueryBuilder: jest.fn()
            };
        }
    }
}));

describe('Measurement Controller Integration Tests', () => {
    let app: express.Application;

    const mockGetMeasurementsBySensor = jest.fn();
    const mockGetStatsBySensor = jest.fn();
    const mockGetOutliersBySensor = jest.fn();

    beforeAll(() => {
        jest.spyOn(MeasurementRepository.prototype, 'getMeasurementsBySensor')
            .mockImplementation(mockGetMeasurementsBySensor);
        jest.spyOn(MeasurementRepository.prototype, 'getStatsBySensor')
            .mockImplementation(mockGetStatsBySensor);
        jest.spyOn(MeasurementRepository.prototype, 'getOutliersBySensor')
            .mockImplementation(mockGetOutliersBySensor);
    });

    beforeEach(() => {
        app = express();
        app.use(express.json());
        app.use(measurementRoutes);

        app.use((err: any, req: any, res: any, next: any) => {
            if (err instanceof AppError) {
                res.status(err.status).json({error: err.message});
            } else if (err.name === 'NotFoundError' || (err.status && err.status === 404)) {
                res.status(404).json({error: err.message || 'Not found'});
            } else {
                res.status(500).json({error: err.message});
            }
        });

        jest.clearAllMocks();

        mockFindOne.mockResolvedValue({
            macAddress: '11:22:33:44:55:66',
            gateway: {
                macAddress: '00:11:22:33:44:55',
                network: {code: 'NET01'}
            }
        });
    });

    describe('GET /measurements/sensor/:sensorMac/measurements', () => {
        it('should return measurement list for a sensor', async () => {
            const fixedDate = new Date('2025-05-29T05:17:01.206Z');
            mockGetMeasurementsBySensor.mockResolvedValue([
                {createdAt: fixedDate, value: 42, isOutlier: false},
                {createdAt: fixedDate, value: 43, isOutlier: false}
            ]);

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements')
                .expect(200);

            expect(res.body.measurements).toEqual([
                {createdAt: fixedDate.toISOString(), value: 42, isOutlier: false},
                {createdAt: fixedDate.toISOString(), value: 43, isOutlier: false}
            ]);
        });

        it('should return empty array if no data found', async () => {
            mockGetMeasurementsBySensor.mockResolvedValue([]);

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements')
                .expect(200);

            expect(res.body.measurements).toEqual([]);
        });

        it('should return 500 on error', async () => {
            mockGetMeasurementsBySensor.mockRejectedValue(new Error('DB error'));

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements')
                .expect(500);

            expect(res.body).toEqual({error: 'DB error'});
        });

        // 404
        it('should return 404 if sensor not found (measurements)', async () => {
            mockFindOne.mockResolvedValue(null);

            const res = await request(app)
                .get('/measurements/sensor/00:00:00:00:00:00/measurements')
                .expect(404);

            expect(res.body.error).toMatch(/not found/i);
        });
    });

    describe('GET /measurements/sensor/:sensorMac/stats', () => {
        it('should return stats for a sensor', async () => {
            const fixedDate = new Date('2025-05-29T05:17:01.206Z');
            const mockStats = {
                startDate: fixedDate,
                endDate: fixedDate,
                mean: 42.5,
                variance: 0.25,
                upperThreshold: 43,
                lowerThreshold: 42
            };
            mockGetStatsBySensor.mockResolvedValue(mockStats);

            mockGetMeasurementsBySensor.mockResolvedValue([
                {createdAt: fixedDate, value: 42.5}
            ]);

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/stats')
                .expect(200);

            expect(res.body).toEqual({
                startDate: fixedDate.toISOString(),
                endDate: fixedDate.toISOString(),
                mean: 42.5,
                variance: 0,
                upperThreshold: 42.5,
                lowerThreshold: 42.5
            });
        });

        it('should return 500 on error', async () => {
            jest.spyOn(measurementController, 'getSensorStats').mockRejectedValue(new Error('DB error'));

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/stats')
                .expect(500);

            expect(res.body).toEqual({error: 'DB error'});
        });
    });

    describe('GET /measurements/sensor/:sensorMac/outliers', () => {
        it('should return empty array if there are no outliers (even with extreme values in a small array)', async () => {
            const fixedDate = new Date('2025-05-29T05:17:01.206Z');
            mockGetMeasurementsBySensor.mockResolvedValue([
                {createdAt: fixedDate, value: 10},
                {createdAt: fixedDate, value: 10},
                {createdAt: fixedDate, value: 10},
                {createdAt: fixedDate, value: 14_000_000}
            ]);
            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/outliers')
                .expect(200);

            expect(Array.isArray(res.body.measurements)).toBe(true);
            expect(res.body.measurements.length).toBe(0);
        });

        it('should return empty array if no outliers', async () => {
            mockGetMeasurementsBySensor.mockResolvedValue([]);
            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/outliers')
                .expect(200);
            expect(res.body.measurements).toEqual([]);
        });

        it('should return 500 on error', async () => {
            mockGetMeasurementsBySensor.mockRejectedValue(new Error('DB error'));
            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/outliers')
                .expect(500);
            expect(res.body).toEqual({error: 'DB error'});
        });

        // 404
        it('should return 404 if sensor not found (outliers)', async () => {
            mockFindOne.mockResolvedValue(null);

            const res = await request(app)
                .get('/measurements/sensor/00:00:00:00:00:00/outliers')
                .expect(404);

            expect(res.body.error).toMatch(/not found/i);
        });
    });

    describe('GET /measurements/network/:networkCode/measurements', () => {
        it('should return measurements for all sensors in a network', async () => {
            const fixedDate = new Date('2025-05-29T05:17:01.206Z');
            mockFind.mockResolvedValue([{macAddress: '11:22:33:44:55:66'}]);
            mockGetMeasurementsBySensor.mockResolvedValue([
                {createdAt: fixedDate, value: 42, isOutlier: false}
            ]);
            mockNetworkFindOne.mockResolvedValue({code: 'NET01'});

            const res = await request(app)
                .get('/measurements/network/NET01/measurements')
                .expect(200);

            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body[0].sensorMacAddress).toBe('11:22:33:44:55:66');
        });

        it('should return 500 on error', async () => {
            mockFind.mockRejectedValue(new Error('DB error'));
            const res = await request(app)
                .get('/measurements/network/NET01/measurements')
                .expect(500);
            expect(res.body).toEqual({error: 'DB error'});
        });

        it('should return 404 if network not found (measurements)', async () => {
            mockNetworkFindOne.mockResolvedValue(null);
            mockFind.mockResolvedValue([]);
            const res = await request(app)
                .get('/measurements/network/NET404/measurements')
                .expect(404);

            expect(res.body.error).toMatch(/network.*not found/i);
        });
    });

    describe('GET /measurements/network/:networkCode/stats', () => {
        it('should return stats for all sensors in a network', async () => {
            const fixedDate = new Date('2025-05-29T05:17:01.206Z');
            mockNetworkFindOne.mockResolvedValue({code: 'NET01'});
            mockFind.mockResolvedValue([
                {macAddress: '11:22:33:44:55:66'}
            ]);
            mockGetMeasurementsBySensor.mockResolvedValue([
                {createdAt: fixedDate, value: 42}
            ]);
            const res = await request(app)
                .get('/measurements/network/NET01/stats')
                .expect(200);

            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body[0].stats.mean).toBe(42);
        });

        it('should return 500 on error', async () => {
            mockFind.mockRejectedValue(new Error('DB error'));
            const res = await request(app)
                .get('/measurements/network/NET01/stats')
                .expect(500);
            expect(res.body).toEqual({error: 'DB error'});
        });

        it('should return empty array if network not found (stats)', async () => {
            mockNetworkFindOne.mockResolvedValue({code: 'NET404'});
            mockFind.mockResolvedValue([]);
            const res = await request(app)
                .get('/measurements/network/NET404/stats')
                .expect(200);

            expect(res.body).toEqual([]);
        });

    });

    describe('GET /measurements/network/:networkCode/outliers', () => {
        it('should return outliers for all sensors in a network', async () => {
            const fixedDate = new Date('2025-05-29T05:17:01.206Z');
            mockNetworkFindOne.mockResolvedValue({code: 'NET01'});
            mockFind.mockResolvedValue([
                {macAddress: '11:22:33:44:55:66'}
            ]);
            mockGetMeasurementsBySensor.mockResolvedValue([
                {createdAt: fixedDate, value: 100},
                {createdAt: fixedDate, value: 100},
                {createdAt: fixedDate, value: 100},
                {createdAt: fixedDate, value: 100},
                {createdAt: fixedDate, value: 100},
                {createdAt: fixedDate, value: 100000}
            ]);
            const res = await request(app)
                .get('/measurements/network/NET01/outliers')
                .expect(200);

            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body[0].sensorMacAddress).toBe('11:22:33:44:55:66');
            expect(res.body[0].measurements.length).toBe(1);
            expect(res.body[0].measurements[0].value).toBe(100000);
        });

        it('should return 500 on error', async () => {
            mockFind.mockRejectedValue(new Error('DB error'));
            const res = await request(app)
                .get('/measurements/network/NET01/outliers')
                .expect(500);
            expect(res.body).toEqual({error: 'DB error'});
        });

        it('should return 200 and empty array if network not found (outliers)', async () => {
            mockNetworkFindOne.mockResolvedValue({code: 'NET404'});
            mockFind.mockResolvedValue([]);
            const res = await request(app)
                .get('/measurements/network/NET404/outliers')
                .expect(200);

            expect(res.body).toEqual([]);
        });
    });

    // Core error handling tests
    it('should throw NotFoundError if sensor not found (getMeasurementsForSensor)', async () => {
        mockFindOne.mockResolvedValue(null);
        await expect(
            measurementController.getMeasurementsForSensor('non-existent-mac')
        ).rejects.toThrow(/not found/i);
    });

    it('should throw NotFoundError if network not found (getMeasurementsForNetwork)', async () => {
        mockNetworkFindOne.mockResolvedValue(null);
        mockFind.mockResolvedValue([]);

        await expect(
            measurementController.getMeasurementsForNetwork(undefined, undefined, undefined, 'NO_NETWORK')
        ).rejects.toThrow(/network.*not found/i);
    });

    it('should throw NotFoundError if no sensors in getNetworkOutliers', async () => {
        jest.spyOn(sensorRepoModule.SensorRepository.prototype, 'findByNetworkCode')
            .mockResolvedValue([]);

        await expect(
            measurementController.getNetworkOutliers('NO_NETWORK')
        ).rejects.toThrow(/network.*not found/i);

        jest.restoreAllMocks();
    });

    it('should throw NotFoundError if sensor not found with network and gateway', async () => {
        mockFindOne.mockResolvedValue(null);
        await expect(
            measurementController.getMeasurementsForSensor(
                'no-mac',
                undefined,
                undefined,
                'NO_NETWORK',
                'NO_GATEWAY'
            )
        ).rejects.toThrow(/not found/i);
    });

    it('should return [] if sensorMacsRaw is empty string', async () => {
        const result = await measurementController.getMeasurementsForNetwork('');
        expect(result).toEqual([]);
    });

    // Targeted tests to increase branch coverage above 95%
    describe('Branch coverage improvement tests', () => {
        const mockSaveMeasurements = jest.fn();

        beforeEach(() => {
            jest.spyOn(MeasurementRepository.prototype, 'saveMeasurements')
                .mockImplementation(mockSaveMeasurements);
        });

        // Test addMeasurements function - all conditional branches
        it('should add measurements without networkCode or gatewayMac', async () => {
            mockFindOne.mockResolvedValue({
                macAddress: '11:22:33:44:55:66',
                gateway: { macAddress: '00:11:22:33:44:55', network: {code: 'NET01'} }
            });
            mockSaveMeasurements.mockResolvedValue(undefined);

            const data = [{value: 42, timestamp: new Date()}];
            await measurementController.addMeasurements('11:22:33:44:55:66', data);
            
            expect(mockSaveMeasurements).toHaveBeenCalledWith('11:22:33:44:55:66', data);
        });

        it('should add measurements with networkCode only', async () => {
            mockFindOne.mockResolvedValue({
                macAddress: '11:22:33:44:55:66',
                gateway: { macAddress: '00:11:22:33:44:55', network: {code: 'NET01'} }
            });
            mockSaveMeasurements.mockResolvedValue(undefined);

            const data = [{value: 42, timestamp: new Date()}];
            await measurementController.addMeasurements('11:22:33:44:55:66', data, 'NET01');
            
            expect(mockSaveMeasurements).toHaveBeenCalledWith('11:22:33:44:55:66', data);
        });

        it('should add measurements with gatewayMac only', async () => {
            mockFindOne.mockResolvedValue({
                macAddress: '11:22:33:44:55:66',
                gateway: { macAddress: '00:11:22:33:44:55', network: {code: 'NET01'} }
            });
            mockSaveMeasurements.mockResolvedValue(undefined);

            const data = [{value: 42, timestamp: new Date()}];
            await measurementController.addMeasurements('11:22:33:44:55:66', data, undefined, '00:11:22:33:44:55');
            
            expect(mockSaveMeasurements).toHaveBeenCalledWith('11:22:33:44:55:66', data);
        });

        it('should add measurements with both networkCode and gatewayMac', async () => {
            mockFindOne.mockResolvedValue({
                macAddress: '11:22:33:44:55:66',
                gateway: { macAddress: '00:11:22:33:44:55', network: {code: 'NET01'} }
            });
            mockSaveMeasurements.mockResolvedValue(undefined);

            const data = [{value: 42, timestamp: new Date()}];
            await measurementController.addMeasurements('11:22:33:44:55:66', data, 'NET01', '00:11:22:33:44:55');
            
            expect(mockSaveMeasurements).toHaveBeenCalledWith('11:22:33:44:55:66', data);
        });

        // Error handling in addMeasurements
        it('should throw NotFoundError when sensor not found in addMeasurements', async () => {
            mockFindOne.mockResolvedValue(null);
            const data = [{value: 42, timestamp: new Date()}];
            
            await expect(
                measurementController.addMeasurements('non-existent', data)
            ).rejects.toThrow(/not found/i);
        });

        it('should throw NotFoundError with network context in addMeasurements', async () => {
            mockFindOne.mockResolvedValue(null);
            const data = [{value: 42, timestamp: new Date()}];
            
            await expect(
                measurementController.addMeasurements('non-existent', data, 'NET01')
            ).rejects.toThrow(/in network NET01.*not found/i);
        });

        it('should throw NotFoundError with gateway context in addMeasurements', async () => {
            mockFindOne.mockResolvedValue(null);
            const data = [{value: 42, timestamp: new Date()}];
            
            await expect(
                measurementController.addMeasurements('non-existent', data, undefined, 'gateway-mac')
            ).rejects.toThrow(/and gateway gateway-mac.*not found/i);
        });

        it('should throw NotFoundError with both network and gateway context in addMeasurements', async () => {
            mockFindOne.mockResolvedValue(null);
            const data = [{value: 42, timestamp: new Date()}];
            
            await expect(
                measurementController.addMeasurements('non-existent', data, 'NET01', 'gateway-mac')
            ).rejects.toThrow(/in network NET01.*and gateway gateway-mac.*not found/i);
        });

        // Test calculateStats branches
        it('should handle empty measurements for calculateStats default branch', async () => {
            mockGetMeasurementsBySensor.mockResolvedValue([]);

            const result = await measurementController.getMeasurementsForSensor('11:22:33:44:55:66');
            
            expect(result.stats.mean).toBe(0);
            expect(result.stats.variance).toBe(0);
            expect(result.stats.upperThreshold).toBe(0);
            expect(result.stats.lowerThreshold).toBe(0);
        });

        // Test normalizeSensorMacs branches
        it('should handle string input with comma separation in getMeasurementsForNetwork', async () => {
            mockNetworkFindOne.mockResolvedValue({code: 'NET01'});
            mockFind.mockResolvedValue([{macAddress: 'A'}, {macAddress: 'B'}]);
            mockGetMeasurementsBySensor.mockResolvedValue([{value: 42, createdAt: new Date()}]);

            const result = await measurementController.getMeasurementsForNetwork('A,B', undefined, undefined, 'NET01');
            expect(result.length).toBe(2);
        });

        it('should handle array input directly in getMeasurementsForNetwork', async () => {
            mockNetworkFindOne.mockResolvedValue({code: 'NET01'});
            mockFind.mockResolvedValue([{macAddress: 'A'}, {macAddress: 'B'}]);
            mockGetMeasurementsBySensor.mockResolvedValue([{value: 42, createdAt: new Date()}]);

            const result = await measurementController.getMeasurementsForNetwork(['A', 'B'], undefined, undefined, 'NET01');
            expect(result.length).toBe(2);
        });

        it('should handle undefined input in getMeasurementsForNetwork', async () => {
            mockNetworkFindOne.mockResolvedValue({code: 'NET01'});
            mockFind.mockResolvedValue([{macAddress: 'A'}]);
            mockGetMeasurementsBySensor.mockResolvedValue([{value: 42, createdAt: new Date()}]);

            const result = await measurementController.getMeasurementsForNetwork(undefined, undefined, undefined, 'NET01');
            expect(result.length).toBe(1);
        });

        // Test conditional branches in getMeasurementsForNetwork
        it('should handle sensor filtering when no networkCode provided', async () => {
            mockFindBy.mockResolvedValue([{macAddress: 'A'}]);
            mockGetMeasurementsBySensor.mockResolvedValue([{value: 42, createdAt: new Date()}]);

            const result = await measurementController.getMeasurementsForNetwork(['A', 'B']);
            expect(result.length).toBe(1);
        });

        it('should handle empty sensor list when no networkCode provided', async () => {
            const result = await measurementController.getMeasurementsForNetwork([]);
            expect(result).toEqual([]);
        });

        // Test conditional branches for sensor lookup parameters
        it('should handle sensor lookup with networkCode parameter', async () => {
            mockFindOne.mockResolvedValue({
                macAddress: '11:22:33:44:55:66',
                gateway: { macAddress: '00:11:22:33:44:55', network: {code: 'NET01'} }
            });
            mockGetMeasurementsBySensor.mockResolvedValue([
                {createdAt: new Date(), value: 42}
            ]);

            const result = await measurementController.getMeasurementsForSensor(
                '11:22:33:44:55:66',
                undefined,
                undefined,
                'NET01'
            );
            expect(result.sensorMacAddress).toBe('11:22:33:44:55:66');
        });

        it('should handle sensor lookup with gatewayMac parameter', async () => {
            mockFindOne.mockResolvedValue({
                macAddress: '11:22:33:44:55:66',
                gateway: { macAddress: '00:11:22:33:44:55', network: {code: 'NET01'} }
            });
            mockGetMeasurementsBySensor.mockResolvedValue([
                {createdAt: new Date(), value: 42}
            ]);

            const result = await measurementController.getMeasurementsForSensor(
                '11:22:33:44:55:66',
                undefined,
                undefined,
                undefined,
                '00:11:22:33:44:55'
            );
            expect(result.sensorMacAddress).toBe('11:22:33:44:55:66');
        });

        it('should handle both networkCode and gatewayMac in getMeasurementsForSensor', async () => {
            mockFindOne.mockResolvedValue({
                macAddress: '11:22:33:44:55:66',
                gateway: { macAddress: '00:11:22:33:44:55', network: {code: 'NET01'} }
            });
            mockGetMeasurementsBySensor.mockResolvedValue([
                {createdAt: new Date(), value: 42}
            ]);

            const result = await measurementController.getMeasurementsForSensor(
                '11:22:33:44:55:66',
                undefined,
                undefined,
                'NET01',
                '00:11:22:33:44:55'
            );
            expect(result.sensorMacAddress).toBe('11:22:33:44:55:66');
        });

        // Test date parameters
        it('should handle startDate parameter in getMeasurementsForSensor', async () => {
            const fixedDate = new Date('2025-05-29T05:17:01.206Z');
            mockGetMeasurementsBySensor.mockResolvedValue([
                {createdAt: fixedDate, value: 42}
            ]);

            const result = await measurementController.getMeasurementsForSensor(
                '11:22:33:44:55:66',
                fixedDate.toISOString()
            );
            expect(result.sensorMacAddress).toBe('11:22:33:44:55:66');
        });

        it('should handle endDate parameter in getMeasurementsForSensor', async () => {
            const fixedDate = new Date('2025-05-29T05:17:01.206Z');
            mockGetMeasurementsBySensor.mockResolvedValue([
                {createdAt: fixedDate, value: 42}
            ]);

            const result = await measurementController.getMeasurementsForSensor(
                '11:22:33:44:55:66',
                undefined,
                fixedDate.toISOString()
            );
            expect(result.sensorMacAddress).toBe('11:22:33:44:55:66');
        });
    });
});