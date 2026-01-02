export class BookEntity {
  id: string;
  title: string;
  author: string;
  description: string;
  coverUrl?: string;
  publishedYear: number;
  createdAt: Date;
}
