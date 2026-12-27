export interface PageRequest {
  page: number;
  pageSize: number;
}

export function pageOffset({ page, pageSize }: PageRequest) {
  return (page - 1) * pageSize;
}

export function pageMeta({ page, pageSize }: PageRequest, total: number) {
  return { page, pageSize, total, totalPages: Math.ceil(total / pageSize) };
}
