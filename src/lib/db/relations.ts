import { relations } from 'drizzle-orm/relations';
import { mediaComment, mediaFavourite, user } from './schema';

export const favouriteRelations = relations(mediaFavourite, ({ one }) => ({
  user: one(user, {
    fields: [mediaFavourite.userId],
    references: [user.id],
  }),
}));

export const userRelations = relations(user, ({ many }) => ({
  favourites: many(mediaFavourite),
  comments: many(mediaComment),
}));

export const commentRelations = relations(mediaComment, ({ one }) => ({
  user: one(user, {
    fields: [mediaComment.userId],
    references: [user.id],
  }),
}));
