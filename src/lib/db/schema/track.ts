import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import { user } from './auth';

export const mediaComment = sqliteTable(
  'media_comment',
  {
    id: text().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    mediaSlug: text('media_slug').notNull(),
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
    index('idx_comment_media_status').on(table.mediaSlug, table.status, table.timestampSeconds),
  ]
);

export const mediaFavourite = sqliteTable(
  'media_favourite',
  {
    id: text().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    mediaSlug: text('media_slug').notNull(),
    createdAt: integer('created_at')
      .default(sql`(unixepoch())`)
      .notNull(),
  },
  (table) => [
    index('idx_favourite_media').on(table.mediaSlug),
    index('idx_favourite_user').on(table.userId),
    uniqueIndex('uq_favourite_user_media').on(table.userId, table.mediaSlug),
  ]
);

export const mediaStat = sqliteTable('media_stat', {
  mediaSlug: text('media_slug').primaryKey(),
  listenCount: integer('listen_count').default(0).notNull(),
  listenSeconds: integer('listen_seconds').default(0).notNull(),
  downloadCount: integer('download_count').default(0).notNull(),
  favouriteCount: integer('favourite_count').default(0).notNull(),
  updatedAt: integer('updated_at')
    .default(sql`(unixepoch())`)
    .notNull(),
});

export const userMediaStat = sqliteTable(
  'user_media_stat',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    mediaSlug: text('media_slug').notNull(),
    listenSeconds: integer('listen_seconds').default(0).notNull(),
    downloadCount: integer('download_count').default(0).notNull(),
    updatedAt: integer('updated_at')
      .default(sql`(unixepoch())`)
      .notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.mediaSlug] }),
    index('idx_user_media_stat_media').on(table.mediaSlug),
  ]
);
