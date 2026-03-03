import { Module, forwardRef } from '@nestjs/common';
import { NotificationsService } from '@modules/notifications/notifications.service';
import { NotificationsController } from '@modules/notifications/notifications.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { NotificationListener } from '@modules/notifications/listeners/notification.listener';
import { MailModule } from '@modules/mail/mail.module';
import { UsersModule } from '@modules/users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification]),
    MailModule,
    forwardRef(() => UsersModule), // For NotificationsService to potentially fetch user details
  ],
  providers: [NotificationsService, NotificationListener],
  controllers: [NotificationsController],
  exports: [NotificationsService],
})
export class NotificationsModule {}
