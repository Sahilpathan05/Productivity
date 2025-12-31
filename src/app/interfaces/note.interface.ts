/**
 * Note Interface
 * Defines the structure of a note item
 */
export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}
