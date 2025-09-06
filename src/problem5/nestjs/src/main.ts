import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { ThrottlerGuard } from "@nestjs/throttler";
import { AppModule } from "./app.module";
import helmet from "helmet";
import compression from "compression";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security middleware
  app.use(helmet());
  app.use(compression());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );

  // Global throttler guard - removed for now due to configuration complexity
  // app.useGlobalGuards(new ThrottlerGuard());

  // CORS configuration
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(",") || "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle("NestJS CRUD API")
    .setDescription(
      "A comprehensive CRUD API built with NestJS featuring validation, DTOs, auth guards, and transforms"
    )
    .setVersion("1.0.0")
    .addBearerAuth(
      {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        name: "JWT",
        description: "Enter JWT token",
        in: "header",
      },
      "JWT-auth"
    )
    .addTag("users", "User management endpoints")
    .addTag("app", "Application endpoints")
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api", app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = process.env.PORT || 3001;
  await app.listen(port);

  console.log(`
🚀 NestJS CRUD Server is running!
📡 Server: http://localhost:${port}
📚 API Docs: http://localhost:${port}/api
🏥 Health Check: http://localhost:${port}/health
🌍 Environment: ${process.env.NODE_ENV || "development"}
⏰ Started at: ${new Date().toISOString()}
  `);
}

bootstrap();
