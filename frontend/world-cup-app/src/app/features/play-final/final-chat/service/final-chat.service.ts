import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { FinalChatApiResponse } from '../model/final-chat-api.interface';
import { environment } from '../../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class FinalChatService {
  constructor(private http: HttpClient) {}

  play(selectedOption: number) {
    return this.http
      .post<{ data: FinalChatApiResponse }>(
        `${environment.coreServiceUrl}/worldCupCore/final-match/play`, { selectedOption },)
      .pipe(map((response) => response.data));
  }
}