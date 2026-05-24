import request from 'supertest';
import express from 'express';
import measurementRoutes from '../../../src/routes/measurementRoutes';
import * as measurementController from '@controllers/measurementController';
import {UserType} from '@models/UserType';
import {AppError} from '@models/errors/AppError';
import {BadRequestError} from '@models/errors/BadRequestError';
import {ConflictError} from '@models/errors/ConflictError';

jest.mock('@config', () => ({
    CONFIG: {
        DB_TYPE: 'sqlite',
        DB_NAME: ':memory:',
        DB_ENTITIES: [],
        ROUTES: {
            V1_SENSORS: '/measurements/sensor',
            V1_NETWORKS: '/measurements/network'
        }
    }
}));

jest.mock('@database', () => ({
    AppDataSource: {
        getRepository: () => ({
            findOne: jest.fn(),
            save: jest.fn(),
            createQueryBuilder: jest.fn()
        })
    }
}));

jest.mock('@middlewares/authMiddleware', () => ({
    authenticateUser: (allowedTypes?: UserType[]) => (req: any, res: any, next: any) => {
        req.user = {type: req.headers['x-user-type']};
        if (allowedTypes && !allowedTypes.includes(req.user.type)) {
            throw new AppError('Insufficient rights', 403);
        }
        next();
    }
}));

jest.mock('@controllers/measurementController');

describe('Measurement Routes Integration Tests', () => {
    let app: express.Application;

    beforeEach(() => {
        app = express();
        app.use(express.json());
        app.use(measurementRoutes);

        app.use((err: any, req: any, res: any, next: any) => {
            if (err instanceof BadRequestError) {
                res.status(400).json({error: err.message});
            } else if (err instanceof ConflictError) {
                res.status(409).json({error: err.message});
            } else if (err instanceof AppError) {
                res.status(err.status).json({error: err.message});
            } else {
                res.status(500).json({error: err.message});
            }
        });
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /measurements/sensor/:sensorMac/measurements', () => {
        it('should store a new measurement (Admin or Operator)', async () => {
            const payload = [
                {createdAt: new Date().toISOString(), value: 42}
            ];
            (measurementController.addMeasurements as jest.Mock).mockResolvedValue(undefined);

            await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send(payload)
                .expect(201);

            expect(measurementController.addMeasurements)
                .toHaveBeenCalledWith('11:22:33:44:55:66', payload, undefined, undefined);
        });

        it('should return 403 for Viewer', async () => {
            const response = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Viewer)
                .send([
                    {createdAt: new Date().toISOString(), value: 12}
                ])
                .expect(403);

            expect(response.body).toMatchObject({error: 'Insufficient rights'});
        });

        it('should return 400 if payload is not an array', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send({not: "an array"})
                .expect(400);

            expect(res.body).toMatchObject({error: "Payload must be an array of measurements"});
        });

        it('should return 201 for empty array (now allowed)', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send([])
                .expect(201);
        });

        it('should return 400 if measurement is not an object', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send([null])
                .expect(400);

            expect(res.body).toMatchObject({error: "Measurement at index 0 must be an object"});
        });

        it('should return 400 if measurement is a string instead of object', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send(["invalid"])
                .expect(400);

            expect(res.body).toMatchObject({error: "Measurement at index 0 must be an object"});
        });

        it('should return 400 if any measurement is missing createdAt', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send([{value: 42}])
                .expect(400);

            expect(res.body).toMatchObject({error: "createdAt field cannot be empty"});
        });

        it('should return 400 if createdAt is empty string', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send([{createdAt: "", value: 42}])
                .expect(400);

            expect(res.body).toMatchObject({error: "createdAt field cannot be empty"});
        });

        it('should return 400 if any measurement is missing value', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send([{createdAt: new Date().toISOString()}])
                .expect(400);

            expect(res.body).toMatchObject({error: "value field cannot be empty"});
        });

        it('should return 400 if value is empty string', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send([{createdAt: new Date().toISOString(), value: ""}])
                .expect(400);

            expect(res.body).toMatchObject({error: "value field cannot be empty"});
        });

        it('should return 400 if value is not a number', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send([{createdAt: new Date().toISOString(), value: "not-a-number"}])
                .expect(400);

            expect(res.body).toMatchObject({error: "value field must be a valid number"});
        });

        it('should return 400 if value is NaN', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send([{createdAt: new Date().toISOString(), value: null}])
                .expect(400);

            expect(res.body).toMatchObject({error: "value field cannot be empty"});
        });

        it('should return 400 if createdAt is not in ISO 8601 format with timezone', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send([{createdAt: "2025-01-01", value: 42}])
                .expect(400);

            expect(res.body).toMatchObject({
                error: 'createdAt field must be in ISO 8601 format with timezone (e.g., "2025-02-18T15:30:00+01:00" or "2025-02-18T14:30:00Z")'
            });
        });

        it('should return 400 if createdAt is an invalid date', async () => {
            const res = await request(app)
                .post('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Operator)
                .send([{createdAt: "2025-13-99T25:70:70Z", value: 42}])
                .expect(400);

            expect(res.body).toMatchObject({error: "createdAt field contains an invalid date"});
        });

        it('should return 400 for missing sensorMac parameter', async () => {
            const res = await request(app)
                .post('/measurements/sensor/ /measurements')
                .set('x-user-type', UserType.Operator)
                .send([{createdAt: new Date().toISOString(), value: 42}])
                .expect(400);

            expect(res.body).toMatchObject({error: "The following URL parameters are required: sensorMac"});
        });

        it('should return 400 for null sensorMac parameter', async () => {
            const res = await request(app)
                .post('/measurements/sensor/null/measurements')
                .set('x-user-type', UserType.Operator)
                .send([{createdAt: new Date().toISOString(), value: 42}])
                .expect(400);

            expect(res.body).toMatchObject({error: "The following URL parameters are required: sensorMac"});
        });

        it('should return 400 for undefined sensorMac parameter', async () => {
            const res = await request(app)
                .post('/measurements/sensor/undefined/measurements')
                .set('x-user-type', UserType.Operator)
                .send([{createdAt: new Date().toISOString(), value: 42}])
                .expect(400);

            expect(res.body).toMatchObject({error: "The following URL parameters are required: sensorMac"});
        });

        it('should return 400 for empty string sensorMac parameter', async () => {
            const res = await request(app)
                .post('/measurements/sensor/   /measurements')
                .set('x-user-type', UserType.Operator)
                .send([{createdAt: new Date().toISOString(), value: 42}])
                .expect(400);

            expect(res.body).toMatchObject({error: "The following URL parameters are required: sensorMac"});
        });
    });

    describe('GET /measurements/sensor/:sensorMac/measurements', () => {
        it('should return measurements for sensor', async () => {
            const mockMeasurements = [
                {createdAt: '2025-01-01T00:00:00Z', value: 42}
            ];
            (measurementController.getMeasurementsForSensor as jest.Mock)
                .mockResolvedValue(mockMeasurements);

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(res.body).toEqual(mockMeasurements);
        });

        it('should return 400 for missing sensorMac parameter', async () => {
            const res = await request(app)
                .get('/measurements/sensor/ /measurements')
                .set('x-user-type', UserType.Viewer)
                .expect(400);

            expect(res.body).toMatchObject({error: "The following URL parameters are required: sensorMac"});
        });

        it('should return 400 for invalid startDate', async () => {
            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements?startDate=invalid-date')
                .set('x-user-type', UserType.Viewer)
                .expect(400);

            expect(res.body).toMatchObject({error: "startDate must be a valid ISO 8601 date string"});
        });

        it('should return 400 for invalid endDate', async () => {
            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements?endDate=invalid-date')
                .set('x-user-type', UserType.Viewer)
                .expect(400);

            expect(res.body).toMatchObject({error: "endDate must be a valid ISO 8601 date string"});
        });

        it('should return 400 for invalid startDate only', async () => {
            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements?startDate=not-a-date')
                .set('x-user-type', UserType.Viewer)
                .expect(400);

            expect(res.body).toMatchObject({error: "startDate must be a valid ISO 8601 date string"});
        });

        it('should return 400 for invalid endDate only', async () => {
            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements?endDate=not-a-date')
                .set('x-user-type', UserType.Viewer)
                .expect(400);

            expect(res.body).toMatchObject({error: "endDate must be a valid ISO 8601 date string"});
        });


        it('should return 400 if controller throws BadRequestError', async () => {
            (measurementController.getMeasurementsForSensor as jest.Mock).mockImplementation(() => {
                throw new BadRequestError("Bad input");
            });

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Viewer)
                .expect(400);

            expect(res.body).toMatchObject({error: "Bad input"});
        });

        it('should return 409 if controller throws ConflictError', async () => {
            (measurementController.getMeasurementsForSensor as jest.Mock).mockImplementation(() => {
                throw new ConflictError("Already exists");
            });

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Viewer)
                .expect(409);

            expect(res.body).toMatchObject({error: "Already exists"});
        });

        it('should return 500 if controller throws unknown error', async () => {
            (measurementController.getMeasurementsForSensor as jest.Mock).mockImplementation(() => {
                throw new Error("Unexpected");
            });

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Viewer)
                .expect(500);

            expect(res.body).toEqual({error: "Unexpected"});
        });

        it('should return AppError status if controller throws AppError', async () => {
            (measurementController.getMeasurementsForSensor as jest.Mock).mockImplementation(() => {
                throw new AppError("Custom app error", 422);
            });

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Viewer)
                .expect(422);

            expect(res.body).toMatchObject({ error: "Custom app error" });
        });

        it('should work with Admin user on get route (tests default role middleware)', async () => {
            const mockMeasurements = [{createdAt: '2025-01-01T00:00:00Z', value: 42}];
            (measurementController.getMeasurementsForSensor as jest.Mock)
                .mockResolvedValue(mockMeasurements);

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/measurements')
                .set('x-user-type', UserType.Admin)
                .expect(200);

            expect(res.body).toEqual(mockMeasurements);
        });
    });

    describe('GET /measurements/sensor/:sensorMac/stats', () => {
        it('should return stats', async () => {
            const stats = {mean: 23.1, variance: 1.5};
            (measurementController.getSensorStats as jest.Mock).mockResolvedValue(stats);

            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/stats')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(res.body).toEqual(stats);
        });

        it('should return 400 for invalid date range', async () => {
            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/stats?startDate=invalid')
                .set('x-user-type', UserType.Viewer)
                .expect(400);

            expect(res.body).toMatchObject({error: "startDate must be a valid ISO 8601 date string"});
        });
    });

    describe('GET /measurements/sensor/:sensorMac/outliers', () => {
        it('should return 400 for invalid date range', async () => {
            const res = await request(app)
                .get('/measurements/sensor/11:22:33:44:55:66/outliers?endDate=invalid')
                .set('x-user-type', UserType.Viewer)
                .expect(400);

            expect(res.body).toMatchObject({error: "endDate must be a valid ISO 8601 date string"});
        });
    });

    describe('GET /measurements/network/:networkCode/measurements', () => {
        it('should return measurements for network', async () => {
            const data = [{value: 42}];
            (measurementController.getMeasurementsForNetwork as jest.Mock)
                .mockResolvedValue(data);

            const res = await request(app)
                .get('/measurements/network/NET1/measurements?sensorMacs=11:22:33')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(res.body).toEqual(data);
        });

        it('should handle sensorMacs as comma-separated string', async () => {
            const data = [{value: 42}];
            (measurementController.getMeasurementsForNetwork as jest.Mock)
                .mockResolvedValue(data);

            const res = await request(app)
                .get('/measurements/network/NET1/measurements?sensorMacs=11:22:33,44:55:66')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(measurementController.getMeasurementsForNetwork)
                .toHaveBeenCalledWith(['11:22:33', '44:55:66'], undefined, undefined, 'NET1');
        });

        it('should handle sensorMacs as array', async () => {
            const data = [{value: 42}];
            (measurementController.getMeasurementsForNetwork as jest.Mock)
                .mockResolvedValue(data);

            const res = await request(app)
                .get('/measurements/network/NET1/measurements?sensorMacs=11:22:33&sensorMacs=44:55:66')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(measurementController.getMeasurementsForNetwork)
                .toHaveBeenCalledWith(
                    ['11:22:33', '44:55:66'],
                    undefined,
                    undefined,
                    'NET1'
                );
        });

        it('should handle empty sensorMacs', async () => {
            const data = [{value: 42}];
            (measurementController.getMeasurementsForNetwork as jest.Mock)
                .mockResolvedValue(data);

            const res = await request(app)
                .get('/measurements/network/NET1/measurements')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(measurementController.getMeasurementsForNetwork)
                .toHaveBeenCalledWith([], undefined, undefined, 'NET1');
        });

        it('should handle sensorMacs with empty values after splitting', async () => {
            const data = [{value: 42}];
            (measurementController.getMeasurementsForNetwork as jest.Mock)
                .mockResolvedValue(data);

            const res = await request(app)
                .get('/measurements/network/NET1/measurements?sensorMacs=11:22:33,,,44:55:66,')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(measurementController.getMeasurementsForNetwork)
                .toHaveBeenCalledWith(['11:22:33', '44:55:66'], undefined, undefined, 'NET1');
        });


        it('should return 400 for invalid date range', async () => {
            const res = await request(app)
                .get('/measurements/network/NET1/measurements?startDate=invalid')
                .set('x-user-type', UserType.Viewer)
                .expect(400);

            expect(res.body).toMatchObject({error: "startDate must be a valid ISO 8601 date string"});
        });
    });

    describe('GET /measurements/network/:networkCode/stats', () => {
        it('should return stats for network', async () => {
            const stats = {mean: 20, variance: 0.9};
            (measurementController.getNetworkStats as jest.Mock).mockResolvedValue(stats);

            const res = await request(app)
                .get('/measurements/network/NET1/stats')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(res.body).toEqual(stats);
        });

        it('should handle sensorMacs as comma-separated string', async () => {
            const stats = {mean: 20, variance: 0.9};
            (measurementController.getNetworkStats as jest.Mock).mockResolvedValue(stats);

            const res = await request(app)
                .get('/measurements/network/NET1/stats?sensorMacs=11:22:33,44:55:66')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(measurementController.getNetworkStats)
                .toHaveBeenCalledWith('NET1', undefined, undefined, ['11:22:33', '44:55:66']);
        });

        it('should handle sensorMacs as array', async () => {
            const stats = {mean: 20, variance: 0.9};
            (measurementController.getNetworkStats as jest.Mock).mockResolvedValue(stats);

            const res = await request(app)
                .get('/measurements/network/NET1/stats?sensorMacs=11:22:33&sensorMacs=44:55:66')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(measurementController.getNetworkStats)
                .toHaveBeenCalledWith('NET1', undefined, undefined, ['11:22:33', '44:55:66']);
        });

        it('should handle empty sensorMacs (pass undefined to controller)', async () => {
            const stats = {mean: 20, variance: 0.9};
            (measurementController.getNetworkStats as jest.Mock).mockResolvedValue(stats);

            const res = await request(app)
                .get('/measurements/network/NET1/stats')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(measurementController.getNetworkStats)
                .toHaveBeenCalledWith('NET1', undefined, undefined, undefined);
        });

        it('should return 400 for invalid date range', async () => {
            const res = await request(app)
                .get('/measurements/network/NET1/stats?endDate=invalid')
                .set('x-user-type', UserType.Viewer)
                .expect(400);

            expect(res.body).toMatchObject({error: "endDate must be a valid ISO 8601 date string"});
        });
    });

    describe('GET /measurements/network/:networkCode/outliers', () => {
        it('should return outliers for network', async () => {
            const outliers = [
                {createdAt: '2025-01-01T00:00:00Z', value: 99}
            ];
            (measurementController.getNetworkOutliers as jest.Mock)
                .mockResolvedValue(outliers);

            const res = await request(app)
                .get('/measurements/network/NET1/outliers')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(res.body).toEqual(outliers);
        });

        it('should handle sensorMacs as comma-separated string', async () => {
            const outliers = [{createdAt: '2025-01-01T00:00:00Z', value: 99}];
            (measurementController.getNetworkOutliers as jest.Mock)
                .mockResolvedValue(outliers);

            const res = await request(app)
                .get('/measurements/network/NET1/outliers?sensorMacs=11:22:33,44:55:66')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(measurementController.getNetworkOutliers)
                .toHaveBeenCalledWith('NET1', undefined, undefined, ['11:22:33', '44:55:66']);
        });

        it('should handle sensorMacs as array', async () => {
            const outliers = [{createdAt: '2025-01-01T00:00:00Z', value: 99}];
            (measurementController.getNetworkOutliers as jest.Mock)
                .mockResolvedValue(outliers);

            const res = await request(app)
                .get('/measurements/network/NET1/outliers?sensorMacs=11:22:33&sensorMacs=44:55:66')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(measurementController.getNetworkOutliers)
                .toHaveBeenCalledWith('NET1', undefined, undefined, ['11:22:33', '44:55:66']);
        });

        it('should handle empty sensorMacs (pass undefined to controller)', async () => {
            const outliers = [{createdAt: '2025-01-01T00:00:00Z', value: 99}];
            (measurementController.getNetworkOutliers as jest.Mock)
                .mockResolvedValue(outliers);

            const res = await request(app)
                .get('/measurements/network/NET1/outliers')
                .set('x-user-type', UserType.Viewer)
                .expect(200);

            expect(measurementController.getNetworkOutliers)
                .toHaveBeenCalledWith('NET1', undefined, undefined, undefined);
        });
    });
});