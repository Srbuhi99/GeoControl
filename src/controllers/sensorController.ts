import { SensorDAO } from "@models/dao/SensorDAO";
import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { ConflictError } from "@errors/ConflictError";
import { BadRequestError } from "@errors/BadRequestError";
import { NotFoundError } from "@errors/NotFoundError";

export async function createSensor(
  macAddress: string,
  name: string,
  description: string,
  variable: string,
  unit: string,
  networkCode: string,
  gatewayMac: string
): Promise<void> {
  const sensorRepo = new SensorRepository();
  const gatewayRepo = new GatewayRepository();
  const networkRepo = new NetworkRepository();
  
  // Validate network exists
  const network = await networkRepo.getNetworkByCode(networkCode);
  if (!network) {
    throw new NotFoundError(`Network with code '${networkCode}' not found`);
  }
  
  // Validate gateway exists
  const gateway = await gatewayRepo.getGatewaysByMacAddress(gatewayMac);
  
  await sensorRepo.createSensor(
    macAddress,
    name,
    description,
    variable,
    unit,
    gateway
  );
}

export async function getSensorByMac(
  networkCode: string,
  gatewayMac: string,
  macAddress: string
): Promise<SensorDAO | null> {
  const sensorRepo = new SensorRepository();
  const gatewayRepo = new GatewayRepository();
  const networkRepo = new NetworkRepository();
  
  // Validate network exists
  const network = await networkRepo.getNetworkByCode(networkCode);
  if (!network) {
    throw new NotFoundError(`Network with code '${networkCode}' not found`);
  }
  
  // Validate gateway exists
  const gateway = await gatewayRepo.getGatewaysByMacAddress(gatewayMac);
  
  return await sensorRepo.getSensorByMacAddress(macAddress);
}

export async function getSensorsByGatewayMac(
  networkCode: string,
  gatewayMac: string
): Promise<SensorDAO[]> {
  const sensorRepo = new SensorRepository();
  const gatewayRepo = new GatewayRepository();
  const networkRepo = new NetworkRepository();
  
  // Validate network exists
  const network = await networkRepo.getNetworkByCode(networkCode);
  if (!network) {
    throw new NotFoundError(`Network with code '${networkCode}' not found`);
  }
  
  // Validate gateway exists
  const gateway = await gatewayRepo.getGatewaysByMacAddress(gatewayMac);
  
  return await sensorRepo.getSensorsByGatewayMac(gatewayMac);
}

export async function deleteSensor(
  networkCode: string,
  gatewayMac: string,
  macAddress: string
): Promise<void> {
  const sensorRepo = new SensorRepository();
  const gatewayRepo = new GatewayRepository();
  const networkRepo = new NetworkRepository();
  
  // Validate network exists
  const network = await networkRepo.getNetworkByCode(networkCode);
  if (!network) {
    throw new NotFoundError(`Network with code '${networkCode}' not found`);
  }
  
  // Validate gateway exists
  const gateway = await gatewayRepo.getGatewaysByMacAddress(gatewayMac);
  
  await sensorRepo.deleteSensor(macAddress);
}

export async function updateSensor(
  networkCode: string,
  gatewayMac: string,
  macAddress: string,
  updates: Partial<SensorDAO>
): Promise<void> {
  const sensorRepo = new SensorRepository();
  const gatewayRepo = new GatewayRepository();
  const networkRepo = new NetworkRepository();
  
  // Validate network exists
  const network = await networkRepo.getNetworkByCode(networkCode);
  if (!network) {
    throw new NotFoundError(`Network with code '${networkCode}' not found`);
  }
  
  // Validate gateway exists
  const gateway = await gatewayRepo.getGatewaysByMacAddress(gatewayMac);
  
  // If macAddress is provided in updates, validate it's not empty
  if (updates.macAddress !== undefined && !updates.macAddress) {
    throw new BadRequestError("MAC address cannot be empty");
  }

  await sensorRepo.updateSensor(
    macAddress,
    updates.name,
    updates.description,
    updates.variable,
    updates.unit,
    updates.macAddress
  );
}
