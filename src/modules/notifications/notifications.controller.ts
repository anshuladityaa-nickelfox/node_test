import { Controller, Post, Get, Patch, Param, Body, UseGuards, Req, Query, DefaultValuePipe, ParseIntPipe, NotFoundException } from '@nestjs/common'; // Rule 16
import { NotificationsService } from '@modules/notifications/notifications.service';
import { SendNotificationDto } from '@modules/notifications/dto/send-notification.dto';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { User } from '@modules/users/entities/user.entity';
import { Request as ExpressRequest } from 'express'; // Rule 9
import { Notification } from '@modules/notifications/entities/notification.entity';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('send')
  async sendNotification(@Body() sendNotificationDto: SendNotificationDto, @Req() req: ExpressRequest): Promise<Notification> {
    const sender = req.user as User;
    return this.notificationsService.sendNotification(sendNotificationDto, sender.id);
  }

  @Get()
  async getNotifications(
    @Req() req: ExpressRequest,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
  ) {
    const user = req.user as User;
    limit = limit > 100 ? 100 : limit;
    return this.notificationsService.getNotifications(user.id, { page, limit });
  }

  @Patch(':id/read')
  async markAsRead(@Param('id') id: string, @Req() req: ExpressRequest): Promise<Notification> {
    const user = req.user as User;
    return this.notificationsService.markAsRead(id, user.id);
  }
}
