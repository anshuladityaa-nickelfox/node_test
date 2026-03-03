import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name); // Rule 29

  constructor(
    private mailerService: MailerService,
    private configService: ConfigService,
  ) {}

  async sendWelcome(to: string, name: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Welcome to my_app3!',
        template: 'welcome', // Name of the Handlebars template file (without .hbs extension)
        context: {
          name,
          appName: this.configService.get<string>('APP_NAME') || 'my_app3',
        },
      });
      this.logger.log(`Welcome email sent to ${to}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${to}`, (error as Error).stack); // Rule 3, Rule 29
      throw error;
    }
  }

  async sendPasswordReset(to: string, name: string, resetLink: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Reset your my_app3 password',
        template: 'password-reset',
        context: {
          name,
          resetLink,
          appName: this.configService.get<string>('APP_NAME') || 'my_app3',
        },
      });
      this.logger.log(`Password reset email sent to ${to}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${to}`, (error as Error).stack); // Rule 3, Rule 29
      throw error;
    }
  }

  async sendNotification(to: string, subject: string, message: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject,
        html: `<p>${message}</p>`, // Simple HTML for notification
      });
      this.logger.log(`Notification email sent to ${to} with subject: ${subject}`); // Rule 29
    } catch (error) {
      this.logger.error(`Failed to send notification email to ${to}`, (error as Error).stack); // Rule 3, Rule 29
      throw error;
    }
  }
}
