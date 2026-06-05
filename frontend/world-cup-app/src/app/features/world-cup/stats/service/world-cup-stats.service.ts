import { Injectable } from '@angular/core';
import { Observable, catchError, finalize, map, of, tap } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { WorldCupStatsApiResponse } from '../model/world-cup-stats-api.interface';
import { WorldCupStatsViewModel } from '../model/world-cup-stats-view-model.interface';

@Injectable({ providedIn: 'root' })
export class WorldCupStatsService extends BaseApiService {

  // pageState es el objeto que el componente va a leer para mostrar los datos.
  // Empieza todo vacío/loading false hasta que se llame a initialize().
  private readonly pageState: WorldCupStatsViewModel = {
    lang: 'es',
    loading: false,
    errorMessage: '',
    showNoDataState: false,
    totalMatches: 0,
    totalGoals: 0,
    avgGoalsPerMatch: 0,
    totalYellowCards: 0,
    totalRedCards: 0,
    podium: [],
    topScorers: [],
    topAssists: [],
    awards: [],
  };

  /** El componente llama a este método para obtener el estado actual. */
  getViewModel(): WorldCupStatsViewModel {
    return this.pageState;
  }

  /** El componente llama a este método en ngOnInit para cargar los datos. */
  initialize(): void {
    this.loadStats().subscribe();
  }

  /** Hace el GET al backend y actualiza el pageState con la respuesta. */
  private loadStats(): Observable<void> {
    const lang = this.getCurrentLang();
    this.pageState.lang = lang;
    this.pageState.loading = true;
    this.pageState.errorMessage = '';
    this.pageState.showNoDataState = false;

    return this.get<WorldCupStatsApiResponse>('/world-cup/stats-awards', { lang }).pipe(

      // Extraemos el campo .data de la respuesta envuelta del BFF
      map((response) => response.data),

      tap((payload) => {
        // Si el mundial no terminó, mostramos el placeholder
        if (!payload?.worldCupEnded) {
          this.pageState.showNoDataState = true;
          return;
        }

        // Si terminó, llenamos todos los campos del estado
        this.pageState.showNoDataState = false;
        this.pageState.totalMatches = payload.totalMatches ?? 0;
        this.pageState.totalGoals = payload.totalGoals ?? 0;
        this.pageState.avgGoalsPerMatch = payload.avgGoalsPerMatch ?? 0;
        this.pageState.totalYellowCards = payload.totalYellowCards ?? 0;
        this.pageState.totalRedCards = payload.totalRedCards ?? 0;
        this.pageState.podium = payload.podium ?? [];
        this.pageState.topScorers = payload.topScorers ?? [];
        this.pageState.topAssists = payload.topAssists ?? [];
        this.pageState.awards = payload.awards ?? [];
      }),

      map(() => undefined),

      catchError(() => {
        // Si hay un error de red o del backend, mostramos el mensaje de error
        this.pageState.errorMessage = 'No se pudieron cargar las estadísticas. Intentá nuevamente.';
        this.pageState.showNoDataState = false;
        return of(undefined);
      }),

      finalize(() => (this.pageState.loading = false)),
    );
  }
}
