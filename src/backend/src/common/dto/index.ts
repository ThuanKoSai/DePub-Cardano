export interface QueryParams {
  page?: string
  limit?: string
  sort?: string
  order?: 'asc' | 'desc'
}

export const parseQueryParams = (query: QueryParams) => {
  return {
    page: parseInt(query.page || '1'),
    limit: Math.min(parseInt(query.limit || '20'), 100),
    sort: query.sort || 'createdAt',
    order: query.order || 'desc',
  }
}
