import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, switchMap } from 'rxjs';

export interface UploadResponse {
  fileId: string;
  fileName: string;
  url: string;
  size: number;
}

@Injectable({ providedIn: 'root' })
export class FileUploadService {
  private readonly baseUrl = '/api/files';

  constructor(private http: HttpClient) {}

  /** POST /files/upload/{fileName} - Upload binary file */
  upload(file: File): Observable<UploadResponse> {
    return from(file.arrayBuffer()).pipe(
      switchMap(buffer => {
        const blob = new Blob([buffer], { type: file.type || 'application/octet-stream' });
        return this.http.post<UploadResponse>(
          `${this.baseUrl}/upload/${encodeURIComponent(file.name)}`,
          blob,
          {
            headers: {
              'Content-Type': file.type || 'application/octet-stream'
            }
          }
        );
      })
    );
  }

  /** Build the download URL for a stored file */
  getDownloadUrl(storedName: string): string {
    return `/api/files/${storedName}`;
  }
}
