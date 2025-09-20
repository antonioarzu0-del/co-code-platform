// Unsplash tool wrapper for the page builder
export async function unsplash_tool({ query }: { query: string }): Promise<string> {
  // This would normally call the actual unsplash_tool from the system
  // For now, we'll use a placeholder implementation
  try {
    // Generate a placeholder image URL based on the query
    const encodedQuery = encodeURIComponent(query);
    return `https://source.unsplash.com/800x600/?${encodedQuery}`;
  } catch (error) {
    console.error('Unsplash search failed:', error);
    return 'https://via.placeholder.com/800x600?text=Image+Not+Found';
  }
}