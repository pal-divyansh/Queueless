/**
 * Builds pagination + sorting params from req.query
 * Usage: const { page, limit, skip, sort } = getPagination(req.query);
 */
const getPagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;
  const sort = query.sort ? query.sort.split(',').join(' ') : '-createdAt';
  return { page, limit, skip, sort };
};

const buildMeta = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit) || 1,
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

module.exports = { getPagination, buildMeta };
