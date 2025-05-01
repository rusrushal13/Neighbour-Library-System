import axios from 'axios';
// eslint-disable-next-line no-unused-vars
import { Book, BookFormData, Borrow, BorrowFormData, Member, MemberFormData } from '../types';

// Create axios instance with base URL
const API_BASE_URL = process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Books API
export const booksApi = {
  // Create a book
  create: async (bookData: BookFormData): Promise<Book> => {
    const response = await api.post<Book>('/books/', bookData);
    return response.data;
  },

  // Get a book by ID
  getById: async (id: number): Promise<Book> => {
    const response = await api.get<Book>(`/books/${id}`);
    return response.data;
  },

  // Get all books (with pagination)
  getAll: async (page = 1, pageSize = 10): Promise<Book[]> => {
    const response = await api.get<Book[]>(`/books/?page=${page}&page_size=${pageSize}`);
    return response.data;
  },

  // Update a book
  update: async (id: number, bookData: Partial<BookFormData>): Promise<Book> => {
    const response = await api.put<Book>(`/books/${id}`, bookData);
    return response.data;
  },

  // Delete a book
  delete: async (id: number): Promise<void> => {
    await api.delete(`/books/${id}`);
  },
};

// Members API
export const membersApi = {
  // Create a member
  create: async (memberData: MemberFormData): Promise<Member> => {
    const response = await api.post<Member>('/members/', memberData);
    return response.data;
  },

  // Get a member by ID
  getById: async (id: number): Promise<Member> => {
    const response = await api.get<Member>(`/members/${id}`);
    return response.data;
  },

  // Get all members (with pagination)
  getAll: async (page = 1, pageSize = 10): Promise<Member[]> => {
    const response = await api.get<Member[]>(`/members/?page=${page}&page_size=${pageSize}`);
    return response.data;
  },

  // Update a member
  update: async (id: number, memberData: Partial<MemberFormData>): Promise<Member> => {
    const response = await api.put<Member>(`/members/${id}`, memberData);
    return response.data;
  },

  // Delete a member
  delete: async (id: number): Promise<void> => {
    await api.delete(`/members/${id}`);
  },
};

// Borrows API
export const borrowsApi = {
  // Borrow a book
  create: async (borrowData: BorrowFormData): Promise<Borrow> => {
    const response = await api.post<Borrow>('/borrows/', borrowData);
    return response.data;
  },

  // Return a book
  returnBook: async (borrowId: number): Promise<Borrow> => {
    const response = await api.post<Borrow>(`/borrows/${borrowId}/return`);
    return response.data;
  },

  // Get a borrow by ID
  getById: async (id: number): Promise<Borrow> => {
    const response = await api.get<Borrow>(`/borrows/${id}`);
    return response.data;
  },

  // Get all borrows (with pagination and filters)
  getAll: async (
    page = 1,
    pageSize = 10,
    memberId?: number,
    activeOnly = false
  ): Promise<Borrow[]> => {
    let url = `/borrows/?page=${page}&page_size=${pageSize}`;
    if (memberId) url += `&member_id=${memberId}`;
    if (activeOnly) url += '&active_only=true';

    const response = await api.get<Borrow[]>(url);
    return response.data;
  },
};

const apiService = { booksApi, membersApi, borrowsApi };

export default apiService;
