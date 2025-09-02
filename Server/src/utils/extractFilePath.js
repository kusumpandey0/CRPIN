const  extractFilePathFromUrl=(imageUrl)=> {
    let relativePath = imageUrl.replace(BASE_URL, ""); // Remove base URL
    relativePath = relativePath.replace(/\\/g, "/"); // Normalize to forward slashes
    return relativePath; // Convert to absolute path
  }