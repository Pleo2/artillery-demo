import { Controller, Get, Query, Render } from "@nestjs/common";

@Controller()
export class AppController {
    @Get("/")
    @Render("index")
    root(@Query("type") type?: string, @Query("text") text?: string) {
        const message = type && text ? { type, text } : undefined;
        return { title: "Inicio", message };
    }
}
