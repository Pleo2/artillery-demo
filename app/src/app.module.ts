import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { UsersModule } from "./users/users.module";
import { AuthModule } from "./auth/auth.module";
import { AppController } from "./app.controller";
import { SecureController } from "./secure.controller";

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => {
                return {
                    type: "postgres",
                    host: config.get<string>("DB_HOST", "localhost"),
                    port: parseInt(config.get<string>("DB_PORT", "5432"), 10),
                    username: config.get<string>("DB_USER", "postgres"),
                    password: config.get<string>("DB_PASSWORD", "postgres"),
                    database: config.get<string>("DB_NAME", "nest_auth"),
                    autoLoadEntities: true,
                    synchronize: true,
                    logging: false
                };
            }
        }),
        UsersModule,
        AuthModule
    ],
    controllers: [AppController, SecureController]
})
export class AppModule {}
