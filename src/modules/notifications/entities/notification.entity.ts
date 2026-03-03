import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';

@Entity('notifications')
export class Notification {
  @PrimaryColumn({ type: 'text' }) // Changed from 'uuid' to 'text'
  id: string;

  @Column({ type: 'text' }) // Changed from 'uuid' to 'text' for consistency with User ID type
  userId: string;

  @Column({ type: 'text' })
  type: string; // e.g., 'welcome', 'password_reset', 'system_alert'

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'boolean', default: false })
  isRead: boolean;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}
