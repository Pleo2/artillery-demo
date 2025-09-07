import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { UsersModule } from "../users/users.module";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { JwtCookieGuard } from "./jwt.guard";

@Module({
    imports: [
        UsersModule,
        ConfigModule,
        JwtModule.registerAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.get<string>("JWT_SECRET", "dev_secret"),
                signOptions: {
                    expiresIn: config.get<string>("JWT_EXPIRES_IN", "1d")
                }
            })
        })
    ],
    providers: [AuthService, JwtCookieGuard],
    controllers: [AuthController],
    exports: [JwtCookieGuard, JwtModule]
})
export class AuthModule {}
