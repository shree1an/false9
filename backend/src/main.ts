import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = 3000;
  await app.listen(port, '0.0.0.0');

  console.log(`Server running at: http://192.168.0.160:${port}`);
}
bootstrap();
