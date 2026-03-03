import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common'; // Rule 16
import { UsersService } from '@modules/users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs'; // Rule 15
import { LoginDto } from '@modules/auth/dto/login.dto';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // Rule 8, Rule 27
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 37
import { RoleEnum } from '@common/enums/role.enum';
import { MailService } from '@modules/mail/mail.service';
import { v4 as uuidv4 } from 'uuid'; // Import uuidv4 for manual UUID generation

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name); // Rule 29

  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>, // Rule 21b
    @InjectRepository(Role) private readonly rolesRepository: Repository<Role>, // Rule 21b
    @InjectRepository(RefreshToken) private readonly refreshTokensRepository: Repository<RefreshToken>, // Rule 21b
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {}

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.passwordHash))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash, ...result } = user;
      return result as User;
    }
    return null;
  }

  async login(user: User) {
    const payload = { email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) }; // Rule 24
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = await this.generateRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles.map((role: Role) => role.name), // Rule 24
      },
    };
  }

  async register(registerDto: RegisterDto): Promise<User> {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    const user = this.usersRepository.create({ // Rule 21, Rule 7
      id: uuidv4(), // Manually assign UUID
      email: registerDto.email,
      passwordHash,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      isActive: true,
    });

    let assignedRoles: Role[] = [];
    if (registerDto.roles && registerDto.roles.length > 0) { // Rule 51
      assignedRoles = await this.rolesRepository.find({
        where: { name: In(registerDto.roles) }, // Rule 27
      });
    } else {
      // Assign default 'VIEWER' role if no roles are specified
      const defaultRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } }); // Rule 17, Rule 53
      if (defaultRole) {
        assignedRoles = [defaultRole];
      }
    }
    user.roles = assignedRoles;

    const savedUser = await this.usersRepository.save(user);

    // Send welcome email
    try {
      await this.mailService.sendWelcome(savedUser.email, savedUser.firstName || 'User');
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${savedUser.email}`, (error as Error).stack); // Rule 3, Rule 29
    }

    return savedUser;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshTokenExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION') ?? '7d'; // Rule 14b
    const expiryDays = parseInt(refreshTokenExpiration.replace('d', ''), 10);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryDays);

    const token = this.jwtService.sign({ userId }, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: refreshTokenExpiration,
    });

    const newRefreshToken = this.refreshTokensRepository.create({
      id: uuidv4(), // Manually assign UUID
      userId,
      token,
      expiresAt,
    });
    await this.refreshTokensRepository.save(newRefreshToken);
    return token;
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken } });
    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    try {
      const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
      if (!refreshSecret) throw new Error('JWT_REFRESH_SECRET is not set'); // Rule 26
      const decoded = this.jwtService.verify(refreshToken, { secret: refreshSecret });
      const user = await this.usersService.findOne(decoded.userId);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Invalidate old refresh token
      await this.refreshTokensRepository.remove(storedToken);

      // Generate new access and refresh tokens
      const newAccessToken = this.jwtService.sign({ email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) }); // Rule 24
      const newRefreshToken = await this.generateRefreshToken(user.id);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(refreshToken: string): Promise<void> {
    const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken } });
    if (storedToken) {
      await this.refreshTokensRepository.remove(storedToken);
    }
  }
}
