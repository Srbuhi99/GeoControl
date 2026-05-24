import { Token as TokenDTO } from "@dto/Token";
import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { Network as NetworkDTO } from "@dto/Network";
import { NetworkDAO } from "@dao/NetworkDAO";
import { AppError } from "@errors/AppError";

import { User as UserDTO } from "@dto/User";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { UserDAO } from "@models/dao/UserDAO";
import { ErrorDTO } from "@models/dto/ErrorDTO";
import { UserType } from "@models/UserType";
import {GatewayDAO} from "@dao/GatewayDAO";
import type {Sensor} from "@dto/Sensor";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { SensorDAO } from "@dao/SensorDAO";

export function createErrorDTO(
  code: number,
  message?: string,
  name?: string
): ErrorDTO {
  return removeNullAttributes({
    code,
    name,
    message
  }) as ErrorDTO;
}

export function createTokenDTO(token: string): TokenDTO {
  return removeNullAttributes({
    token: token
  }) as TokenDTO;
}

export function createUserDTO(
  username: string,
  type: UserType,
  password?: string
): UserDTO {
  return removeNullAttributes({
    username,
    type,
    password
  }) as UserDTO;
}

export function mapUserDAOToDTO(userDAO: UserDAO): UserDTO {
  return createUserDTO(userDAO.username, userDAO.type);
}


/**
 * Maps a NetworkDAO object to a NetworkDTO object
 * @param networkDAO - NetworkDAO object to map
 * @returns NetworkDTO object
 * @throws {AppError} If networkDAO is invalid
 */
export function mapNetworkDAOToDTO(networkDAO: NetworkDAO): NetworkDTO {
  if (!networkDAO || !networkDAO.code) {
    throw new AppError("Invalid NetworkDAO provided", 400);
  }
  return removeNullAttributes({
    code: networkDAO.code,
    name: networkDAO.name,
    description: networkDAO.description,
    gateways: networkDAO.gateways?.map(mapGatewayDAOToDTO)
  }) as NetworkDTO;
}


export function createGatewayDTO(
    macAddress?: string,
    name?: string,
    description?: string,
    sensors?: Array<Sensor>
): GatewayDTO {
  return removeNullAttributes({
    macAddress,
    name,
    description,
    sensors
  }) as GatewayDTO;
}

export function mapGatewayDAOToDTO(gatewayDAO: GatewayDAO): GatewayDTO{
  return createGatewayDTO(gatewayDAO.macAddress, gatewayDAO.name, gatewayDAO.description, gatewayDAO.sensors);
}

export function createSensorDTO(
  macAddress?: string,
  gatewayMac?: string,
  name?: string,
  description?: string,
  variable?: string,
  unit?: string
): SensorDTO {
  return removeNullAttributes({
    macAddress,
    gatewayMac,
    name,
    description,
    variable,
    unit
  }) as SensorDTO;
}

export function mapSensorDAOToDTO(sensorDAO: SensorDAO): SensorDTO {
  return createSensorDTO(
    sensorDAO.macAddress,
    sensorDAO.gatewayMac,
    sensorDAO.name,
    sensorDAO.description,
    sensorDAO.variable,
    sensorDAO.unit
  );
}

function removeNullAttributes<T extends Record<string, any>>(dto: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(dto).filter(
      ([_, value]) =>
        value !== null &&
        value !== undefined &&
        (!Array.isArray(value) || value.length > 0)
    )
  ) as Partial<T>;
}

export function mapMeasurementDAOToDTO(measurementDAO: MeasurementDAO): MeasurementDTO {
  return removeNullAttributes({
    createdAt: measurementDAO.createdAt,
    value: measurementDAO.value,
    isOutlier: measurementDAO.isOutlier,
  }) as MeasurementDTO;
}
