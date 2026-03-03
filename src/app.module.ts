import { Module } from '@nestjs/common';
import { AppController } from '@app/app.controller';
import { AppService } from '@app/app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthModule } from '@modules/health/health.module';
import { UsersModule } from '@modules/users/users.module';
import { AuthModule } from '@modules/auth/auth.module';
import { MailModule } from '@modules/mail/mail.module';
import { UploadsModule } from '@modules/uploads/uploads.module';
import { NotificationsModule } from '@modules/notifications/notifications.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { LoggerModule } from '@common/logger/logger.module';
import { winstonConfig } from '@common/logger/winston.config';
import { WinstonModule } from 'nest-winston';
import { dataSourceOptions } from 'data-source'; // Import from data-source.ts

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: () => ({
        ...dataSourceOptions, // Use the options from data-source.ts
        autoLoadEntities: true, // Automatically load entities defined in TypeOrmModule.forFeature
      }),
    }),
    EventEmitterModule.forRoot(), // For event-driven notifications
    WinstonModule.forRoot(winstonConfig), // For global Winston logging
    HealthModule,
    UsersModule,
    AuthModule,
    MailModule,
    UploadsModule,
    NotificationsModule,
    LoggerModule, // Custom logger module for specific logging needs if any
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
