export interface PageInfo {
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
}

export interface ApiResponse<T> {
  data: T;
  isSuccess: boolean;
  status: number;
  errorMessage: string | null;
  pageInfo: PageInfo | null;
}

export interface Book {
  id: number;
  title: string | null;
  authorId: number | null;
  author: Author | null;
  createDate: string | null;
  modifyDate: string | null;
  isDeleted: boolean | null;
}

export interface Author {
  id: number;
  name: string | null;
  bookIds: number[] | null;
  books: Book[] | null;
  publisherIds: number[] | null;
  createDate: string | null;
  modifyDate: string | null;
  isDeleted: boolean | null;
}

export interface CreateBookDto {
  title: string | null;
  authorId: number;
}

export interface UpdateBookDto {
  id: number;
  createDate?: string | null;
  modifyDate?: string | null;
  isDeleted?: boolean | null;
  title: string | null;
  authorId: number;
}

export interface CreateAuthorDto {
  name: string | null;
  bookIds?: number[] | null;
  publisherIds?: number[] | null;
}

export interface UpdateAuthorDto {
  id: number;
  createDate?: string | null;
  modifyDate?: string | null;
  isDeleted?: boolean | null;
  name: string | null;
  bookIds?: number[] | null;
  publisherIds?: number[] | null;
}

export interface BookQueryParams {
  Title?: string;
  Id?: number;
  CreateDate?: string;
  ModifyDate?: string;
  IsDeleted?: boolean;
  Skip?: number;
  Take?: number;
}

export interface AuthorQueryParams {
  Name?: string;
  Id?: number;
  CreateDate?: string;
  ModifyDate?: string;
  IsDeleted?: boolean;
  Skip?: number;
  Take?: number;
}
