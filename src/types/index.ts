export interface Source {
  _id: string;
  source_url: string;
  is_active: boolean;
}

export interface SourcesResponse {
  message: string;
  data: {
    tnder_sources: Source[];
    count: number;
  };
}

export interface User {
  id: string;
  email: string;
  contact: string;
  company: string;
  notified_sources?: string[]; // Array of source IDs
}