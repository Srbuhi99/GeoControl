import AppError from "@models/errors/AppError";
import { Router } from "express";
import {
  createGateway,
  getGatewaysByMacAddress,
  updateGatewaysByMacAddress,
  getAllGatewaysByNetworkCode,
  deleteGatewaysByMacAddress,
} from "@controllers/gatewayController";
import {GatewayToJSON} from "@dto/Gateway";
import {authenticateUser} from "@middlewares/authMiddleware";
import {UserType} from "@models/UserType";
import {BadRequestError} from "@errors/BadRequestError";
import {ConflictError} from "@errors/ConflictError";
import {createAppError} from "@services/errorService";

const router = Router({ mergeParams: true });

// Validate networkCode middleware
const validateNetworkCode = (req: any, res: any, next: any) => {
  const networkCode = req.params.networkCode;
  if (!networkCode || networkCode.trim() === '') {
    return res.status(400).json({ error: 'networkCode is required' });
  }
  next();
};

// Get all gateways (Any authenticated user)
router.get("", authenticateUser(), validateNetworkCode, async (req, res, next) => {
  try {
    const networkCode = (req.params as { networkCode: string }).networkCode;
    const gateways = await getAllGatewaysByNetworkCode(networkCode);
    res.status(200).json(gateways);
  } catch (error) {
    const errorResponse = createAppError(error);
    res.status(errorResponse.code).json(errorResponse);
  }
});

// Create a new gateway (Admin & Operator)
router.post("", authenticateUser([UserType.Admin, UserType.Operator]), validateNetworkCode, async (req, res, next) => {
  try {
    const networkCode = (req.params as { networkCode: string }).networkCode;
    await createGateway(networkCode, req.body);
    res.status(201).send();
  } catch (error) {
    const errorResponse = createAppError(error);
    res.status(errorResponse.code).json(errorResponse);
  }
});

// Get a specific gateway (Any authenticated user)
router.get("/:gatewayMac", authenticateUser(), validateNetworkCode, async (req, res, next) => {
  try {
    const { networkCode, gatewayMac } = req.params as { networkCode: string; gatewayMac: string };
    const gateway = await getGatewaysByMacAddress(networkCode, gatewayMac);
    res.status(200).json(gateway);
  } catch (error) {
    const errorResponse = createAppError(error);
    res.status(errorResponse.code).json(errorResponse);
  }
});

// Update a gateway (Admin & Operator)
router.patch("/:gatewayMac", authenticateUser([UserType.Admin, UserType.Operator]), validateNetworkCode, async(req, res, next) => {
  try {
    const { networkCode, gatewayMac } = req.params as { networkCode: string; gatewayMac: string };
    
    // Validate request body - only allow expected fields
    const allowedFields = ['macAddress', 'name', 'description', 'sensors'];
    const unexpectedFields = Object.keys(req.body).filter(field => !allowedFields.includes(field));
    
    if (unexpectedFields.length > 0) {
      const badRequestError = new BadRequestError(`Unexpected fields found: ${unexpectedFields.join(', ')}`);
      const errorResponse = createAppError(badRequestError);
      res.status(errorResponse.code).json(errorResponse);
      return;
    }

    // Validate name field if present - must be string and not empty
    if (req.body.hasOwnProperty('name')) {
      if (typeof req.body.name !== 'string') {
        const badRequestError = new BadRequestError("Gateway name must be a string");
        const errorResponse = createAppError(badRequestError);
        res.status(errorResponse.code).json(errorResponse);
        return;
      }
      if (req.body.name === "" || req.body.name === null) {
        const badRequestError = new BadRequestError("Gateway name cannot be empty");
        const errorResponse = createAppError(badRequestError);
        res.status(errorResponse.code).json(errorResponse);
        return;
      }
    }

    // Validate description field if present - must be string
    if (req.body.hasOwnProperty('description') && typeof req.body.description !== 'string') {
      const badRequestError = new BadRequestError("Gateway description must be a string");
      const errorResponse = createAppError(badRequestError);
      res.status(errorResponse.code).json(errorResponse);
      return;
    }

    // Validate macAddress field if present - must be string and not empty
    if (req.body.hasOwnProperty('macAddress')) {
      if (typeof req.body.macAddress !== 'string' || req.body.macAddress.trim() === '') {
        const badRequestError = new BadRequestError("MAC address must be a non-empty string");
        const errorResponse = createAppError(badRequestError);
        res.status(errorResponse.code).json(errorResponse);
        return;
      }
    }

    // Validate sensors array if present
    if (req.body.sensors) {
      if (!Array.isArray(req.body.sensors)) {
        const badRequestError = new BadRequestError("Sensors must be an array");
        const errorResponse = createAppError(badRequestError);
        res.status(errorResponse.code).json(errorResponse);
        return;
      }
      
      for (const sensor of req.body.sensors) {
        if (!sensor.macAddress || sensor.macAddress.trim() === '') {
          const badRequestError = new BadRequestError("Sensor MAC address is required");
          const errorResponse = createAppError(badRequestError);
          res.status(errorResponse.code).json(errorResponse);
          return;
        }
      }
    }
    
    await updateGatewaysByMacAddress(networkCode, gatewayMac, req.body);
    res.status(204).send();
  } catch (error) {
    const errorResponse = createAppError(error);
    res.status(errorResponse.code).json(errorResponse);
  }
});

// Delete a gateway (Admin & Operator)
router.delete("/:gatewayMac", authenticateUser([UserType.Admin, UserType.Operator]), validateNetworkCode, async(req, res, next) => {
  try {
    const { networkCode, gatewayMac } = req.params as { networkCode: string; gatewayMac: string };
    await deleteGatewaysByMacAddress(networkCode, gatewayMac);
    res.status(204).send();
  } catch (error) {
    const errorResponse = createAppError(error);
    res.status(errorResponse.code).json(errorResponse);
  }
});

router.all("", (req, res, next) => {
  if (!["GET", "POST"].includes(req.method)) {
    res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  } else {
    next();
  }
});

export default router;
