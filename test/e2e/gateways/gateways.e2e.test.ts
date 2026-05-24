import request from 'supertest';
import { app } from '../../../src/app';
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

const API_BASE = '/api/v1';

describe('Gateway API (e2e)', () => {
  let adminToken: string;
  let operatorToken: string;
  let viewerToken: string;
  let testNetworkCode: string;

  beforeAll(async () => {
    await beforeAllE2e();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);

    const newNetwork = {
      code: "GATENET",
      name: "Gateway Test Network",
      description: "Network for testing gateway operations"
    };

    const networkRes = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(newNetwork);

    expect(networkRes.status).toBe(201);
    testNetworkCode = newNetwork.code;
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe('GET /networks/:networkCode/gateways', () => {
    it('should get all gateways for admin user', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should get all gateways for operator user', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should get all gateways for viewer user', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should return 404 for non-existent network', async () => {
      const res = await request(app)
        .get("/api/v1/networks/NONEXISTENT/gateways")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Network with code 'NONEXISTENT' not found");
    });

    it('should return 401 for invalid token', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", "Bearer invalid.token.value");

      expect(res.status).toBe(401);
    });

    it('should return 401 for missing token', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways`);

      expect(res.status).toBe(401);
    });
  });

  describe('POST /networks/:networkCode/gateways', () => {
    const validGateway = {
      macAddress: "00:11:22:33:44:55",
      name: "Test Gateway",
      description: "Test Gateway Description"
    };

    const validGatewayWithSensors = {
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Gateway with Sensors",
      description: "Gateway with sensor data",
      sensors: [
        {
          macAddress: "11:22:33:44:55:66",
          name: "Temperature Sensor",
          description: "Measures temperature"
        }
      ]
    };

    it("should create a new gateway as admin", async () => {
      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validGateway);

      expect(res.status).toBe(201);
    });

    it('should create a new gateway as operator', async () => {
      const gatewayData = {
        ...validGateway,
        macAddress: "22:33:44:55:66:77",
        name: "Operator Gateway"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(gatewayData);

      expect(res.status).toBe(201);
    });

    it('should create a gateway with sensors', async () => {
      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validGatewayWithSensors);

      expect(res.status).toBe(201);
    });

    it('should not allow viewer to create gateway', async () => {
      const gatewayData = {
        ...validGateway,
        macAddress: "33:44:55:66:77:88"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(gatewayData);

      expect(res.status).toBe(403);
    });

    it('should return 400 for missing MAC address', async () => {
      const invalidGateway = {
        name: "Gateway Without MAC",
        description: "This should fail"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(invalidGateway);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("macAddress is required");
    });

    it('should return 400 for empty MAC address', async () => {
      const invalidGateway = {
        macAddress: "",
        name: "Gateway With Empty MAC",
        description: "This should fail"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(invalidGateway);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("macAddress is required");
    });

    it('should return 201 for any MAC address format (format validation removed)', async () => {
      const validGateway = {
        macAddress: "invalid-mac-address",
        name: "Gateway with Any MAC Format",
        description: "MAC format validation has been removed"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validGateway);

      expect(res.status).toBe(201);
    });

    // Note: Sensor MAC format validation has been removed
    // it('should return 400 for invalid sensor data', async () => {
    //   const invalidGateway = {
    //     macAddress: "55:66:77:88:99:AA",
    //     name: "Gateway with Invalid Sensor",
    //     description: "This should fail",
    //     sensors: [
    //       {
    //         macAddress: "invalid-sensor-mac",
    //         name: "Invalid Sensor"
    //       }
    //     ]
    //   };

    //   const res = await request(app)
    //     .post(`/api/v1/networks/${testNetworkCode}/gateways`)
    //     .set("Authorization", `Bearer ${adminToken}`)
    //     .send(invalidGateway);

    //   expect(res.status).toBe(400);
    //   expect(res.body.error).toContain("Invalid sensor data");
    // });

    it('should return 409 for duplicate MAC address', async () => {
      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validGateway); // Same MAC as first test

      expect(res.status).toBe(409);
      expect(res.body.message).toContain("Gateway with this MAC address already exists");
    });

    it('should return 404 for non-existent network', async () => {
      const res = await request(app)
        .post("/api/v1/networks/NONEXISTENT/gateways")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          macAddress: "66:77:88:99:AA:BB",
          name: "Test Gateway",
          description: "Test"
        });

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Network with code 'NONEXISTENT' not found");
    });

    it('should return 401 for invalid token', async () => {
      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", "Bearer invalid.token.value")
        .send({
          macAddress: "77:88:99:AA:BB:CC",
          name: "Test Gateway",
          description: "Test"
        });

      expect(res.status).toBe(401);
    });

    it('should return 401 for missing token', async () => {
      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .send({
          macAddress: "88:99:AA:BB:CC:DD",
          name: "Test Gateway",
          description: "Test"
        });

      expect(res.status).toBe(401);
    });

    it('should return 201 for any sensor MAC format (format validation removed)', async () => {
      const validGateway = {
        macAddress: "55:66:77:88:99:AA",
        name: "Gateway with Any Sensor MAC Format",
        description: "Sensor MAC format validation has been removed",
        sensors: [
          {
            macAddress: "invalid-sensor-mac",
            name: "Sensor with Any MAC Format"
          }
        ]
      };

      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validGateway);

      expect(res.status).toBe(201);
    });

    it('should return 400 for unexpected fields', async () => {
      const invalidGateway = {
        macAddress: "44:55:66:77:88:99",
        name: "Gateway with Extra Field",
        description: "This should fail",
        unexpectedField: "value"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(invalidGateway);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("Unexpected fields found");
    });
  });

  describe('GET /networks/:networkCode/gateways/:gatewayMac', () => {
    const testGatewayMac = encodeURIComponent("00:11:22:33:44:55");
    const gatewayWithSensorsMac = encodeURIComponent("AA:BB:CC:DD:EE:FF");

    it('should get gateway by MAC address for admin user', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe("00:11:22:33:44:55");
      expect(res.body.name).toBe("Test Gateway");
      expect(res.body.description).toBe("Test Gateway Description");
      expect(res.body).toHaveProperty("sensors");
      expect(Array.isArray(res.body.sensors)).toBe(true);
    });

    it('should get gateway by MAC address for operator user', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe("00:11:22:33:44:55");
    });

    it('should get gateway by MAC address for viewer user', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe("00:11:22:33:44:55");
    });

    it('should get gateway with sensors', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${gatewayWithSensorsMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe("AA:BB:CC:DD:EE:FF");
      expect(Array.isArray(res.body.sensors)).toBe(true);
      if (res.body.sensors.length > 0) {
        expect(res.body.sensors[0].macAddress).toBe("11:22:33:44:55:66");
        expect(res.body.sensors[0].name).toBe("Temperature Sensor");
      }
    });

    it('should return 404 for non-existent gateway', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${encodeURIComponent("FF:FF:FF:FF:FF:FF")}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Gateway with macAddress 'FF:FF:FF:FF:FF:FF' not found");
    });

    it('should return 404 for non-existent network', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/NONEXISTENT/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Network with code 'NONEXISTENT' not found");
    });

    it('should return 401 for invalid token', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", "Bearer invalid.token.value");

      expect(res.status).toBe(401);
    });

    it('should return 401 for missing token', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`);

      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /networks/:networkCode/gateways/:gatewayMac', () => {
    const testGatewayMac = encodeURIComponent("00:11:22:33:44:55");

    it('should update a gateway as admin', async () => {
      const updateData = {
        name: "Updated Gateway Name",
        description: "Updated Gateway Description"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(204);

      // Verify the update
      const getRes = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(getRes.body.name).toBe(updateData.name);
      expect(getRes.body.description).toBe(updateData.description);
    });

    it('should update a gateway as operator', async () => {
      const operatorGatewayMac = encodeURIComponent("22:33:44:55:66:77");
      const updateData = {
        name: "Updated by Operator",
        description: "Updated by Operator Description"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${operatorGatewayMac}`)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(updateData);

      expect(res.status).toBe(204);
    });

    it('should update gateway MAC address', async () => {
      const originalGateway = {
        macAddress: "88:77:66:55:44:33",
        name: "Gateway for MAC Update",
        description: "This gateway will have its MAC updated"
      };

      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(originalGateway);

      const originalMac = encodeURIComponent(originalGateway.macAddress);
      const newMacAddress = "99:88:77:66:55:44";
      const updateData = {
        macAddress: newMacAddress,
        name: "Gateway with New MAC"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${originalMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(204);

      const getRes = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${encodeURIComponent(newMacAddress)}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(getRes.status).toBe(200);
      expect(getRes.body.macAddress).toBe(newMacAddress);
    });

    it('should not allow viewer to update gateway', async () => {
      const updateData = {
        name: "Unauthorized Update"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(updateData);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain("Insufficient rights");
    });

    it('should return 400 for empty update data', async () => {
      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("No update data provided");
    });

    it('should return 204 for any MAC address format (format validation removed)', async () => {
      const updateData = {
        macAddress: "invalid-mac-format"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(204);
    });

    it('should return 400 for empty MAC address', async () => {
      // First create a gateway specifically for this test
      const testGateway = {
        macAddress: "BB:CC:DD:EE:FF:00",
        name: "Gateway for Empty MAC Test",
        description: "This gateway will be used to test empty MAC validation"
      };

      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testGateway);

      const updateData = {
        macAddress: ""
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${encodeURIComponent(testGateway.macAddress)}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("MAC address must be a non-empty string");
    });

    it('should return 404 for non-existent gateway', async () => {
      const nonExistentMac = encodeURIComponent("FF:FF:FF:FF:FF:FF");
      const updateData = {
        name: "Update Non-existent"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${nonExistentMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Gateway with macAddress");
    });

    it('should return 404 for non-existent network', async () => {
      const updateData = {
        name: "Update in Non-existent Network"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/NONEXISTENT/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Network with code");
    });

    it('should return 401 for invalid token', async () => {
      const updateData = {
        name: "Unauthorized Update"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", "Bearer invalid.token.value")
        .send(updateData);

      expect(res.status).toBe(401);
      expect(res.body.message).toContain("Unauthorized");
    });

    it('should return 401 for missing token', async () => {
      const updateData = {
        name: "Unauthorized Update"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .send(updateData);

      expect(res.status).toBe(401);
      expect(res.body.message).toContain("Unauthorized");
    });
  });

  describe('DELETE /networks/:networkCode/gateways/:gatewayMac', () => {
    const testGatewayMac = encodeURIComponent("00:11:22:33:44:55");

    it('should delete a gateway as admin', async () => {
      // First create a gateway to delete
      const gatewayToDelete = {
        macAddress: "DD:EE:FF:00:11:22",
        name: "Gateway to Delete",
        description: "This gateway will be deleted"
      };

      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(gatewayToDelete);

      const deleteGatewayMac = encodeURIComponent(gatewayToDelete.macAddress);

      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/${deleteGatewayMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(204);

      // Verify the gateway is deleted
      const getRes = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${deleteGatewayMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(getRes.status).toBe(404);
    });

    it('should delete a gateway as operator', async () => {
      // First create a gateway to delete
      const gatewayToDelete = {
        macAddress: "EE:FF:00:11:22:33",
        name: "Operator Gateway to Delete",
        description: "This gateway will be deleted by operator"
      };

      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(gatewayToDelete);

      const deleteGatewayMac = encodeURIComponent(gatewayToDelete.macAddress);

      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/${deleteGatewayMac}`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(204);
    });

    it('should not allow viewer to delete gateway', async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain("Insufficient rights");
    });

    it('should return 404 for non-existent gateway', async () => {
      const nonExistentMac = encodeURIComponent("FF:FF:FF:FF:FF:FF");

      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/${nonExistentMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Gateway with macAddress");
    });

    it('should return 404 for non-existent network', async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/NONEXISTENT/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Network with code");
    });

    it('should return 401 for invalid token', async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", "Bearer invalid.token.value");

      expect(res.status).toBe(401);
      expect(res.body.message).toContain("Unauthorized");
    });

    it('should return 401 for missing token', async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`);

      expect(res.status).toBe(401);
      expect(res.body.message).toContain("Unauthorized");
    });
  });
});
