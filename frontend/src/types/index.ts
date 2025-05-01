// Book Interface
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  published_year: number;
  total_copies: number;
  available_copies: number;
  created_at: string;
  updated_at: string;
}

// Member Interface
export interface Member {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  membership_date: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

// Borrow Interface
export interface Borrow {
  id: number;
  book_id: number;
  member_id: number;
  borrow_date: string;
  due_date: string;
  return_date: string | null;
  created_at: string;
  updated_at: string;
}

// Book Form Data
export interface BookFormData {
  title: string;
  author: string;
  isbn: string;
  published_year: number;
  total_copies: number;
}

// Member Form Data
export interface MemberFormData {
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

// Borrow Form Data
export interface BorrowFormData {
  book_id: number;
  member_id: number;
  due_date: string;
}
