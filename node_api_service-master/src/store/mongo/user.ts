import { ESortOrder, IUser, IUserFilter } from 'interface';
import { BaseStore } from './base';
import { ClientSession, Db, ObjectId } from 'mongodb';
import { escapeRegExp, isNumber } from 'lodash';
import { Users } from 'model';

export class MongoUser extends BaseStore<IUser> {
  constructor(db: Db) {
    super(db, 'users');
  }

  //---------------------------------------------

  private getQuery(filters: IUserFilter) {
    const condition: Record<string, any> = { delete: null };
    const sort: Record<string, -1 | 1> = {};

    const paginate = {
      limit: 0,
      skip: 0,
      page: 0,
      hasPaginate: false,
    };

    if (filters.keyword) {
      const regex = new RegExp(escapeRegExp(filters.keyword), 'i');
      condition.$or = [{ name: { $regex: regex } }];
    }
    if (Array.isArray(filters.ids) && filters.ids.length) {
      condition._id = {
        $in: filters.ids.map((id) => (ObjectId.isValid(id) ? new ObjectId(id) : id)),
      };
    }
    if (filters.sort && filters.order) {
      sort[filters.sort] = filters.order === ESortOrder.Asc ? 1 : -1;
    } else {
      sort.createAt = -1;
    }

    if (isNumber(filters.page) && isNumber(filters.limit)) {
      paginate.skip = (filters.page - 1) * filters.limit;
      paginate.limit = filters.limit;
      paginate.page = filters.page;
      paginate.hasPaginate = true;
    }
    return { condition, sort, paginate };
  }

  async getPaginate(filters: IUserFilter) {
    const { condition, sort, paginate } = this.getQuery(filters);
  }

  //---------------------------------------------------

  async getOne(filters: IUserFilter) {
    return this.collection.findOne<IUser>();
  }
  async getAllIds() {
    const users = await this.collection
      .find<{ _id: ObjectId }>({}, { projection: { _id: 1 } })
      .toArray();

    return users.map((user) => user._id);
  }

  async getAllForAdmin() {
    return this.collection
      .aggregate([
        {
          $lookup: {
            from: 'author_votes',
            localField: '_id',
            foreignField: 'authorId',
            as: 'votes',
          },
        },
        {
          $addFields: {
            id: { $toString: '$_id' },
            voteCount: { $size: '$votes' },
          },
        },
        {
          $project: {
            password: 0,
            votes: 0,
          },
        },
        {
          $sort: {
            createdAt: -1,
          },
        },
      ])
      .toArray();
  }

  async countAll() {
    return this.collection.countDocuments({});
  }
  async createOne(data: Users, session?: ClientSession) {
    data.preSave();
    const result = await this.collection.insertOne({ ...data }, { session });
    data._id = result.insertedId;
    return data;
  }

  async updateOne(id: string, data: Users, session?: ClientSession) {
    data.preUpdate();
    await this.baseUpdate({ _id: new ObjectId(id) }, { $set: data }, { session });
    data._id = new ObjectId(id);
    return data;
  }
}
