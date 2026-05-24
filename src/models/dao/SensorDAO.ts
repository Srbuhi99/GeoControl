import {Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, OneToMany} from "typeorm";
import {GatewayDAO} from "@dao/GatewayDAO";
import {MeasurementDAO} from "@dao/MeasurementDAO";


/**
 * SensorDAO represents the "anagrafica" of a sensor.
 * A sensor is uniquely identified by its own macAddress.
 */
@Entity("sensors")
export class SensorDAO {

    // Sensor Mac (PK)
    @PrimaryColumn({ name: "mac_address", type: "varchar", length: 128 })
    macAddress!: string;

    // Gateway Mac (FK)
    @Column({ name: "gateway_mac", type: "varchar", length: 128 })
    gatewayMac!: string;

    // Name shown in the UI
    @Column({nullable: false, length: 128})
    name!: string;

    // Description of the sensor
    @Column({nullable: true, type: "text"})
    description?: string;

    // variable measured by the sensor (temperature, humidity, ...)
    @Column({nullable: false, length: 128})
    variable!: string;

    // Measurement unit (C, K, ...)
    @Column({nullable: false, length: 32})
    unit!: string;

    /* Many-to-One to Gateway */
    @ManyToOne(
        () => GatewayDAO, g => g.sensors,
        { onUpdate: "CASCADE", onDelete: "CASCADE" })
    @JoinColumn({ name: "gateway_mac", referencedColumnName: "macAddress" })
    gateway!: GatewayDAO;

    /* 1-N verso Measurement */
    @OneToMany(() => MeasurementDAO, m => m.sensor, { cascade: true })
    measurements!: MeasurementDAO[];
}