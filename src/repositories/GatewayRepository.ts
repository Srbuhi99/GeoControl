import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import {GatewayDAO} from "@dao/GatewayDAO";
import {NetworkDAO} from "@dao/NetworkDAO";
import type {Sensor} from "@dto/Sensor";
import {ConflictError} from "@errors/ConflictError";
import { NotFoundError } from "@errors/NotFoundError";
import { BadRequestError } from "@errors/BadRequestError";

export class GatewayRepository{
    private repo: Repository<GatewayDAO>;

    constructor() {
        this.repo = AppDataSource.getRepository(GatewayDAO);
    }

    async createGateway(
        macAddress: string,
        name: string,
        description: string,
        sensor: Array<Sensor>,
        network: NetworkDAO
    ): Promise<GatewayDAO> {
        throwConflictIfFound(
            await this.repo.find({ where : {macAddress}}),
            () => true,
            `Gateway with macAddress '${macAddress}' already exists`
        );

        return this.repo.save({
            macAddress: macAddress,
            name: name,
            description: description,
            sensors: sensor,
            network: network,
            networkCode: network.code
        })
    }

    async getGatewaysByMacAddress(macAddress: string): Promise<GatewayDAO> {
        const gateway = await this.repo.findOne({
            where: { macAddress },
            relations: {
                sensors: true
            }
        });
        
        if (!gateway) {
            throw new NotFoundError(`Gateway with macAddress '${macAddress}' not found`);
        }
        
        return gateway;
    }

    async updateGatewaysByMacAddress(
        macAddress: string,
        name: string,
        description: string,
        newMacAddress?: string
    ) {
        const existGateway = findOrThrowNotFound(
            await this.repo.find({ where : {macAddress}}),
            () => true,
            `Gateway with macAddress '${macAddress}' not found`
        );

        // Check if there are actual changes
        const hasChanges = 
            (newMacAddress !== undefined && newMacAddress !== macAddress) ||
            name !== undefined ||
            description !== undefined;

        if (!hasChanges) {
            return; // No changes needed
        }

        // If updating MAC address, validate it's not empty and check for conflicts
        if (newMacAddress !== undefined) {
            if (!newMacAddress) {
                throw new BadRequestError("MAC address cannot be empty");
            }
            if (newMacAddress !== macAddress) {
                const existingGateway = await this.repo.findOne({ where: { macAddress: newMacAddress } });
                if (existingGateway) {
                    throw new ConflictError(`Gateway mac address ${newMacAddress} already in use`);
                }
            }
        }

        try {
            // Build update object with only the fields that are defined
            const updateData: any = {};
            
            if (newMacAddress !== undefined && newMacAddress !== macAddress) {
                updateData.macAddress = newMacAddress;
            }
            if (name !== undefined) {
                updateData.name = name;
            }
            if (description !== undefined) {
                updateData.description = description;
            }

            if (Object.keys(updateData).length > 0) {
                await this.repo.update(
                    { macAddress },
                    updateData
                );
            }
        } catch (error) {
            throw new Error(`Failed to update gateway: ${error.message}`);
        }
    }

    async deleteGatewaysByMacAddress(macAddress: string): Promise<void> {
        const existGateway = findOrThrowNotFound(
            await this.repo.find({ where : {macAddress}}),
            () => true,
            `Gateway with macAddress '${macAddress}' not found`
        );
        
        // This call will throw NotFoundError if gateway is not found
        const gateway = await this.getGatewaysByMacAddress(macAddress);
        await this.repo.remove(gateway);
    }
}