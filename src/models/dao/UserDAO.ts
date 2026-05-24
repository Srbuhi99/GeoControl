import { Entity, PrimaryColumn, Column } from "typeorm";
import { UserType } from "@models/UserType";


// here we define user table structure in the database contain username, password and type

@Entity("users")
export class UserDAO {
  @PrimaryColumn({ nullable: false })
  username: string;

  @Column({ nullable: false })
  password: string;

  @Column({ nullable: false })
  type: UserType;
}
