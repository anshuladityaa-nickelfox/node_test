import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';
import { RoleEnum } from '@common/enums/role.enum';

export class InitialSchema1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create roles table
    await queryRunner.createTable(
      new Table({
        name: 'roles',
        columns: [
          {
            name: 'id',
            type: 'text', // Changed to text
            isPrimary: true,
            // Removed generationStrategy: 'uuid' and default: 'uuid_generate_v4()'
          },
          {
            name: 'name',
            type: 'text', // Changed to text
            isUnique: true, // Rule 49
            enum: Object.values(RoleEnum),
          },
        ],
      }),
      true,
    );

    // Create users table
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'text', // Changed to text
            isPrimary: true,
            // Removed generationStrategy: 'uuid' and default: 'uuid_generate_v4()'
          },
          {
            name: 'email',
            type: 'text', // Changed to text
            isUnique: true, // Rule 49
          },
          {
            name: 'passwordHash',
            type: 'text', // Changed to text
          },
          {
            name: 'firstName',
            type: 'text', // Changed to text
            isNullable: true,
          },
          {
            name: 'lastName',
            type: 'text', // Changed to text
            isNullable: true,
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
          },
        ],
      }),
      true,
    );

    // Create user_roles join table
    await queryRunner.createTable(
      new Table({
        name: 'user_roles',
        columns: [
          {
            name: 'userId',
            type: 'text', // Changed to text
            isPrimary: true,
          },
          {
            name: 'roleId',
            type: 'text', // Changed to text
            isPrimary: true,
          },
        ],
      }),
      true,
    );

    // Add foreign key for user_roles to users
    await queryRunner.createForeignKey(
      'user_roles',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Add foreign key for user_roles to roles
    await queryRunner.createForeignKey(
      'user_roles',
      new TableForeignKey({
        columnNames: ['roleId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'roles',
        onDelete: 'CASCADE',
      }),
    );

    // Create refresh_tokens table
    await queryRunner.createTable(
      new Table({
        name: 'refresh_tokens',
        columns: [
          {
            name: 'id',
            type: 'text', // Changed to text
            isPrimary: true,
            // Removed generationStrategy: 'uuid' and default: 'uuid_generate_v4()'
          },
          {
            name: 'userId',
            type: 'text', // Changed to text
          },
          {
            name: 'token',
            type: 'text', // Changed to text
            isUnique: true, // Rule 49
          },
          {
            name: 'expiresAt',
            type: 'datetime',
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add foreign key for refresh_tokens to users
    await queryRunner.createForeignKey(
      'refresh_tokens',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Create file_uploads table
    await queryRunner.createTable(
      new Table({
        name: 'file_uploads',
        columns: [
          {
            name: 'id',
            type: 'text', // Changed to text
            isPrimary: true,
            // Removed generationStrategy: 'uuid' and default: 'uuid_generate_v4()'
          },
          {
            name: 'filename',
            type: 'text', // Changed to text
            isUnique: true, // Rule 49
          },
          {
            name: 'mimetype',
            type: 'text', // Changed to text
          },
          {
            name: 'size',
            type: 'integer',
          },
          {
            name: 'path',
            type: 'text', // Changed to text
          },
          {
            name: 'uploadedByUserId',
            type: 'text', // Changed to text
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add foreign key for file_uploads to users
    await queryRunner.createForeignKey(
      'file_uploads',
      new TableForeignKey({
        columnNames: ['uploadedByUserId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );

    // Create notifications table
    await queryRunner.createTable(
      new Table({
        name: 'notifications',
        columns: [
          {
            name: 'id',
            type: 'text', // Changed to text
            isPrimary: true,
            // Removed generationStrategy: 'uuid' and default: 'uuid_generate_v4()'
          },
          {
            name: 'userId',
            type: 'text', // Changed to text
          },
          {
            name: 'type',
            type: 'text', // Changed to text
          },
          {
            name: 'message',
            type: 'text',
          },
          {
            name: 'isRead',
            type: 'boolean',
            default: false,
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add foreign key for notifications to users
    await queryRunner.createForeignKey(
      'notifications',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Seed roles
    await queryRunner.manager.insert('roles', [
      { id: crypto.randomUUID(), name: RoleEnum.ADMIN }, // Rule 14b
      { id: crypto.randomUUID(), name: RoleEnum.MANAGER },
      { id: crypto.randomUUID(), name: RoleEnum.VIEWER },
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys first
    const userRolesTable = await queryRunner.getTable('user_roles');
    const userRolesUserForeignKey = userRolesTable?.foreignKeys.find(fk => fk.columnNames.indexOf('userId') !== -1);
    if (userRolesUserForeignKey) {
      await queryRunner.dropForeignKey('user_roles', userRolesUserForeignKey);
    }
    const userRolesRoleForeignKey = userRolesTable?.foreignKeys.find(fk => fk.columnNames.indexOf('roleId') !== -1);
    if (userRolesRoleForeignKey) {
      await queryRunner.dropForeignKey('user_roles', userRolesRoleForeignKey);
    }

    const refreshTokensTable = await queryRunner.getTable('refresh_tokens');
    const refreshTokenUserForeignKey = refreshTokensTable?.foreignKeys.find(fk => fk.columnNames.indexOf('userId') !== -1);
    if (refreshTokenUserForeignKey) {
      await queryRunner.dropForeignKey('refresh_tokens', refreshTokenUserForeignKey);
    }

    const fileUploadsTable = await queryRunner.getTable('file_uploads');
    const fileUploadUserForeignKey = fileUploadsTable?.foreignKeys.find(fk => fk.columnNames.indexOf('uploadedByUserId') !== -1);
    if (fileUploadUserForeignKey) {
      await queryRunner.dropForeignKey('file_uploads', fileUploadUserForeignKey);
    }

    const notificationsTable = await queryRunner.getTable('notifications');
    const notificationUserForeignKey = notificationsTable?.foreignKeys.find(fk => fk.columnNames.indexOf('userId') !== -1);
    if (notificationUserForeignKey) {
      await queryRunner.dropForeignKey('notifications', notificationUserForeignKey);
    }

    // Drop tables
    await queryRunner.dropTable('notifications');
    await queryRunner.dropTable('file_uploads');
    await queryRunner.dropTable('refresh_tokens');
    await queryRunner.dropTable('user_roles');
    await queryRunner.dropTable('users');
    await queryRunner.dropTable('roles');
  }
}
