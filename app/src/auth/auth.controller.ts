import { Body, Controller, Get, Post, Res } from "@nestjs/common";
import { Response } from "express";
import { AuthService } from "./auth.service";
import { LoginDto, RegisterDto } from "./dtos";

@Controller("auth")
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post("register")
    async register(@Body() dto: RegisterDto, @Res() res: Response) {
        await this.authService.register(dto.email, dto.password);
        return res.redirect("/?type=success&text=Registro%20exitoso");
    }

    @Post("login")
    async login(@Body() dto: LoginDto, @Res() res: Response) {
        try {
            const user = await this.authService.validateUser(
                dto.email,
                dto.password
            );
            const token = await this.authService.issueToken(user);
            res.cookie("token", token, { httpOnly: true, sameSite: "lax" });
            return res.redirect("/secure");
        } catch (error) {
            const message = encodeURIComponent("No se pudo iniciar sesión");
            return res.redirect(`/?type=error&text=${message}`);
        }
    }

    @Get("logout")
    async logout(@Res() res: Response) {
        res.clearCookie("token");
        return res.redirect("/?type=success&text=Sesion%20cerrada");
    }
}
