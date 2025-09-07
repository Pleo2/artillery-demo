import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { NestExpressApplication } from "@nestjs/platform-express";
import * as express from "express";
import * as cookieParser from "cookie-parser";
import { join } from "path";
import { ValidationPipe } from "@nestjs/common";

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    app.use(cookieParser());
    app.use(express.urlencoded({ extended: true }));

    app.setBaseViewsDir(join(process.cwd(), "views"));
    app.setViewEngine("ejs");

    app.useGlobalPipes(
        new ValidationPipe({ whitelist: true, transform: true })
    );

    const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
    await app.listen(port, "0.0.0.0");
}
bootstrap();
