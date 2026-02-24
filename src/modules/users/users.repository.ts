import { Inject, Injectable } from '@nestjs/common';
import { eq, desc } from 'drizzle-orm';
import type { MySql2Database } from 'drizzle-orm/mysql2';

import { TOKENS } from '../../common/types/tokens';
import * as schema from '../../database/schema/users';
import { users } from '../../database/schema/users';

// ✅ Tipo exacto del DB basado en tu schema
type Db = MySql2Database<typeof schema>;

@Injectable()
export class UsersRepository {
  constructor(@Inject(TOKENS.DB) private readonly db: Db) {}

  async create(input: { email: string; name: string }) {
    // drizzle-orm/mysql2 en MySQL suele usar $returningId() para obtener el id insertado
    const [result] = await this.db
      .insert(users)
      .values({ email: input.email, name: input.name })
      .$returningId();

    const id = Number(result.id);

    const created = await this.findById(id);
    // si por alguna razón no se encuentra, lo hacemos explícito
    if (!created) throw new Error('User was inserted but could not be fetched');

    return created;
  }

  async findByEmail(email: string) {
    const rows = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return rows[0] ?? null;
  }

  async findById(id: number) {
    const rows = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return rows[0] ?? null;
  }

  async list(limit = 100) {
    const safeLimit = Math.min(Math.max(limit, 1), 500);

    return this.db
      .select()
      .from(users)
      .orderBy(desc(users.id))
      .limit(safeLimit);
  }
}
