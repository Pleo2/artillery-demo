import { Controller, Get, Render, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { JwtCookieGuard } from "./auth/jwt.guard";

@Controller("secure")
export class SecureController {
    @Get()
    @UseGuards(JwtCookieGuard)
    @Render("secure")
    getSecure(@Req() req: Request) {
        const user = (req as any).user as { email?: string } | undefined;
        return { email: user?.email };
    }
}
