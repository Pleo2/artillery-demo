import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class JwtCookieGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const req = context.switchToHttp().getRequest();
        const token: string | undefined = req.cookies?.token;
        if (!token) throw new UnauthorizedException("No autenticado");
        try {
            const payload = await this.jwtService.verifyAsync(token);
            req.user = payload;
            return true;
        } catch (e) {
            throw new UnauthorizedException("Token inválido");
        }
    }
}
