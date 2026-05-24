import {
    Entity,
    Column,
    PrimaryColumn,
    ManyToOne,
    JoinColumn,
} from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";


@Entity("measurements")
export class MeasurementDAO {

    // Foreign Key
    @PrimaryColumn({ name: "network_code", type: "varchar", length: 128 })
    networkCode!: string;

    // Foreign Key
    @PrimaryColumn({ name: "gateway_mac", type: "varchar", length: 128 })
    gatewayMac!: string;

    // Foreign Key
    @PrimaryColumn({ name: "sensor_mac", type: "varchar", length: 128 })
    sensorMac!: string;

    @PrimaryColumn({ name: "created_at", type: "datetime" })
    createdAt!: Date;

    @Column({ type: "float", nullable: false })
    value!: number;

    @Column({ name: "is_outlier", type: "boolean", nullable: true })
    isOutlier?: boolean;

    @ManyToOne(() => NetworkDAO, { onUpdate: "CASCADE", onDelete: "CASCADE" })
    @JoinColumn({ name: "network_code", referencedColumnName: "code" })
    network?: NetworkDAO;

    @ManyToOne(() => GatewayDAO, { onUpdate: "CASCADE", onDelete: "CASCADE" })
    @JoinColumn({ name: "gateway_mac", referencedColumnName: "macAddress" })
    gateway?: GatewayDAO;

    @ManyToOne(() => SensorDAO, { onUpdate: "CASCADE", onDelete: "CASCADE" })
    @JoinColumn({ name: "sensor_mac", referencedColumnName: "macAddress" })
    sensor?: SensorDAO;
}