const resFunction = (
  res,
  status,
  message,
  data = [],
  pagination = null,
  error = null
) => {
  const response = {
    success: status >= 200 && status < 300,
    message,
  };
  if (response.success) {
    response.data = data;
    if (pagination) {
      response.pagination = pagination;
    }
  } else {
    response.error = error || message;
  }
  return res.status(status).json(response);
};

module.exports = resFunction;
