import {Gateway as GatewayDTO} from "@dto/Gateway";
import {GatewayRepository} from "@repositories/GatewayRepository";
import {mapGatewayDAOToDTO, mapUserDAOToDTO} from "@services/mapperService";
import {NetworkRepository} from "@repositories/NetworkRepository";
import AppError from "@errors/AppError";
import {ConflictError} from "@errors/ConflictError";
import {BadRequestError} from "@errors/BadRequestError";
import {NotFoundError} from "@errors/NotFoundError";

function isPlainEmptyObject(obj: any) {
    return obj && typeof obj === 'object' && obj.constructor === Object && Object.keys(obj).length === 0;
}

export async function getAllGatewaysByNetworkCode(networkCode: string): Promise<GatewayDTO[]> {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    const network = await networkRepo.getNetworkByCode(networkCode);
    if (!network) {
        throw new NotFoundError(`Network with code '${networkCode}' not found`);
    }

    const gateways: GatewayDTO[] = [];
    
    // Get full gateway data including sensors for each gateway
    for (const gateway of network.gateways) {
        const fullGateway = await gatewayRepo.getGatewaysByMacAddress(gateway.macAddress);
        if (fullGateway) {
            const gatewayDto = mapGatewayDAOToDTO(fullGateway);
            // Always include sensors as array
            if (!('sensors' in gatewayDto)) gatewayDto.sensors = [];
            gateways.push(gatewayDto);
        }
    }
    
    return gateways;
}

export async function createGateway(networkCode: string, gatewayDto: GatewayDTO): Promise<void> {
    // Validate unexpected fields first
    const allowedFields = ['macAddress', 'name', 'description', 'sensors'];
    const unexpectedFields = Object.keys(gatewayDto).filter(field => !allowedFields.includes(field));
    if (unexpectedFields.length > 0) {
        throw new BadRequestError(`Unexpected fields found: ${unexpectedFields.join(', ')}`);
    }

    if (!networkCode) {
        throw new BadRequestError("networkCode is required");
    }
    if (!Object.prototype.hasOwnProperty.call(gatewayDto, 'macAddress') || gatewayDto.macAddress === "" || gatewayDto.macAddress === null || gatewayDto.macAddress === undefined) {
        throw new BadRequestError("macAddress is required");
    }
    if (!gatewayDto || isPlainEmptyObject(gatewayDto)) {
        throw new BadRequestError("Missing required fields");
    }

    // Validate sensors if present
    if (gatewayDto.sensors) {
        if (!Array.isArray(gatewayDto.sensors)) {
            throw new BadRequestError("Invalid sensor data");
        }
        for (const sensor of gatewayDto.sensors) {
            if (!sensor.macAddress) {
                throw new BadRequestError("Invalid sensor data");
            }
        }
    }

    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();
    
    const network = await networkRepo.getNetworkByCode(networkCode);
    if (!network) {
        throw new NotFoundError(`Network with code '${networkCode}' not found`);
    }

    // Check if gateway already exists
    try {
        const existingGateway = await gatewayRepo.getGatewaysByMacAddress(gatewayDto.macAddress);
        // If we get here, gateway exists
        throw new ConflictError("Gateway with this MAC address already exists");
    } catch (error) {
        // If it's a NotFoundError, that's what we want - gateway doesn't exist
        if (error.name === "NotFoundError" || (error.message && error.message.includes("not found"))) {
            // Gateway doesn't exist, continue with creation
        } else {
            // Re-throw any other error
            throw error;
        }
    }

    await gatewayRepo.createGateway(
        gatewayDto.macAddress,
        gatewayDto.name,
        gatewayDto.description,
        gatewayDto.sensors || [],
        network
    );
}

export async function getGatewaysByMacAddress(networkCode: string, macAddress: string): Promise<GatewayDTO> {
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();
    
    const network = await networkRepo.getNetworkByCode(networkCode);
    if (!network) {
        throw new NotFoundError(`Network with code '${networkCode}' not found`);
    }

    const gateway = await gatewayRepo.getGatewaysByMacAddress(macAddress);
    const gatewayDto = mapGatewayDAOToDTO(gateway);
    if (!('sensors' in gatewayDto)) gatewayDto.sensors = [];
    return gatewayDto;
}

export async function updateGatewaysByMacAddress(networkCode: string, macAddress: string, updates: Partial<GatewayDTO>): Promise<void> {
    if (Object.keys(updates).length === 0) {
        throw new BadRequestError("No update data provided");
    }

    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    
    const network = await networkRepo.getNetworkByCode(networkCode);
    if (!network) {
        throw new NotFoundError(`Network with code '${networkCode}' not found`);
    }

    const gateway = await gatewayRepo.getGatewaysByMacAddress(macAddress);

    // Validate MAC address if provided
    if (updates.macAddress !== undefined) {
        if (!updates.macAddress) {
            throw new BadRequestError("MAC address cannot be empty");
        }
    }

    // Always pass the new MAC address for updates
    await gatewayRepo.updateGatewaysByMacAddress(
        macAddress,
        updates.name,
        updates.description,
        updates.macAddress
    );
}

export async function deleteGatewaysByMacAddress(networkCode: string, macAddress: string): Promise<void> {
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();
    
    const network = await networkRepo.getNetworkByCode(networkCode);
    if (!network) {
        throw new NotFoundError(`Network with code '${networkCode}' not found`);
    }

    const gateway = await gatewayRepo.getGatewaysByMacAddress(macAddress);

    await gatewayRepo.deleteGatewaysByMacAddress(macAddress);
}