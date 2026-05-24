import { NetworkDAO } from "@dao/NetworkDAO";
import { NetworkRepository } from "@repositories/NetworkRepository";;
import { BadRequestError } from "@models/errors/BadRequestError";

// Create a default repository instance
export const networkRepository = new NetworkRepository();

const codeRegex = /^[A-Z0-9]+$/i; // Only alphanumeric, no spaces

export async function getAllNetworks(): Promise<NetworkDAO[]> {
  try {
    return await networkRepository.getAllNetworks();
  } catch (error) {
    throw error;
  }
}

export async function getNetwork(networkCode: string): Promise<NetworkDAO> {
  try {
    return await networkRepository.getNetworkByCode(networkCode);
  } catch (error) {
    throw error;
  }
}

export async function createNetwork(network: NetworkDAO): Promise<void> {
  try {
    // Check for unexpected fields
    const allowedFields = ['code', 'name', 'description', 'gateways'];
    const unexpectedFields = Object.keys(network).filter(key => !allowedFields.includes(key));
    if (unexpectedFields.length > 0) {
      throw new BadRequestError(`Unexpected fields found: ${unexpectedFields.join(', ')}`);
    }

    if (!network.code) {
      throw new BadRequestError("Missing required field: code is required.");
    }

    if (typeof network.code !== 'string') {
      throw new BadRequestError('Network code must be a string.');
    }

    if (!codeRegex.test(network.code)) {
      throw new BadRequestError("Network code must be alphanumeric with no spaces.");
    }

    await networkRepository.createNetwork(network.code, network.name, network.description);
  } catch (error) {
    throw error;
  }
}

export async function updateNetwork(networkCode: string, network: NetworkDAO): Promise<void> {
  try {
    // Check for unexpected fields
    const allowedFields = ['code', 'name', 'description', 'gateways'];
    const unexpectedFields = Object.keys(network).filter(key => !allowedFields.includes(key));
    if (unexpectedFields.length > 0) {
      throw new BadRequestError(`Unexpected fields found: ${unexpectedFields.join(', ')}`);
    }

    if (network.code) {
      if (typeof network.code !== 'string') {
        throw new BadRequestError('Network code must be a string.');
      }

      if (!codeRegex.test(network.code)) {
        throw new BadRequestError("Network code must be alphanumeric with no spaces.");
      }
    }

    await networkRepository.updateNetwork(networkCode, network.name, network.description, network.code);
  } catch (error) {
    throw error;
  }
}

export async function deleteNetwork(networkCode: string): Promise<void> {
  try {
    await networkRepository.deleteNetwork(networkCode);
  } catch (error) {
    throw error;
  }
} 