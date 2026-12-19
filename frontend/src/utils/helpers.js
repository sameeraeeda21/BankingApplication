export function getList(response) {
  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (response.data && Array.isArray(response.data.content)) {
    return response.data.content;
  }

  return [];
}

export function getErrorMessage(error) {
  const data = error.response ? error.response.data : null;

  if (typeof data === "string") {
    return data;
  }

  if (data && data.error) {
    return data.error;
  }

  return "Something went wrong. Please try again.";
}

export function formatMoney(value) {
  return `Rs. ${Number(value || 0).toFixed(2)}`;
}

export function formatDate(value) {
  return value ? new Date(value).toLocaleString() : "-";
}
