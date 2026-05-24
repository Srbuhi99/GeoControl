import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { NetworkDAO } from "@dao/NetworkDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { GatewayDAO } from "@dao/GatewayDAO";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { BadRequestError } from "@models/errors/BadRequestError";
import { CONFIG } from "@config";

export class NetworkRepository {
  private repo: Repository<NetworkDAO>;
  private gatewayRepo: Repository<GatewayDAO>;
  private measurementRepo: Repository<MeasurementDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(NetworkDAO);
    this.gatewayRepo = AppDataSource.getRepository(GatewayDAO);
    this.measurementRepo = AppDataSource.getRepository(MeasurementDAO);
  }

  getAllNetworks(): Promise<NetworkDAO[]> {
    return this.repo.find({
      relations: {
        gateways: {
          sensors: true
        }
      }
    });
  }

  async getNetworkByCode(code: string): Promise<NetworkDAO> {
    return findOrThrowNotFound(
      await this.repo.find({ 
        where: { code },
        relations: {
          gateways: {
            sensors: true
          }
        }
      }),
      () => true,
      `Network with code '${code}' not found`
    );
  }

  async createNetwork(code: string, name: string, description?: string): Promise<NetworkDAO> {
    throwConflictIfFound(
      await this.repo.find({ where: { code } }),
      () => true,
      `Network with code '${code}' already exists`
    );

    return this.repo.save({
      code,
      name,
      description
    });
  }

  async updateNetwork(code: string, name: string, description?: string, newCode?: string): Promise<NetworkDAO> {
    // Use a transaction to ensure data integrity
    return await AppDataSource.transaction(async transactionalEntityManager => {
      const networkRepo = transactionalEntityManager.getRepository(NetworkDAO);
      const gatewayRepo = transactionalEntityManager.getRepository(GatewayDAO);
      const measurementRepo = transactionalEntityManager.getRepository(MeasurementDAO);
      
      // Find the network
      const network = await networkRepo.findOne({ 
        where: { code },
        relations: {
          gateways: {
            sensors: true
          }
        }
      });

      if (!network) {
        throw new NotFoundError(`Network with code '${code}' not found`);
      }

      // Check if there are actual changes
      const hasChanges = 
        (newCode !== undefined && newCode !== code) ||
        (name !== undefined && name !== network.name) ||
        (description !== undefined && description !== network.description);

      if (!hasChanges) {
        throw new ConflictError(`No changes detected for network ${code}`);
      }
      
      // If updating the code, validate it's not empty
      if (newCode !== undefined) {
        if (!newCode) {
          throw new BadRequestError("Network code cannot be empty");
        }
        if (newCode !== code) {
          const existingNetwork = await networkRepo.findOne({ where: { code: newCode } });
          if (existingNetwork) {
            throw new ConflictError(`Network with code '${newCode}' already exists`);
          }
          
          // For code changes, we need to handle this carefully due to foreign key constraints
          // Instead of disabling foreign keys, we'll use a different approach:
          // 1. Create a new network with the new code
          // 2. Update all related entities to point to the new code
          // 3. Delete the old network
          
          // First, create the new network
          const newNetwork = await networkRepo.save({
            code: newCode,
            name: name !== undefined ? name : network.name,
            description: description !== undefined ? description : network.description
          });
          
          // Update all related entities to point to the new network code
          // 1. Update measurements first (they reference both network and gateway)
          await measurementRepo.update(
            { networkCode: code },
            { networkCode: newCode }
          );
          
          // 2. Update gateways
          await gatewayRepo.update(
            { networkCode: code },
            { networkCode: newCode }
          );
          
          // 3. Delete the old network (this should work now that all references are updated)
          await networkRepo.delete({ code: code });
          
          // Return the new network with relations
          const updatedNetwork = await networkRepo.findOne({
            where: { code: newCode },
            relations: {
              gateways: {
                sensors: true
              }
            }
          });

          if (!updatedNetwork) {
            throw new NotFoundError(`Failed to retrieve updated network with code '${newCode}'`);
          }

          return updatedNetwork;
        }
      }
      
      // Update other fields if they changed (no code change)
      if (name !== undefined && name !== network.name) {
        await networkRepo.update({ code: network.code }, { name: name });
        network.name = name;
      }
      
      if (description !== undefined && description !== network.description) {
        await networkRepo.update({ code: network.code }, { description: description });
        network.description = description;
      }
      
      // Return the updated network
      const updatedNetwork = await networkRepo.findOne({
        where: { code: network.code },
        relations: {
          gateways: {
            sensors: true
          }
        }
      });

      if (!updatedNetwork) {
        throw new NotFoundError(`Failed to retrieve updated network with code '${network.code}'`);
      }

      return updatedNetwork;
    });
  }

  async deleteNetwork(code: string): Promise<void> {
    await this.repo.remove(await this.getNetworkByCode(code));
  }
} 


