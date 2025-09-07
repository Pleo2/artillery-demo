import {
    BadRequestException,
    Injectable,
    UnauthorizedException
} from "@nestjs/common";
import { UsersService } from "../users/users.service";
import * as bcrypt from "bcryptjs";
import { JwtService } from "@nestjs/jwt";
import { UserEntity } from "../users/user.entity";

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService
    ) {}

    async register(email: string, password: string): Promise<UserEntity> {
        const existing = await this.usersService.findByEmail(email);
        if (existing) {
            throw new BadRequestException("Email ya registrado");
        }
        const passwordHash = await bcrypt.hash(password, 10);
        const user = await this.usersService.create(email, passwordHash);
        return user;
    }

    async validateUser(email: string, password: string): Promise<UserEntity> {
        const user = await this.usersService.findByEmail(email);
        if (!user) throw new UnauthorizedException("Credenciales inválidas");
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) throw new UnauthorizedException("Credenciales inválidas");
        return user;
    }

    async issueToken(user: UserEntity): Promise<string> {
        const payload = { sub: user.id, email: user.email };
        return await this.jwtService.signAsync(payload);
    }
}
