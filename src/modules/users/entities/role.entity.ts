import { Entity, PrimaryColumn, Column, ManyToMany } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';
import { RoleEnum } from '@common/enums/role.enum';

@Entity('roles')
export class Role {
  @PrimaryColumn({ type: 'text' }) // Changed from 'uuid' to 'text'
  id: string;

  @Column({ type: 'text', isUnique: true, enum: Object.values(RoleEnum) })
  name: RoleEnum;

  @ManyToMany(() => User, (user: User) => user.roles)
  users: User[];
}
