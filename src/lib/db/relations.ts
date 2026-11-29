import { relations } from 'drizzle-orm/relations';
import { trackComment, trackFavourite, user } from './schema';

export const favouriteRelations = relations(trackFavourite, ({ one }) => ({
  user: one(user, {
    fields: [trackFavourite.userId],
    references: [user.id],
  }),
}));

export const userRelations = relations(user, ({ many }) => ({
  favourites: many(trackFavourite),
  comments: many(trackComment),
}));

export const commentRelations = relations(trackComment, ({ one }) => ({
  user: one(user, {
    fields: [trackComment.userId],
    references: [user.id],
  }),
}));
