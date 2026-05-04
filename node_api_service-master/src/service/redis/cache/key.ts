//
//
//

export const cacheKey = {
  post: {
    listAll: () => 'post:list:all',
    detail: (id: string) => `post:detail:${id}`,
  },
};
