import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import {
  createNetwork,
  deleteNetwork,
  getAllNetworks,
  getNetwork,
  updateNetwork
} from "@controllers/networkController";
import { NetworkFromJSON, NetworkToJSON } from "@dto/Network";
import { NetworkDAO } from "@dao/NetworkDAO";
import { BadRequestError } from "@models/errors/BadRequestError";

const router = Router();

// Get all networks (Any authenticated user)
router.get("", authenticateUser(), async (req, res, next) => {
  try {
    const networks = await getAllNetworks();
    res.status(200).json(networks.map(network => NetworkToJSON(network)));
  } catch (error) {
    next(error);
  }
});

// Create a new network (Admin & Operator)
router.post("", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    // Validate request body
    const allowedFields = ['code', 'name', 'description', 'gateways'];
    const unexpectedFields = Object.keys(req.body).filter(key => !allowedFields.includes(key));
    if (unexpectedFields.length > 0) {
      res.status(400).json({
        error: `Unexpected fields found: ${unexpectedFields.join(', ')}`
      });
      return;
    }

    const networkDTO = NetworkFromJSON(req.body);
    const networkDAO = new NetworkDAO();
    networkDAO.code = networkDTO.code!;
    networkDAO.name = networkDTO.name;
    networkDAO.description = networkDTO.description;
    await createNetwork(networkDAO);
    res.status(201).send();
  } catch (error) {
    if (error instanceof BadRequestError) {
      res.status(400).json({
        error: error.message
      });
      return;
    }
    next(error);
  }
});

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

// Get a specific network (Any authenticated user)
router.get("/:networkCode", authenticateUser(), async (req, res, next) => {
  try {
    const network = await getNetwork(req.params.networkCode);
    res.status(200).json(NetworkToJSON(network));
  } catch (error) {
    if (error instanceof BadRequestError) {
      res.status(400).json({
        error: error.message
      });
      return;
    }
    next(error);
  }
});

// Update a network (Admin & Operator)
router.patch("/:networkCode", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    // Validate request body
    const allowedFields = ['code', 'name', 'description', 'gateways'];
    const unexpectedFields = Object.keys(req.body).filter(key => !allowedFields.includes(key));
    if (unexpectedFields.length > 0) {
      res.status(400).json({
        error: `Unexpected fields found: ${unexpectedFields.join(', ')}`
      });
      return;
    }

    // If no fields provided, send 204 and end
    if (Object.keys(req.body).length === 0) {
      res.status(204).send();
      return;
    }

    const networkDTO = NetworkFromJSON(req.body);
    const networkDAO = new NetworkDAO();
    networkDAO.code = networkDTO.code;
    networkDAO.name = networkDTO.name;
    networkDAO.description = networkDTO.description;
    await updateNetwork(req.params.networkCode, networkDAO);
    res.status(204).send();
  } catch (error) {
    if (error instanceof BadRequestError) {
      res.status(400).json({
        error: error.message
      });
      return;
    }
    next(error);
  }
});

// Delete a network (Admin & Operator)
router.delete("/:networkCode", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    await deleteNetwork(req.params.networkCode);
    res.status(204).send();
  } catch (error) {
    if (error instanceof BadRequestError) {
      res.status(400).json({
        error: error.message
      });
      return;
    }
    next(error);
  }
});

export default router;
