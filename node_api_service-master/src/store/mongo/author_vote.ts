import { ClientSession, Db, ObjectId } from 'mongodb';

import { IAuthorVote } from 'interface/author_vote';
import { AuthorVotes } from 'model/author_vote';
import { BaseStore } from './base';

export class MongoAuthorVote extends BaseStore<IAuthorVote> {
  constructor(db: Db) {
    super(db, 'author_votes');
  }

  async createOne(data: AuthorVotes, session?: ClientSession) {
    data.preSave();
    const result = await this.collection.insertOne({ ...data }, { session });
    data._id = result.insertedId;
    return data;
  }

  async findByAuthorAndVoter(authorId: string, voterId: string) {
    return this.collection.findOne({
      authorId: new ObjectId(authorId),
      voterId: new ObjectId(voterId),
    });
  }

  async deleteByAuthorAndVoter(authorId: string, voterId: string) {
    await this.collection.deleteOne({
      authorId: new ObjectId(authorId),
      voterId: new ObjectId(voterId),
    });
  }

  async countByAuthor(authorId: string) {
    return this.collection.countDocuments({
      authorId: new ObjectId(authorId),
    });
  }
}
