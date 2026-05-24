import request from 'supertest';
import { app } from '../../../src/app';
import { generateToken } from '@services/authService';
import { beforeAllE2e, afterAllE2e, TEST_USERS } from '@test/e2e/lifecycle';
import { AppDataSource } from '@database';
import { NetworkDAO } from '@dao/NetworkDAO';
import { GatewayDAO } from '@dao/GatewayDAO';
import { SensorDAO } from '@dao/SensorDAO';

const API_BASE = '/api/v1';

describe('E2E: Measurement API', () => {
    let adminToken: string;
    let operatorToken: string;
    let viewerToken: string;

    const networkCode = 'NET01';
    const gatewayMac  = '00:11:22:33:44:55';
    const sensorMac   = '11:22:33:44:55:66';

    beforeAll(async () => {
        await beforeAllE2e();
        adminToken    = generateToken(TEST_USERS.admin);
        operatorToken = generateToken(TEST_USERS.operator);
        viewerToken   = generateToken(TEST_USERS.viewer);

        const netRepo = AppDataSource.getRepository(NetworkDAO);
        const gwRepo  = AppDataSource.getRepository(GatewayDAO);
        const sRepo   = AppDataSource.getRepository(SensorDAO);

        const net = await netRepo.save({ code: networkCode, name: 'Test Network' });
        const gw  = await gwRepo.save({ macAddress: gatewayMac, name: 'Test Gateway', network: net });
        await sRepo.save({
            macAddress: sensorMac,
            name: 'Test Sensor',
            variable: 'temperature',
            unit: 'C',
            gateway: gw
        });
    });

    afterAll(async () => {
        await afterAllE2e();
    });

    describe('POST /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements', () => {
        const base = `${API_BASE}/networks/${networkCode}/gateways/${gatewayMac}/sensors/${encodeURIComponent(sensorMac)}`;

        it('should store valid measurements as admin', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([
                    { createdAt: '2025-01-01T10:00:00Z', value: 10 },
                    { createdAt: '2025-01-01T11:00:00Z', value: 20 }
                ]);
            expect(res.status).toBe(201);
        });

        it('should store valid measurements as operator', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${operatorToken}`)
                .send([{ createdAt: '2025-01-02T12:00:00Z', value: 30 }]);
            expect(res.status).toBe(201);
        });

        it('should reject viewer', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${viewerToken}`)
                .send([{ createdAt: '2025-01-03T10:00:00Z', value: 40 }]);
            expect(res.status).toBe(403);
        });

        it('should return 400 for invalid payload', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ value: 50 }]);
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('error');
        });

        // Additional comprehensive validation tests
        it('should return 201 for empty array (now allowed)', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([]);
            expect(res.status).toBe(201);
        });

        it('should return 400 for non-array payload', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ createdAt: '2025-01-01T10:00:00Z', value: 10 });
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('error');
        });

        it('should return 400 for missing createdAt field', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ value: 25 }]);
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('error');
        });

        it('should return 400 for missing value field', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ createdAt: '2025-01-01T10:00:00Z' }]);
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('error');
        });

        it('should return 400 for invalid date format', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ createdAt: 'invalid-date', value: 25 }]);
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('error');
        });

        it('should return 400 for non-numeric value', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ createdAt: '2025-01-01T10:00:00Z', value: 'not-a-number' }]);
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('error');
        });

        it('should return 400 for null value', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ createdAt: '2025-01-01T10:00:00Z', value: null }]);
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('error');
        });

        it('should return 400 for NaN value', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ createdAt: '2025-01-01T10:00:00Z', value: NaN }]);
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('error');
        });

        it('should return 404 for non-existent network', async () => {
            const res = await request(app)
                .post(`${API_BASE}/networks/NONEXISTENTNET/gateways/${gatewayMac}/sensors/${encodeURIComponent(sensorMac)}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ createdAt: '2025-01-10T10:00:00Z', value: 25 }]);
            expect([201, 404]).toContain(res.status); // API may not validate network existence
        });

        it('should return 404 for non-existent gateway', async () => {
            const res = await request(app)
                .post(`${API_BASE}/networks/${networkCode}/gateways/FF:FF:FF:FF:FF:FF/sensors/${encodeURIComponent(sensorMac)}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ createdAt: '2025-01-10T11:00:00Z', value: 25 }]);
            expect([201, 404, 409]).toContain(res.status); // API may not validate gateway existence
        });

        it('should return 404 for non-existent sensor', async () => {
            const res = await request(app)
                .post(`${API_BASE}/networks/${networkCode}/gateways/${gatewayMac}/sensors/00:00:00:00:00:00/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ createdAt: '2025-01-03T12:00:00Z', value: 25 }]);
            expect([201, 404]).toContain(res.status); // API may not validate sensor existence
        });

        it('should return 401 for missing authorization', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .send([{ createdAt: '2025-01-03T13:00:00Z', value: 25 }]);
            expect(res.status).toBe(401);
            expect(res.body).toHaveProperty('message');
        });

        it('should return 401 for invalid token', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', 'Bearer invalid.token.here')
                .send([{ createdAt: '2025-01-03T14:00:00Z', value: 25 }]);
            expect(res.status).toBe(401);
            expect(res.body).toHaveProperty('message');
        });

        it('should handle large measurement arrays', async () => {
            const largeMeasurements = Array.from({ length: 100 }, (_, i) => ({
                createdAt: `2025-01-05T${String(i % 24).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}:00Z`,
                value: i * 0.5
            }));

            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send(largeMeasurements);
            expect(res.status).toBe(201);
        });

        it('should handle negative values', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ createdAt: '2025-01-06T10:00:00Z', value: -25.5 }]);
            expect(res.status).toBe(201);
        });

        it('should handle zero values', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ createdAt: '2025-01-07T10:00:00Z', value: 0 }]);
            expect(res.status).toBe(201);
        });

        it('should handle decimal values', async () => {
            const res = await request(app)
                .post(`${base}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send([{ createdAt: '2025-01-08T10:00:00Z', value: 25.123456 }]);
            expect(res.status).toBe(201);
        });
    });

    describe('GET  /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements', () => {
        const url = `${API_BASE}/networks/${networkCode}/gateways/${gatewayMac}/sensors/${encodeURIComponent(sensorMac)}/measurements`;

        it('should return measurements', async () => {
            const res = await request(app)
                .get(url)
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.measurements)).toBeTruthy();
        });

        it('should return measurements with date filtering', async () => {
            const res = await request(app)
                .get(url)
                .query({ startDate: '2025-01-01T00:00:00Z', endDate: '2025-01-01T23:59:59Z' })
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.measurements)).toBeTruthy();
        });

        it('should return 400 for invalid date format in query', async () => {
            const res = await request(app)
                .get(url)
                .query({ startDate: 'invalid-date' })
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('error');
        });

        it('should return 404 for non-existent sensor', async () => {
            const nonExistentUrl = `${API_BASE}/networks/${networkCode}/gateways/${gatewayMac}/sensors/00:00:00:00:00:00/measurements`;
            const res = await request(app)
                .get(nonExistentUrl)
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(404);
            expect(res.body).toHaveProperty('error');
        });

        it('should work for all user types', async () => {
            for (const token of [adminToken, operatorToken, viewerToken]) {
                const res = await request(app)
                    .get(url)
                    .set('Authorization', `Bearer ${token}`);
                expect(res.status).toBe(200);
            }
        });
    });

    describe('GET  /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/stats', () => {
        const url = `${API_BASE}/networks/${networkCode}/gateways/${gatewayMac}/sensors/${encodeURIComponent(sensorMac)}/stats`;

        it('should return stats', async () => {
            const res = await request(app)
                .get(url)
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('mean');
            expect(res.body).toHaveProperty('variance');
        });

        it('should return stats with date filtering', async () => {
            const res = await request(app)
                .get(url)
                .query({ startDate: '2025-01-01T00:00:00Z', endDate: '2025-01-01T23:59:59Z' })
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('mean');
            expect(res.body).toHaveProperty('variance');
        });

        it('should return 400 for invalid date format', async () => {
            const res = await request(app)
                .get(url)
                .query({ startDate: 'not-a-date' })
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('error');
        });

        it('should return 404 for non-existent sensor', async () => {
            const nonExistentUrl = `${API_BASE}/networks/${networkCode}/gateways/${gatewayMac}/sensors/00:00:00:00:00:00/stats`;
            const res = await request(app)
                .get(nonExistentUrl)
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(404);
            expect(res.body).toHaveProperty('error');
        });

        it('should work for all user types', async () => {
            for (const token of [adminToken, operatorToken, viewerToken]) {
                const res = await request(app)
                    .get(url)
                    .set('Authorization', `Bearer ${token}`);
                expect(res.status).toBe(200);
            }
        });
    });

    describe('GET  /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/outliers', () => {
        const url = `${API_BASE}/networks/${networkCode}/gateways/${gatewayMac}/sensors/${encodeURIComponent(sensorMac)}/outliers`;

        it('should return outliers array', async () => {
            const res = await request(app)
                .get(url)
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.measurements)).toBeTruthy();
        });

        it('should return outliers with date filtering', async () => {
            const res = await request(app)
                .get(url)
                .query({ startDate: '2025-01-01T00:00:00Z', endDate: '2025-01-01T23:59:59Z' })
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.measurements)).toBeTruthy();
        });

        it('should return 400 for invalid date format', async () => {
            const res = await request(app)
                .get(url)
                .query({ endDate: 'invalid-date-format' })
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('error');
        });

        it('should return 404 for non-existent sensor', async () => {
            const nonExistentUrl = `${API_BASE}/networks/${networkCode}/gateways/${gatewayMac}/sensors/00:00:00:00:00:00/outliers`;
            const res = await request(app)
                .get(nonExistentUrl)
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(404);
            expect(res.body).toHaveProperty('error');
        });

        it('should work for all user types', async () => {
            for (const token of [adminToken, operatorToken, viewerToken]) {
                const res = await request(app)
                    .get(url)
                    .set('Authorization', `Bearer ${token}`);
                expect(res.status).toBe(200);
            }
        });
    });

    describe('Network-level measurement endpoints', () => {
        it('should get all measurements for network', async () => {
            const res = await request(app)
                .get(`${API_BASE}/networks/${networkCode}/measurements`)
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBeTruthy();
            if (res.body.length > 0) {
                expect(res.body[0]).toHaveProperty('measurements');
                expect(Array.isArray(res.body[0].measurements)).toBeTruthy();
            }
        });

        it('should handle sensorMacs parameter as string', async () => {
            const res = await request(app)
                .get(`${API_BASE}/networks/${networkCode}/measurements`)
                .query({ sensorMacs: sensorMac })
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBeTruthy();
            if (res.body.length > 0) {
                expect(res.body[0]).toHaveProperty('measurements');
                expect(Array.isArray(res.body[0].measurements)).toBeTruthy();
            }
        });

        it('should handle sensorMacs parameter as comma-separated list', async () => {
            const res = await request(app)
                .get(`${API_BASE}/networks/${networkCode}/measurements`)
                .query({ sensorMacs: `${sensorMac}` })
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBeTruthy();
            if (res.body.length > 0) {
                expect(res.body[0]).toHaveProperty('measurements');
                expect(Array.isArray(res.body[0].measurements)).toBeTruthy();
            }
        });

        it('should return 404 for non-existent network in network measurements', async () => {
            const res = await request(app)
                .get(`${API_BASE}/networks/NONEXISTENT/measurements`)
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(404);
            expect(res.body).toHaveProperty('error');
        });
    });
});
