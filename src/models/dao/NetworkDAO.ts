import { Entity, PrimaryColumn, Column, OneToMany } from "typeorm";
import { GatewayDAO } from "./GatewayDAO";


// @Entity("networks")
// export class NetworkDAO {
//   @PrimaryColumn({ nullable: false })
//   code: string;

//   @Column({ nullable: true })
//   name: string;

//   @Column({ nullable: true })
//   description: string;

//   @OneToMany(() => GatewayDAO, gateway => gateway.network)
//   gateways: GatewayDAO[];
// }


@Entity("networks")
export class NetworkDAO {
  @PrimaryColumn({ nullable: false, type: 'varchar', length: 128})
  code!: string;

  @Column({ nullable: true, length: 128})
  name?: string;

  @Column({ nullable: true,  type: "text"})
  description?: string;

  @OneToMany(() => GatewayDAO, (gateway) => gateway.network, { cascade: true })
  gateways!: GatewayDAO[];
}
