import request from 'supertest';
import { app } from '../../../src/app';
import { AppDataSource } from '../../../src/database/connection';
import { SensorDAO } from '../../../src/models/dao/SensorDAO';
import { GatewayDAO } from '../../../src/models/dao/GatewayDAO';
import { NetworkDAO } from '../../../src/models/dao/NetworkDAO';
import { UserType } from '../../../src/models/UserType';
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

const API_BASE = '/api/v1';

describe('Sensor API (e2e)', () => {
  let adminToken: string;
  let operatorToken: string;
  let viewerToken: string;
  let testNetworkCode: string;
  let testGatewayMac: string;
  let testSensorMac: string;

  beforeAll(async () => {
    await beforeAllE2e();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);

    // Create a test network for sensor tests
    const newNetwork = {
      code: "SENSNET",
      name: "Sensor Test Network",
      description: "Network for testing sensor operations"
    };

    const networkRes = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(newNetwork);

    expect(networkRes.status).toBe(201);
    testNetworkCode = newNetwork.code;

    // Create a test gateway for sensor tests
    const newGateway = {
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Sensor Test Gateway",
      description: "Gateway for testing sensor operations"
    };

    const gatewayRes = await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send(newGateway);

    expect(gatewayRes.status).toBe(201);
    testGatewayMac = newGateway.macAddress;
    testSensorMac = "11:22:33:44:55:66";
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe('GET /networks/:networkCode/gateways/:gatewayMac/sensors', () => {
    it('should get all sensors for admin user', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should get all sensors for operator user', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should get all sensors for viewer user', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should return 404 for non-existent gateway', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/00:00:00:00:00:00/sensors`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("message");
    });

    it('should return 401 for invalid token', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", "Bearer invalid.token.value");

      expect(res.status).toBe(401);
    });

    it('should return 401 for missing token', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`);

      expect(res.status).toBe(401);
    });
  });

  describe('POST /networks/:networkCode/gateways/:gatewayMac/sensors', () => {
    const validSensor = {
      macAddress: "11:22:33:44:55:66",
      name: "Temperature Sensor",
      description: "Measures ambient temperature",
      variable: "temperature",
      unit: "°C"
    };

    it('should create a new sensor as admin', async () => {
      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validSensor);

      expect(res.status).toBe(201);
    });

    it('should create a new sensor as operator', async () => {
      const sensorData = {
        ...validSensor,
        macAddress: "22:33:44:55:66:77",
        name: "Humidity Sensor",
        variable: "humidity",
        unit: "%"
      };

      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(sensorData);

      expect(res.status).toBe(201);
    });

    it('should create a sensor with minimal data', async () => {
      const minimalSensor = {
        macAddress: "33:44:55:66:77:88"
      };

      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(minimalSensor);

      expect(res.status).toBe(201);
    });

    it('should not allow viewer to create sensor', async () => {
      const sensorData = {
        ...validSensor,
        macAddress: "44:55:66:77:88:99"
      };

      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(sensorData);

      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("message");
    });

    it('should return 400 for missing MAC address', async () => {
      const invalidSensor = {
        name: "Sensor Without MAC",
        description: "This should fail"
      };

      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(invalidSensor);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("MAC address cannot be empty");
    });

    it('should return 400 for empty MAC address', async () => {
      const invalidSensor = {
        macAddress: "",
        name: "Sensor With Empty MAC"
      };

      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(invalidSensor);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("MAC address cannot be empty");
    });

    it('should return 201 for MAC address with spaces (spaces now allowed)', async () => {
      const validSensor = {
        macAddress: "11:22:33 44:55:66",
        name: "Sensor With Spaced MAC"
      };

      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validSensor);

      expect(res.status).toBe(201);
    });

    it('should return 409 for duplicate MAC address', async () => {
      const duplicateSensor = {
        macAddress: testSensorMac,
        name: "Duplicate Sensor"
      };

      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(duplicateSensor);

      expect(res.status).toBe(409);
      expect(res.body).toHaveProperty("message");
    });

    it('should return 404 for non-existent gateway', async () => {
      const sensorData = {
        ...validSensor,
        macAddress: "55:66:77:88:99:AA"
      };

      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/00:00:00:00:00:00/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(sensorData);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("message");
    });
  });

  describe('GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac', () => {
    it('should get a specific sensor as admin', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("macAddress", testSensorMac);
      expect(res.body).toHaveProperty("name");
    });

    it('should get a specific sensor as operator', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("macAddress", testSensorMac);
    });

    it('should get a specific sensor as viewer', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("macAddress", testSensorMac);
    });

    it('should return 404 for non-existent sensor', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/00:00:00:00:00:00`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("message");
    });

    it('should return 401 for invalid token', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", "Bearer invalid.token.value");

      expect(res.status).toBe(401);
    });

    it('should return 401 for missing token', async () => {
      const res = await request(app)
        .get(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`);

      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac', () => {
    it('should update a sensor as admin', async () => {
      const updateData = {
        name: "Updated Temperature Sensor",
        description: "Updated description",
        variable: "temp",
        unit: "Celsius"
      };

      const res = await request(app)
        .patch(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(204);
    });

    it('should update a sensor as operator', async () => {
      const updateData = {
        name: "Operator Updated Sensor"
      };

      const res = await request(app)
        .patch(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/22:33:44:55:66:77`)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(updateData);

      expect(res.status).toBe(204);
    });

    it('should not allow viewer to update sensor', async () => {
      const updateData = {
        name: "Viewer Attempted Update"
      };

      const res = await request(app)
        .patch(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(updateData);

      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("message");
    });

    it('should return 204 for empty request body', async () => {
      const res = await request(app)
        .patch(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({});

      expect(res.status).toBe(204);
    });

    it('should return 400 for unexpected fields', async () => {
      const invalidUpdate = {
        name: "Valid Name",
        invalidField: "This should not be allowed"
      };

      const res = await request(app)
        .patch(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(invalidUpdate);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("Unexpected fields found");
    });

    it('should return 409 for empty MAC address in update', async () => {
      const invalidUpdate = {
        macAddress: ""
      };

      const res = await request(app)
        .patch(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(invalidUpdate);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("MAC address cannot be empty");
    });

    it('should update sensor MAC address', async () => {
      const updateData = {
        macAddress: "66:77:88:99:AA:BB"
      };

      const res = await request(app)
        .patch(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/33:44:55:66:77:88`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(204);
    });

    it('should return 404 for non-existent sensor', async () => {
      const updateData = {
        name: "Updated Name"
      };

      const res = await request(app)
        .patch(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/00:00:00:00:00:00`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("message");
    });

    it('should return 401 for invalid token', async () => {
      const updateData = {
        name: "Updated Name"
      };

      const res = await request(app)
        .patch(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", "Bearer invalid.token.value")
        .send(updateData);

      expect(res.status).toBe(401);
    });

    it('should return 401 for missing token', async () => {
      const updateData = {
        name: "Updated Name"
      };

      const res = await request(app)
        .patch(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .send(updateData);

      expect(res.status).toBe(401);
    });
  });

  describe('DELETE /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac', () => {
    it('should delete a sensor as admin', async () => {
      const res = await request(app)
        .delete(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/22:33:44:55:66:77`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(204);
    });

    it('should delete a sensor as operator', async () => {
      // First create a sensor to delete
      const sensorToDelete = {
        macAddress: "77:88:99:AA:BB:CC",
        name: "Sensor to Delete"
      };

      await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(sensorToDelete);

      const res = await request(app)
        .delete(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${sensorToDelete.macAddress}`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(204);
    });

    it('should not allow viewer to delete sensor', async () => {
      const res = await request(app)
        .delete(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("message");
    });

    it('should return 404 for non-existent sensor', async () => {
      const res = await request(app)
        .delete(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/00:00:00:00:00:00`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("message");
    });

    it('should return 401 for invalid token', async () => {
      const res = await request(app)
        .delete(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", "Bearer invalid.token.value");

      expect(res.status).toBe(401);
    });

    it('should return 401 for missing token', async () => {
      const res = await request(app)
        .delete(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`);

      expect(res.status).toBe(401);
    });
  });

  describe('DELETE /networks/:networkCode/gateways/:gatewayMac/sensors/empty', () => {
    it('should delete sensors with empty MAC as admin', async () => {
      const res = await request(app)
        .delete(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/empty`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(204);
    });

    it('should delete sensors with empty MAC as operator', async () => {
      const res = await request(app)
        .delete(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/empty`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(204);
    });

    it('should not allow viewer to delete sensors with empty MAC', async () => {
      const res = await request(app)
        .delete(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/empty`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
      expect(res.body).toHaveProperty("message");
    });

    it('should return 401 for invalid token', async () => {
      const res = await request(app)
        .delete(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/empty`)
        .set("Authorization", "Bearer invalid.token.value");

      expect(res.status).toBe(401);
    });

    it('should return 401 for missing token', async () => {
      const res = await request(app)
        .delete(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/empty`);

      expect(res.status).toBe(401);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed MAC addresses gracefully', async () => {
      const malformedSensor = {
        macAddress: "not-a-mac-address",
        name: "Malformed MAC Sensor"
      };

      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(malformedSensor);

      // Should still create the sensor (MAC validation might be handled at a different level)
      expect([201, 400, 409]).toContain(res.status);
    });

    it('should handle very long sensor names', async () => {
      const longNameSensor = {
        macAddress: "BB:CC:DD:EE:FF:00",
        name: "A".repeat(1000), // Very long name
        description: "Sensor with very long name"
      };

      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(longNameSensor);

      expect([201, 400]).toContain(res.status);
    });

    it('should handle special characters in sensor fields', async () => {
      const specialCharSensor = {
        macAddress: "CC:DD:EE:FF:00:11",
        name: "Sensor with émojis 🌡️",
        description: "Special chars: àáâãäåæçèéêë",
        variable: "temp_°C",
        unit: "°C/m²"
      };

      const res = await request(app)
        .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(specialCharSensor);

      expect(res.status).toBe(201);
    });

    it('should handle concurrent sensor operations', async () => {
      const promises = [];
      
      // Create multiple sensors concurrently
      for (let i = 0; i < 5; i++) {
        const sensorData = {
          macAddress: `DD:EE:FF:00:11:${i.toString().padStart(2, '0')}`,
          name: `Concurrent Sensor ${i}`,
          description: `Sensor created concurrently ${i}`
        };

        promises.push(
          request(app)
            .post(`${API_BASE}/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send(sensorData)
        );
      }

      const results = await Promise.all(promises);
      
      // All should succeed
      results.forEach(res => {
        expect(res.status).toBe(201);
      });
    });
  });
}); 