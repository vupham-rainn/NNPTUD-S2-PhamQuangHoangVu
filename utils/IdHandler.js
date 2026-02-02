function validatePagination(page, limit) {
  page = Number(page);
  limit = Number(limit);

  if (!Number.isInteger(page) || page <= 0 ||
      !Number.isInteger(limit) || limit <= 0) {
    return false;
  }
  return { page, limit };
}

module.exports = { validatePagination };
