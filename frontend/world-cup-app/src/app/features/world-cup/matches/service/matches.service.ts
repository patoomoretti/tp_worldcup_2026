import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, finalize, map, Observable, of, tap } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { MatchCardApiItem, MatchesApiResponse } from '../model/matches-api.interface';
import { MatchesViewModel } from '../model/matches-view-model.interface';

@Injectable({ providedIn: 'root' })
export class MatchesService extends BaseApiService {
  private pageState: MatchesViewModel = this.buildInitialState();

  public getViewModel(): MatchesViewModel {
    return this.pageState;
  }

  public initialize(): void {
    this.loadMatches().subscribe();
  }

  private loadMatches(): Observable<void> {
    const lang = this.getCurrentLang();
    this.pageState.lang = lang;
    this.pageState.loading = true;
    this.pageState.errorMessage = '';

    return this.get<MatchesApiResponse>('/world-cup/matches', { lang, stage: 'ALL' }).pipe(
      map((response) => response.data),
      tap((data) => {
        this.pageState.matches = (data as unknown as MatchCardApiItem[]) ?? [];
      }),
      map(() => undefined),
      catchError(() => {
        this.pageState.errorMessage = 'No se pudieron cargar los partidos del Mundial.';
        this.pageState.matches = [];
        return of(undefined);
      }),
      finalize(() => (this.pageState.loading = false)),
    );
  }

  private buildInitialState(): MatchesViewModel {
    return {
      lang: 'es',
      loading: false,
      errorMessage: '',
      showNoSimulationState: false,
      selectedStage: 'ALL',
      stages: [],
      totalMatches: 0,
      playedMatches: 0,
      pendingMatches: 0,
      matches: [],
    };
  }
}
