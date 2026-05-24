import {Measurements} from "@dto/Measurements";
import {Stats} from "@dto/Stats";
import {MeasurementRepository} from "@repositories/MeasurementRepository";
import {AppDataSource} from "@database";
import {SensorDAO} from "@dao/SensorDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import {NotFoundError} from "@errors/NotFoundError";
import {In} from "typeorm";

function normalizeSensorMacs(sensorMacsRaw: string | string[] | undefined): string[] {
    if (!sensorMacsRaw) return [];
    if (Array.isArray(sensorMacsRaw)) return sensorMacsRaw;
    return sensorMacsRaw.split(',').map(s => s.trim()).filter(Boolean);
}

function calculateStats(
    measurements: { value: number, createdAt: Date }[],
    requestedStartDate?: Date,
    requestedEndDate?: Date
) {
    function round(num: number | null, digits = 2): number | null {
        return num === null ? null : Math.round(num * 10 ** digits) / 10 ** digits;
    }

    if (!measurements.length) {
        return {
            startDate: requestedStartDate || null,
            endDate: requestedEndDate || null,
            mean: 0,
            variance: 0,
            upperThreshold: 0,
            lowerThreshold: 0
        };
    }

    const values = measurements.map(m => m.value);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;

    const sortedValues = [...values].sort((a, b) => a - b);
    const median = sortedValues.length % 2 === 0
        ? (sortedValues[sortedValues.length / 2 - 1] + sortedValues[sortedValues.length / 2]) / 2
        : sortedValues[Math.floor(sortedValues.length / 2)];

    const absoluteDeviations = values.map(v => Math.abs(v - median));
    const sortedDeviations = absoluteDeviations.sort((a, b) => a - b);
    const mad = sortedDeviations.length % 2 === 0
        ? (sortedDeviations[sortedDeviations.length / 2 - 1] + sortedDeviations[sortedDeviations.length / 2]) / 2
        : sortedDeviations[Math.floor(sortedDeviations.length / 2)];

    let upperThreshold: number;
    let lowerThreshold: number;

    if (mad === 0) {
        const stdDev = Math.sqrt(variance);
        upperThreshold = mean + 2 * stdDev;
        lowerThreshold = mean - 2 * stdDev;
    } else {
        const threshold = 3.5;
        const consistencyConstant = 1.4826;
        upperThreshold = median + threshold * mad * consistencyConstant;
        lowerThreshold = median - threshold * mad * consistencyConstant;
    }

    return {
        startDate: requestedStartDate || measurements[0].createdAt,
        endDate: requestedEndDate || measurements[measurements.length - 1].createdAt,
        mean: round(mean, 2),
        variance: round(variance, 2),
        upperThreshold: round(upperThreshold, 2),
        lowerThreshold: round(lowerThreshold, 2)
    };
}

export async function addMeasurements(
    sensorMac: string,
    data: any[],
    networkCode?: string,
    gatewayMac?: string
): Promise<void> {
    // Проверка на существование sensor вместе с gateway и network
    const where: any = {macAddress: sensorMac};
    if (networkCode) {
        where.gateway = {network: {code: networkCode}};
    }
    if (gatewayMac) {
        where.gateway = where.gateway || {};
        where.gateway.macAddress = gatewayMac;
    }

    const sensor = await AppDataSource.getRepository(SensorDAO).findOne({
        where,
        relations: {gateway: {network: true}}
    });

    if (!sensor) {
        throw new NotFoundError(
            `Sensor with macAddress ${sensorMac}` +
            (networkCode ? ` in network ${networkCode}` : '') +
            (gatewayMac ? ` and gateway ${gatewayMac}` : '') +
            ` not found`
        );
    }

    const repo = new MeasurementRepository();
    await repo.saveMeasurements(sensorMac, data);
}

export async function getMeasurementsForSensor(
    sensorMac: string,
    startDate?: string,
    endDate?: string,
    networkCode?: string,
    gatewayMac?: string,
): Promise<Measurements> {

    const where: any = { macAddress: sensorMac };
    if (networkCode) {
        where.gateway = { network: { code: networkCode } };
    }
    if (gatewayMac) {
        where.gateway = where.gateway || {};
        where.gateway.macAddress = gatewayMac;
    }

    const sensor = await AppDataSource.getRepository(SensorDAO).findOne({
        where,
        relations: { gateway: { network: true } }
    });

    if (!sensor) {
        throw new NotFoundError(
            `Sensor with macAddress ${sensorMac}` +
            (networkCode ? ` in network ${networkCode}` : '') +
            (gatewayMac ? ` and gateway ${gatewayMac}` : '') +
            ` not found`
        );
    }

    const repo = new MeasurementRepository();
    const measurementsDao = await repo.getMeasurementsBySensor(
        sensorMac,
        startDate ? new Date(startDate) : undefined,
        endDate ? new Date(endDate) : undefined
    );

    const filtered = measurementsDao.filter(m => {
        const afterStart = !startDate || new Date(m.createdAt) >= new Date(startDate);
        const beforeEnd = !endDate || new Date(m.createdAt) <= new Date(endDate);
        return afterStart && beforeEnd;
    });

    const sorted = filtered.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    const stats = calculateStats(
        sorted,
        startDate ? new Date(startDate) : undefined,
        endDate ? new Date(endDate) : undefined
    );

    const resultMeasurements = sorted.map(m => ({
        createdAt: m.createdAt,
        value: m.value,
        isOutlier: stats.mean !== null ? (m.value > stats.upperThreshold || m.value < stats.lowerThreshold) : false,
    }));

    return {
        sensorMacAddress: sensorMac,
        stats,
        measurements: resultMeasurements,
    };
}

export async function getMeasurementsForNetwork(
    sensorMacsRaw: string | string[] | undefined,
    startDate?: string,
    endDate?: string,
    networkCode?: string
): Promise<Measurements[]> {
    let sensorMacs = normalizeSensorMacs(sensorMacsRaw);

    if (networkCode) {
        const sensorRepo = AppDataSource.getRepository(SensorDAO);
        const networkSensors = await sensorRepo.find({
            where: {gateway: {network: {code: networkCode}}},
            relations: {gateway: {network: true}}
        });


        const networkRepo = AppDataSource.getRepository(NetworkDAO);
        const network = await networkRepo.findOne({
            where: { code: networkCode }
        });
        if (!network) {
                throw new NotFoundError(`Network with code ${networkCode} not found`);
        }

        if (sensorMacs && sensorMacs.length > 0) {
            const networkSensorMacs = new Set(networkSensors.map(s => s.macAddress));
            sensorMacs = sensorMacs.filter(mac => networkSensorMacs.has(mac));
        } else {
            sensorMacs = networkSensors.map(s => s.macAddress);
        }
    } else {
        if (sensorMacs && sensorMacs.length > 0) {
            const sensorRepo = AppDataSource.getRepository(SensorDAO);
            const existingSensors = await sensorRepo.findBy({
                macAddress: In(sensorMacs)
            });
            const existingMacs = new Set(existingSensors.map(s => s.macAddress));
            sensorMacs = sensorMacs.filter(mac => existingMacs.has(mac));
        }
    }

    if (!sensorMacs.length) return [];
    return await Promise.all(sensorMacs.map(mac =>
        getMeasurementsForSensor(mac, startDate, endDate, networkCode)
    ));
}

export async function getSensorStats(
    sensorMac: string,
    startDate?: string,
    endDate?: string,
    networkCode?: string,
    gatewayMac?: string,
): Promise<Stats> {
    const res = await getMeasurementsForSensor(sensorMac, startDate, endDate, networkCode, gatewayMac);
    return res.stats;
}

export async function getSensorOutliers(
    sensorMac: string,
    startDate?: string,
    endDate?: string,
    networkCode?: string,
    gatewayMac?: string,
): Promise<Measurements> {
    const full = await getMeasurementsForSensor(sensorMac, startDate, endDate, networkCode, gatewayMac);

    return {
        ...full,
        measurements: full.measurements?.filter(m => m.isOutlier),
    };
}

export async function getNetworkStats(
    networkCode: string,
    startDate?: string,
    endDate?: string,
    sensorMacs?: string[]
): Promise<{ sensorMacAddress: string; stats: Stats }[]> {
    const measurements = await getMeasurementsForNetwork(sensorMacs, startDate, endDate, networkCode);

    return measurements.map(x => ({
        sensorMacAddress: x.sensorMacAddress,
        stats: x.stats
    }));
}


export async function getNetworkOutliers(
    networkCode: string,
    startDate?: string,
    endDate?: string,
    sensorMacs?: string[]
): Promise<Measurements[]> {
    const measurements = await getMeasurementsForNetwork(sensorMacs, startDate, endDate, networkCode);
    return measurements.map(measurement => ({
        ...measurement,
        measurements: measurement.measurements?.filter(m => m.isOutlier),
    }));
}