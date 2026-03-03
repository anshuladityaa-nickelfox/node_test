import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationEvent } from '@modules/notifications/events/notification.event';
import { MailService } from '@modules/mail/mail.service';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@modules/users/users.service';
import { User } from '@modules/users/entities/user.entity';

@Injectable()
export class NotificationListener {
  private readonly logger = new Logger(NotificationListener.name); // Rule 29

  constructor(
    private mailService: MailService,
    private configService: ConfigService,
    private usersService: UsersService,
  ) {}

  @OnEvent('notification.sent')
  async handleNotificationSentEvent(event: NotificationEvent) {
    const { notification, sendEmail } = event.payload;
    this.logger.log(`Notification event received for user ${notification.userId}: ${notification.message}`); // Rule 29

    // Handle email notification if enabled and requested
    const emailNotificationsEnabled = this.configService.get<boolean>('notifications.emailEnabled') ?? false; // Rule 14b
    if (emailNotificationsEnabled && sendEmail) {
      try {
        const user: User | null = await this.usersService.findOne(notification.userId); // Rule 6, Rule 33
        if (user && user.email) {
          await this.mailService.sendNotification(user.email, `New Notification: ${notification.type}`, notification.message);
          this.logger.log(`Email notification sent to ${user.email}`); // Rule 29
        } else {
          this.logger.warn(`User or user email not found for notification ${notification.id}, skipping email.`); // Rule 29
        }
      } catch (error) {
        this.logger.error(`Failed to send email for notification ${notification.id}`, (error as Error).stack); // Rule 3, Rule 29
      }
    }
  }
}
