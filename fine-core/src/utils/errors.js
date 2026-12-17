/** Turns an axios error into a readable message (works with the backend's ResponseStructure). */
export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  if (!error) return fallback;
  if (!error.response) {
    return "Cannot reach the server. Make sure the API gateway is running.";
  }
  const body = error.response.data;
  if (body && typeof body === "object") {
    // Validation errors: { message: "Invalid Data Input", data: ["Amount is required", ...] }
    if (Array.isArray(body.data) && body.data.length) return body.data.join(". ");
    if (body.message) return body.message;
  }
  if (error.response.status === 403) return "You do not have permission to do that.";
  return fallback;
};

export const getStatus = (error) => error?.response?.status;
