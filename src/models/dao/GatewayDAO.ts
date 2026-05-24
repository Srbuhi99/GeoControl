import { SensorDAO } from "@dao/SensorDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { Entity, PrimaryColumn, Column, ManyToOne, OneToMany, JoinColumn } from "typeorm";

// @Entity("Gateway")
// export class GatewayDAO {
//     @PrimaryColumn({nullable: false})
//     macAddress: string;

//     @Column({ nullable: false })
//     name: string;

//     @Column({ nullable: false })
//     description: string;

//     @ManyToOne( ()=> NetworkDAO, network => network.gateways, {
//         onDelete: "CASCADE",
//         onUpdate: "CASCADE"
//     })
//     @JoinColumn({name:'network', referencedColumnName:'code'})
//     network: NetworkDAO;

//     @OneToMany(() => SensorDAO, sensor => sensor.gateway, {
//         nullable: true,
//         eager: true,
//     })
//     sensors: SensorDAO[];
// }
@Entity("gateways")
export class GatewayDAO {
  // Primary Key
  @PrimaryColumn({ name: "mac_address", type: "varchar", length: 128 })
  macAddress!: string;

  // Foreign Key on network
  @Column({ name: "network_code", type: "varchar", length: 128 })
  networkCode!: string;

  @Column({ nullable: true })
  name?: string;

  @Column({ nullable: true })
  description?: string;

  @ManyToOne(
    () => NetworkDAO,
    n => n.gateways,
    { onUpdate: "CASCADE", onDelete: "CASCADE" }
  )
  @JoinColumn([{ name: "network_code", referencedColumnName: "code" }])
  network!: NetworkDAO;

  @OneToMany(() => SensorDAO, sensor => sensor.gateway, { eager: true })
  sensors!: SensorDAO[];
}