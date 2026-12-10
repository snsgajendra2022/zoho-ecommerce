// Admin modules whose backend APIs are not available yet (they return 404).
// Set a flag to true once its API is live to show the module again.
export const FEATURES = {
  users: false, // /rest/users
  merchants: false, // /rest/merchants
  bulkUpload: false, // /rest/bulk-upload
};
