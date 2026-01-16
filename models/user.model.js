import { pgTable, varchar, text, uuid } from "drizzle-orm/pg-core";

export const userTable = pgTable('users', {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 250 }).notNull(),
    email: varchar({ length: 250 }).unique().notNull(),
    password: text().notNull(),
    
})