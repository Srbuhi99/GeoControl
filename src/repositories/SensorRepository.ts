import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { ConflictError } from "@errors/ConflictError";

export class SensorRepository {
  private repo: Repository<SensorDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(SensorDAO);
  }

  async getSensorByMacAddress(macAddress: string): Promise<SensorDAO> {
    const sensor = await this.repo.find({ where: { macAddress } });
    return findOrThrowNotFound(
      sensor,
      () => true,
      `Sensor with macAddress ${macAddress} not found`
    );
  }

  async getSensorsByGatewayMac(gatewayMac: string): Promise<SensorDAO[]> {
    return this.repo.find({ where: { gateway: { macAddress: gatewayMac } } });
  }

  async createSensor(
    macAddress: string,
    name: string,
    description: string,
    variable: string,
    unit: string,
    gateway: GatewayDAO
  ): Promise<SensorDAO> {
    const existingSensors = await this.repo.find({ where: { macAddress } });
    throwConflictIfFound(
      existingSensors,
      () => true,
      `Sensor with macAddress ${macAddress} already exists`
    );

    const sensor = this.repo.create({
      macAddress,
      name,
      description,
      variable,
      unit,
      gateway,
    });

    return await this.repo.save(sensor);
  }

  async updateSensor(
    macAddress: string,
    name?: string,
    description?: string,
    variable?: string,
    unit?: string,
    newMacAddress?: string
  ) {
    const sensor = findOrThrowNotFound(
      await this.repo.find({ where: { macAddress } }),
      () => true,
      `Sensor with macAddress ${macAddress} not found`
    );

    // If updating MAC address, validate it's not empty
    if (newMacAddress !== undefined) {
      if (!newMacAddress) {
        throw new ConflictError("MAC address cannot be empty");
      }
      if (newMacAddress !== macAddress) {
        const existingSensor = await this.repo.findOne({ where: { macAddress: newMacAddress } });
        if (existingSensor) {
          throw new ConflictError(`Sensor mac address ${newMacAddress} already in use`);
        }
      }
    }

    // Check if there are actual changes
    const hasChanges = 
      (newMacAddress !== undefined && newMacAddress !== macAddress) ||
      name !== undefined ||
      description !== undefined ||
      variable !== undefined ||
      unit !== undefined;

    if (!hasChanges) {
      throw new ConflictError(`No changes detected for sensor ${macAddress}`);
    }

    try {
      // First update the MAC address if it's changing
      if (newMacAddress !== undefined && newMacAddress !== macAddress) {
        await this.repo.update(
          { macAddress },
          { macAddress: newMacAddress }
        );
      }

      // Then update other fields
      await this.repo.update(
        { macAddress: newMacAddress !== undefined ? newMacAddress : macAddress },
        { 
          name: name !== undefined ? name : sensor.name,
          description: description !== undefined ? description : sensor.description,
          variable: variable !== undefined ? variable : sensor.variable,
          unit: unit !== undefined ? unit : sensor.unit
        }
      );
    } catch (error) {
      throw new Error(`Failed to update sensor: ${error.message}`);
    }
  }

  async deleteSensor(macAddress: string) {
    const sensor = findOrThrowNotFound(
      await this.repo.find({ where: { macAddress } }),
      () => true,
      `Sensor with macAddress ${macAddress} not found`
    );
    await this.repo.remove(sensor);
  }

  async findByNetworkCode(networkCode: string): Promise<SensorDAO[]> {
    return this.repo.find({
      where: {
        gateway: {
          networkCode: networkCode
        }
      },
      relations: ['gateway']
    });
  }
}
