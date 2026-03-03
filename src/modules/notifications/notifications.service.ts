import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { SendNotificationDto } from '@modules/notifications/dto/send-notification.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationEvent } from '@modules/notifications/events/notification.event';
import { IPaginationOptions, Pagination, paginate } from 'nestjs-typeorm-paginate';
import { UsersService } from '@modules/users/users.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name); // Rule 29

  constructor(
    @InjectRepository(Notification)
    private readonly notificationsRepository: Repository<Notification>,
    private eventEmitter: EventEmitter2,
    private usersService: UsersService,
  ) {}

  async sendNotification(sendNotificationDto: SendNotificationDto, senderId: string): Promise<Notification> {
    const { userId, type, message, sendEmail } = sendNotificationDto;

    const notification = this.notificationsRepository.create({
      userId,
      type,
      message,
      isRead: false,
    });

    const savedNotification = await this.notificationsRepository.save(notification);

    // Dispatch event for in-app and email notifications
    this.eventEmitter.emit(
      'notification.sent',
      new NotificationEvent({
        notification: savedNotification,
        senderId,
        sendEmail: sendEmail ?? false, // Rule 44
      }),
    );

    return savedNotification;
  }

  async getNotifications(userId: string, options: IPaginationOptions): Promise<Pagination<Notification>> {
    const queryBuilder = this.notificationsRepository.createQueryBuilder('notification');
    queryBuilder
      .where('notification.userId = :userId', { userId })
      .orderBy('notification.createdAt', 'DESC');

    return paginate<Notification>(queryBuilder, options);
  }

  async markAsRead(id: string, userId: string): Promise<Notification> {
    let notification: Notification | null = null; // Rule 33
    notification = await this.notificationsRepository.findOne({ where: { id, userId } });
    if (!notification) {
      throw new NotFoundException(`Notification with ID "${id}" not found for user "${userId}"`);
    }

    notification.isRead = true;
    return this.notificationsRepository.save(notification);
  }

  async findOne(id: string): Promise<Notification | null> { // Rule 6
    return this.notificationsRepository.findOne({ where: { id } });
  }
}
