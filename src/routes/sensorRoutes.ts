import { Router } from "express";
import * as sensorController from "@controllers/sensorController";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import AppError from "@errors/AppError";
import { ConflictError } from "@errors/ConflictError";
import { BadRequestError } from "@errors/BadRequestError";
import { SensorRepository } from "@repositories/SensorRepository";

const router = Router({ mergeParams: true });

// Validate networkCode and gatewayMac middleware
const validateNetworkAndGateway = (req: any, res: any, next: any) => {
  const networkCode = req.params.networkCode;
  const gatewayMac = req.params.gatewayMac;
  
  if (!networkCode || networkCode.trim() === '') {
    return res.status(400).json({ error: 'networkCode is required' });
  }
  
  if (!gatewayMac || gatewayMac.trim() === '') {
    return res.status(400).json({ error: 'gatewayMac is required' });
  }
  
  next();
};

// Get all sensors for a gateway (Any authenticated user)
router.get("", authenticateUser(), validateNetworkAndGateway, async (req, res, next) => {
  try {
    const { networkCode, gatewayMac } = req.params as { networkCode: string; gatewayMac: string };
    const sensors = await sensorController.getSensorsByGatewayMac(
      networkCode,
      gatewayMac
    );
    res.status(200).json(sensors);
  } catch (error) {
    next(error);
  }
});

// Create a new sensor (Admin & Operator)
router.post(
  "",
  authenticateUser([UserType.Admin, UserType.Operator]),
  validateNetworkAndGateway,
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac } = req.params as { networkCode: string; gatewayMac: string };
      const { macAddress, name = "", description = "", variable = "", unit = "" } = req.body;

      // Validate MAC address is not empty - return 400 for missing macAddress
      if (!macAddress) {
        throw new BadRequestError("MAC address cannot be empty");
      }

      await sensorController.createSensor(
        macAddress,
        name,
        description,
        variable,
        unit,
        networkCode,
        gatewayMac
      );
      res.status(201).send();
    } catch (error) {
      next(error);
    }
  }
);

// Handle unsupported methods on base path
router.delete("", (req, res) => {
  res.status(405).json({
    error: "Method Not Allowed",
    message: "DELETE method is not allowed on this endpoint"
  });
});

router.patch("", (req, res) => {
  res.status(405).json({
    error: "Method Not Allowed", 
    message: "PATCH method is not allowed on this endpoint"
  });
});

// Get a specific sensor (Any authenticated user)
router.get("/:sensorMac", authenticateUser(), validateNetworkAndGateway, async (req, res, next) => {
  try {
    const { networkCode, gatewayMac, sensorMac } = req.params as { networkCode: string; gatewayMac: string; sensorMac: string };
    const sensor = await sensorController.getSensorByMac(networkCode, gatewayMac, sensorMac);
    res.status(200).json(sensor);
  } catch (error) {
    next(error);
  }
});

// Update a sensor (Admin & Operator)
router.patch(
  "/:sensorMac",
  authenticateUser([UserType.Admin, UserType.Operator]),
  validateNetworkAndGateway,
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params as { networkCode: string; gatewayMac: string; sensorMac: string };
      
      // Validate request body
      const allowedFields = ['macAddress', 'name', 'description', 'variable', 'unit'];
      const unexpectedFields = Object.keys(req.body).filter(field => !allowedFields.includes(field));
      
      if (unexpectedFields.length > 0) {
        throw new AppError(`Unexpected fields found: ${unexpectedFields.join(', ')}`, 400);
      }

      // If no fields provided, send 204 and end
      if (Object.keys(req.body).length === 0) {
        res.status(204).send();
        return;
      }

      // Check for empty macAddress specifically and return 400
      if (req.body.hasOwnProperty('macAddress') && req.body.macAddress === "") {
        throw new AppError("MAC address cannot be empty", 400);
      }

      await sensorController.updateSensor(networkCode, gatewayMac, sensorMac, req.body);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

// Delete a sensor with empty MAC address (Admin & Operator)
router.delete(
  "/empty",
  authenticateUser([UserType.Admin, UserType.Operator]),
  validateNetworkAndGateway,
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac } = req.params as { networkCode: string; gatewayMac: string };
      const sensorRepo = new SensorRepository();
      const sensors = await sensorRepo.getSensorsByGatewayMac(gatewayMac);
      const emptyMacSensor = sensors.find(s => !s.macAddress);
      
      if (emptyMacSensor) {
        await sensorRepo.deleteSensor(emptyMacSensor.macAddress);
      }
      
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

// Delete a sensor (Admin & Operator)
router.delete(
  "/:sensorMac",
  authenticateUser([UserType.Admin, UserType.Operator]),
  validateNetworkAndGateway,
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params as { networkCode: string; gatewayMac: string; sensorMac: string };
      await sensorController.deleteSensor(networkCode, gatewayMac, sensorMac);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;
