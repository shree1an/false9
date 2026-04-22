import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { json, urlencoded } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(json({ limit: '5mb' }));
  app.use(urlencoded({ limit: '5mb', extended: true }));

  // Swagger config
  const config = new DocumentBuilder()
    .setTitle('False9 API')
    .setDescription('Futsal Booking System API')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = 3000;
  await app.listen(port, '0.0.0.0');

  console.log(`Server running at: http://192.168.18.18:${port}`);
  console.log(`Swagger running at: http://192.168.18.18:${port}/api`);
}
bootstrap();
