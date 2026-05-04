import { IAuthorVote } from 'interface/author_vote';
import { ObjectId } from 'mongodb';

export class AuthorVotes implements IAuthorVote {
  _id?: ObjectId;
  authorId: ObjectId;
  voterId: ObjectId;
  createdAt?: Date;

  constructor(data: IAuthorVote) {
    this._id = data._id;
    this.authorId = data.authorId;
    this.voterId = data.voterId;
    this.createdAt = data.createdAt;
  }

  preSave() {
    if (!this._id) delete this._id;
    if (!this.createdAt) this.createdAt = new Date();
  }
}
