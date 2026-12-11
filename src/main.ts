import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { apiReference } from "@scalar/nestjs-api-reference";
import { AppModule } from "./app.module.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();

  const openApiConfig = new DocumentBuilder()
    .setTitle("Blog App API")
    .setVersion("1.0")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, openApiConfig);
  app.use(
    "/docs",
    apiReference({
      content: document,
      hideModels: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
