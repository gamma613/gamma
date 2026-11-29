import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { user } from './auth';

export const trackComment = sqliteTable(
  'track_comment',
  {
    id: text().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    trackSlug: text('track_slug').notNull(),
    body: text().notNull(),
    timestampSeconds: integer('timestamp_seconds'),
    status: text().default('approved').notNull(),
    createdAt: integer('created_at')
      .default(sql`(unixepoch())`)
      .notNull(),
    updatedAt: integer('updated_at')
      .default(sql`(unixepoch())`)
      .notNull(),
  },
  (table) => [
    index('idx_comment_user').on(table.userId),
    index('idx_comment_track_status').on(table.trackSlug, table.status, table.timestampSeconds),
  ]
);

export const trackFavourite = sqliteTable(
  'track_favourite',
  {
    id: text().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    itemSlug: text('item_slug').notNull(),
    itemType: text('item_type').default('track').notNull(),
    createdAt: integer('created_at')
      .default(sql`(unixepoch())`)
      .notNull(),
  },
  (table) => [
    index('idx_favourite_item').on(table.itemSlug, table.itemType),
    index('idx_favourite_user').on(table.userId),
  ]
);

export const trackStat = sqliteTable('track_stat', {
  trackSlug: text('track_slug').primaryKey(),
  listenCount: integer('listen_count').default(0).notNull(),
  favouriteCount: integer('favourite_count').default(0).notNull(),
  updatedAt: integer('updated_at')
    .default(sql`(unixepoch())`)
    .notNull(),
});
