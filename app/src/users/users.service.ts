import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UserEntity } from "./user.entity";

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly usersRepository: Repository<UserEntity>
    ) {}

    async findByEmail(email: string): Promise<UserEntity | null> {
        return await this.usersRepository.findOne({ where: { email } });
    }

    async create(email: string, passwordHash: string): Promise<UserEntity> {
        const user = this.usersRepository.create({ email, passwordHash });
        return await this.usersRepository.save(user);
    }
}
