import { Entity, PrimaryColumn, Column, ManyToMany, JoinTable } from 'typeorm';
import { Role } from '@modules/users/entities/role.entity';

@Entity('users')
export class User {
  @PrimaryColumn({ type: 'text' }) // Changed from 'uuid' to 'text'
  id: string;

  @Column({ type: 'text', isUnique: true })
  email: string;

  @Column({ type: 'text' })
  passwordHash: string;

  @Column({ type: 'text', nullable: true })
  firstName: string;

  @Column({ type: 'text', nullable: true })
  lastName: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ManyToMany(() => Role, (role: Role) => role.users, { eager: true })
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'userId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'roleId', referencedColumnName: 'id' },
  })
  roles: Role[];
}
