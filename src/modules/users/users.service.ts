import { ConflictException, Injectable } from '@nestjs/common';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly repo: UsersRepository) {}

  async create(input: { email: string; name: string }) {
    const existing = await this.repo.findByEmail(input.email);
    if (existing) throw new ConflictException('Email already exists');
    return this.repo.create(input);
  }

  async list() {
    return this.repo.list();
  }
}
