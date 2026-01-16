/**
 * 
 */
import { pgTable, text, uuid  } from 'drizzle-orm/pg-core';
import {userTable} from './user.model.js';

export const urlTable = pgTable('urls',{
    id: uuid().primaryKey().defaultRandom(),
    url: text().notNull(),
    short: text().notNull().unique(),
    userId: uuid().references(
        ()=>{
            return userTable.id;
        },
    ).notNull(),
});
