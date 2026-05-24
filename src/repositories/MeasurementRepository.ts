import {AppDataSource} from "@database";
import {Repository} from "typeorm";
import {MeasurementDAO} from "@dao/MeasurementDAO";
import {SensorDAO} from "@dao/SensorDAO";
import {NotFoundError} from "@errors/NotFoundError";
import {ConflictError} from "@errors/ConflictError";

export class MeasurementRepository {
    private repo: Repository<MeasurementDAO>;

    constructor() {
        this.repo = AppDataSource.getRepository(MeasurementDAO);
    }


    async saveMeasurements(sensorMac: string, data: Array<{
        createdAt: Date;
        value: number;
        isOutlier?: boolean;
    }>): Promise<void> {
        const sensorRepo = AppDataSource.getRepository(SensorDAO);

        const sensor = await sensorRepo.findOne({
            where: { macAddress: sensorMac },
            relations: {
                gateway: {
                    network: true
                }
            }
        });

        if (!sensor || !sensor.gateway || !sensor.gateway.network) {
            throw new NotFoundError(`Sensor with MAC ${sensorMac} not found or has missing relations.`);
        }

        const measurements = data.map(entry => {
            const m = new MeasurementDAO();
            m.sensor = sensor;
            m.createdAt = entry.createdAt;
            m.value = entry.value;
            m.isOutlier = entry.isOutlier;
            m.networkCode = sensor.gateway.network.code;
            m.gatewayMac = sensor.gateway.macAddress;
            return m;
        });

        try {
            await this.repo.save(measurements);
        } catch (err: any) {
            if (
                err.code === "SQLITE_CONSTRAINT" ||
                (err.message && err.message.includes("UNIQUE constraint failed"))
            ) {
                throw new ConflictError("Measurement for this sensor, gateway, network, and timestamp already exists");
            }
            throw err;
        }
    }

    async getMeasurementsBySensor(sensorMac: string, startDate?: Date, endDate?: Date): Promise<MeasurementDAO[]> {
        const query = this.repo
            .createQueryBuilder("m")
            .innerJoinAndSelect("m.sensor", "s")
            .where("s.macAddress = :sensorMac", { sensorMac });

        if (startDate) query.andWhere("m.createdAt >= :startDate", { startDate });
        if (endDate) query.andWhere("m.createdAt <= :endDate", { endDate });

        return query.getMany();
    }

    async getMeasurementsBySensorList(sensorMacs: string[], startDate?: Date, endDate?: Date): Promise<MeasurementDAO[]> {
        const query = this.repo
            .createQueryBuilder("m")
            .innerJoinAndSelect("m.sensor", "s")
            .where("s.macAddress IN (:...sensorMacs)", { sensorMacs });

        if (startDate) query.andWhere("m.createdAt >= :startDate", { startDate });
        if (endDate) query.andWhere("m.createdAt <= :endDate", { endDate });

        return query.getMany();
    }

    async getStatsBySensor(sensorMac: string, startDate?: string, endDate?: string): Promise<{
        mean: number | null;
        variance: number | null;
    }> {
        const query = this.repo
            .createQueryBuilder("measurement")
            .select("AVG(measurement.value)", "mean")
            .addSelect("AVG(measurement.value * measurement.value) - AVG(measurement.value) * AVG(measurement.value)", "variance")
            .innerJoin("measurement.sensor", "sensor")
            .where("sensor.macAddress = :sensorMac", {sensorMac});

        if (startDate) {
            query.andWhere("measurement.createdAt >= :startDate", {startDate});
        }

        if (endDate) {
            query.andWhere("measurement.createdAt <= :endDate", {endDate});
        }

        const result = await query.getRawOne();

        if (result.mean === null) {
            return {
                mean: 0,
                variance: 0,
            };
        }
        return {
            mean: parseFloat(result.mean),
            variance: parseFloat(result.variance),
        };
    }

    async getOutliersBySensor(
        sensorMac: string,
        startDate?: string,
        endDate?: string
    ): Promise<MeasurementDAO[]> {
        const stats = await this.getStatsBySensor(sensorMac, startDate, endDate);

        if (stats.mean === null || stats.variance === null) {
            return [];
        }

        const stdDev = Math.sqrt(stats.variance);
        const upper = stats.mean + 2 * stdDev;
        const lower = stats.mean - 2 * stdDev;

        const qb = this.repo
            .createQueryBuilder("m")
            .innerJoin("m.sensor", "s")
            .where("s.macAddress = :sensorMac", { sensorMac })
            .andWhere("(m.value > :upper OR m.value < :lower)", { upper, lower });

        if (startDate) qb.andWhere("m.createdAt >= :startDate", { startDate });
        if (endDate) qb.andWhere("m.createdAt <= :endDate", { endDate });

        return qb.getMany();
    }

    async getStatsByNetwork(
        networkCode: string,
        startDate?: string,
        endDate?: string
    ): Promise<{ mean: number | null; variance: number | null }> {
        const sensors = await AppDataSource.getRepository(SensorDAO).find({
            where: {gateway: {network: {code: networkCode}}},
            relations: {gateway: {network: true}},
        });

        const sensorMacs = sensors.map(s => s.macAddress);
        if (sensorMacs.length === 0) return {mean: null, variance: null};

        const data = await this.repo
            .createQueryBuilder("m")
            .where("m.sensor.macAddress IN (:...sensorMacs)", {sensorMacs})
            .andWhere(startDate ? "m.createdAt >= :startDate" : "1=1", {startDate})
            .andWhere(endDate ? "m.createdAt <= :endDate" : "1=1", {endDate})
            .getMany();

        if (data.length === 0) return {mean: null, variance: null};

        const values = data.map(m => m.value);
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance =
            values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;

        return {mean, variance};
    }

    async getOutliersByNetwork(
        networkCode: string,
        startDate?: string,
        endDate?: string
    ): Promise<MeasurementDAO[]> {
        const stats = await this.getStatsByNetwork(networkCode, startDate, endDate);
        if (stats.mean === null || stats.variance === null) return [];

        const stdDev = Math.sqrt(stats.variance);
        const upper = stats.mean + 2 * stdDev;
        const lower = stats.mean - 2 * stdDev;

        const sensors = await AppDataSource.getRepository(SensorDAO).find({
            where: {gateway: {network: {code: networkCode}}},
            relations: {gateway: {network: true}},
        });

        const sensorMacs = sensors.map(s => s.macAddress);
        if (sensorMacs.length === 0) return [];

        const qb = this.repo
            .createQueryBuilder("m")
            .where("m.sensor.macAddress IN (:...sensorMacs)", {sensorMacs})
            .andWhere("(m.value > :upper OR m.value < :lower)", {upper, lower});

        if (startDate) qb.andWhere("m.createdAt >= :startDate", {startDate});
        if (endDate) qb.andWhere("m.createdAt <= :endDate", {endDate});

        return qb.getMany();
    }
}
