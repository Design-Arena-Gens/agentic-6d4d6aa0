export interface Book {
  id: number;
  title: string;
  author: string;
  category: string;
  year: number;
  pages: number;
  language: string;
  description: string;
  cover: string;
  pdfUrl: string;
}

const categories = [
  "Fiction", "Science", "Technology", "History", "Philosophy",
  "Mathematics", "Psychology", "Business", "Art", "Literature",
  "Biography", "Self-Help", "Mystery", "Fantasy", "Romance"
];

const authors = [
  "Jane Austen", "Charles Dickens", "Leo Tolstoy", "Mark Twain",
  "Virginia Woolf", "Ernest Hemingway", "F. Scott Fitzgerald",
  "Gabriel García Márquez", "Haruki Murakami", "Toni Morrison",
  "Isaac Asimov", "Carl Sagan", "Stephen Hawking", "Richard Feynman",
  "Albert Einstein", "Marie Curie", "Nikola Tesla", "Ada Lovelace",
  "Alan Turing", "Grace Hopper", "Donald Knuth", "Brian Kernighan"
];

const languages = ["English", "Spanish", "French", "German", "Italian", "Portuguese", "Chinese", "Japanese", "Arabic", "Russian"];

function generateBookTitle(id: number, category: string): string {
  const prefixes = ["The Art of", "Understanding", "Introduction to", "Advanced", "The Science of",
                    "Mastering", "A Guide to", "The History of", "Modern", "Classic"];
  const prefix = prefixes[id % prefixes.length];
  return `${prefix} ${category} Vol. ${Math.floor(id / 10) + 1}`;
}

function generateDescription(title: string, author: string, category: string): string {
  return `An insightful exploration of ${category.toLowerCase()} by renowned author ${author}. This comprehensive work, "${title}", offers readers a deep dive into the subject matter with expert analysis and thought-provoking perspectives. Essential reading for anyone interested in ${category.toLowerCase()} and related fields.`;
}

export function generateBooks(): Book[] {
  const books: Book[] = [];

  for (let i = 1; i <= 500; i++) {
    const category = categories[i % categories.length];
    const author = authors[i % authors.length];
    const language = languages[i % languages.length];
    const title = generateBookTitle(i, category);

    books.push({
      id: i,
      title,
      author,
      category,
      year: 1900 + (i % 124),
      pages: 150 + (i % 450),
      language,
      description: generateDescription(title, author, category),
      cover: `https://picsum.photos/seed/${i}/300/450`,
      pdfUrl: `/books/book-${i}.pdf`
    });
  }

  return books;
}

export const books = generateBooks();

export function searchBooks(query: string, categoryFilter?: string, languageFilter?: string): Book[] {
  let filtered = books;

  if (categoryFilter && categoryFilter !== "All") {
    filtered = filtered.filter(book => book.category === categoryFilter);
  }

  if (languageFilter && languageFilter !== "All") {
    filtered = filtered.filter(book => book.language === languageFilter);
  }

  if (query) {
    const lowerQuery = query.toLowerCase();
    filtered = filtered.filter(book =>
      book.title.toLowerCase().includes(lowerQuery) ||
      book.author.toLowerCase().includes(lowerQuery) ||
      book.description.toLowerCase().includes(lowerQuery)
    );
  }

  return filtered;
}

export function getBookById(id: number): Book | undefined {
  return books.find(book => book.id === id);
}

export const allCategories = ["All", ...categories];
export const allLanguages = ["All", ...languages];
