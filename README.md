# my_app3

A NestJS project with RBAC, Mail, File Upload, Notifications, and Winston Logging.

## Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url> my_app3
    cd my_app3
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Create `.env` file:**
    Copy the `.env.example` file to `.env` and update the values.
    ```bash
    cp .env.example .env
    ```

4.  **Run migrations:**
    This will create the database schema and seed initial roles.
    ```bash
    npm run migration:run
    ```

5.  **Start the application:**
    *   **Development mode (with watch):**
        ```bash
        npm run start:dev
        ```
    *   **Production mode:**
        ```bash
        npm run build
        npm run start:prod
        ```

## Available Scripts

*   `npm run build`: Compiles the application to JavaScript.
*   `npm run start:dev`: Starts the application in development mode with file watching.
*   `npm run start:prod`: Starts the application in production mode.
*   `npm run migration:run`: Runs pending database migrations.
*   `npm run migration:generate <name>`: Generates a new migration file.
*   `npm run lint`: Lints the project files.
*   `npm run test`: Runs unit tests.

## API Endpoints

*   **Health Check:** `GET /health`
*   **Authentication:**
    *   `POST /auth/register`
    *   `POST /auth/login`
    *   `POST /auth/refresh`
    *   `POST /auth/logout`
    *   `GET /auth/profile` (requires JWT)
*   **Users:**
    *   `GET /users` (requires ADMIN role)
    *   `GET /users/:id` (requires ADMIN role)
    *   `PATCH /users/:id` (requires ADMIN role)
    *   `DELETE /users/:id` (requires ADMIN role)
*   **File Uploads:**
    *   `POST /uploads` (requires JWT)
*   **Notifications:**
    *   `POST /notifications/send` (requires JWT)
    *   `GET /notifications` (requires JWT, paginated)
    *   `PATCH /notifications/:id/read` (requires JWT)

## Services

*   **RBAC (Role-Based Access Control):**
    *   Roles: `ADMIN`, `MANAGER`, `VIEWER`.
    *   `@Roles()` decorator and `RolesGuard` for endpoint authorization.
    *   `@Public()` decorator to skip authentication.
*   **Mail:**
    *   Uses `@nestjs-modules/mailer` with Handlebars templates.
    *   `MailService` for sending welcome, password reset, and notification emails.
*   **File Upload:**
    *   Uses `multer` for handling file uploads.
    *   Includes size and type validation.
    *   Stores file metadata in the database.
*   **Notifications:**
    *   Event-driven dispatch using `EventEmitter2`.
    *   Supports in-app notifications (stored in DB) and email notifications.
    *   Endpoints for sending, retrieving (paginated), and marking notifications as read.
*   **Logging:**
    *   Winston structured logging with daily-rotate-file transport.
    *   Separate `error.log` and `combined.log` files in the `./logs` directory.
    *   JSON format in production, colorized console in development.
    *   `LoggingInterceptor` logs every HTTP request/response with duration.
*   **CORS:** Enabled globally.

## Database

*   Uses `sqlite3` with `better-sqlite3` driver.
*   Database file: `./data/my_app3.db` (configurable via `DATABASE_URL` in `.env`).

## Migrations

*   Migrations are used for database schema management.
*   The initial migration `1700000000000-InitialSchema.ts` sets up tables and seeds default roles.
