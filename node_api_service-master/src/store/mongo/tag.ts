import { BaseStore } from './base';
import { ClientSession, Db, ObjectId } from 'mongodb';
import { ITag } from 'interface/tag';
import { Tags } from 'model/tag';

const normalizeTagName = (name: string) => name.trim().replace(/\s+/g, ' ');
const createSlug = (name: string) =>
  normalizeTagName(name)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export class MongoTag extends BaseStore<ITag> {
  constructor(db: Db) {
    super(db, 'tags');
  }

  async getOne() {
    return this.collection.findOne<ITag>();
  }

  async createOne(data: Tags, session?: ClientSession) {
    data.preSave();
    data.name = normalizeTagName(data.name);
    if (!data.slug) data.slug = createSlug(data.name);
    const result = await this.collection.insertOne({ ...data }, { session });
    data._id = result.insertedId;
    return data;
  }

  async getAll() {
    return this.collection
      .find(
        {},
        {
          sort: {
            name: 1,
          },
        },
      )
      .toArray();
  }

  async findOrCreateByName(name: string, session?: ClientSession) {
    const normalizedName = normalizeTagName(name);
    const slug = createSlug(normalizedName);

    if (!normalizedName || !slug) return null;

    const existed = await this.collection.findOne({
      $or: [{ slug }, { name: { $regex: new RegExp(`^${normalizedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } }],
    });

    if (existed) return existed;

    return this.createOne(new Tags({ name: normalizedName, slug }), session);
  }

  async updateOne(id: string, data: Tags, session?: ClientSession) {
    data.preUpdate();
    await this.baseUpdate({ _id: new ObjectId(id) }, { $set: data }, { session });
    data._id = new ObjectId(id);
    return data;
  }
  async test() {
    const data = await this.findOne({ _id: new ObjectId('69f1a11642f8d972b73ad408') });
    console.log(data);
  }
}
