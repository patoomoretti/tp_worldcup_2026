import { HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';

// ── Tipos de la WorldCupAPI ──────────────────────────────────────────────────

interface PodiumItemApi {
  place: string;
  placeLabel: string;
  medal: string;
  teamId: string;
  teamName: string;
  flag: string;
}

interface LeaderboardItemApi {
  rank: number;
  playerName: string;
  teamId: string;
  teamName: string;
  teamFlag: string;
  value: number;
}

interface WorldCupStatsApiRaw {
  totalMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  totalYellowCards: number;
  totalRedCards: number;
  podium: PodiumItemApi[];
  topScorers: LeaderboardItemApi[];
  topAssists: LeaderboardItemApi[];
}

interface AwardItemApi {
  code: string;
  title: string;
  icon: string;
  winnerName: string;
  teamId: string;
  teamName: string;
  teamFlag: string;
  reason: string;
}

// ── Tipo de respuesta hacia el frontend ─────────────────────────────────────

export interface StatsAwardsResponse {
  worldCupEnded: boolean;
  worldCupId: string | null;
  teamId: string;
  lang: string;
  totalMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  totalYellowCards: number;
  totalRedCards: number;
  podium: PodiumItemApi[];
  topScorers: LeaderboardItemApi[];
  topAssists: LeaderboardItemApi[];
  awards: AwardItemApi[];
}

// ── Mapeo de errores ─────────────────────────────────────────────────────────

const STATS_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_STATS_UNAVAILABLE,
    message: 'No hay una simulación activa. Simulá el mundial primero.',
    statusCode: HttpStatus.CONFLICT,
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_STATS_UNAVAILABLE,
    message: 'No hay una simulación activa. Simulá el mundial primero.',
    statusCode: HttpStatus.CONFLICT,
  },
};

const STATS_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_STATS_FETCH_FAILED,
  message: 'No se pudieron cargar las estadísticas desde la WorldCupAPI.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

// ── Service ──────────────────────────────────────────────────────────────────

@Injectable()
export class StatsAwardsService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getStatsAndAwards(lang?: string): Promise<StatsAwardsResponse> {
    const resolvedLang = this.resolveLang(lang);
    const teamId = this.getCurrentTeamId();

    try {
      // 1. Verificamos el estado del mundial
      const current = await this.worldCupFeatureApiService.getCurrentWorldCup(resolvedLang);
      const worldCupStatus = ((current as any)?.status ?? '').trim().toUpperCase();
      const worldCupId = (current as any)?.worldCupId ?? null;
      const worldCupEnded = worldCupStatus === 'ENDED';

      // 2. Si no terminó, devolvemos respuesta vacía (el front muestra placeholder)
      if (!worldCupEnded) {
        return this.buildEmptyResponse(teamId, resolvedLang, worldCupId);
      }

      // 3. Si terminó, pedimos stats y awards en paralelo
      const [stats, awards] = await Promise.all([
        this.worldCupFeatureApiService.getCurrentWorldCupStats(resolvedLang),
        this.worldCupFeatureApiService.getCurrentWorldCupAwards(resolvedLang),
      ]);

      const s = stats as WorldCupStatsApiRaw;
      const a = (awards ?? []) as AwardItemApi[];

      return {
        worldCupEnded: true,
        worldCupId,
        teamId,
        lang: resolvedLang,
        totalMatches: s?.totalMatches ?? 0,
        totalGoals: s?.totalGoals ?? 0,
        avgGoalsPerMatch: s?.avgGoalsPerMatch ?? 0,
        totalYellowCards: s?.totalYellowCards ?? 0,
        totalRedCards: s?.totalRedCards ?? 0,
        podium: Array.isArray(s?.podium) ? s.podium : [],
        topScorers: Array.isArray(s?.topScorers) ? s.topScorers : [],
        topAssists: Array.isArray(s?.topAssists) ? s.topAssists : [],
        awards: Array.isArray(a) ? a : [],
      };
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(
        error,
        STATS_API_ERROR_STATUS_MAP,
        STATS_API_ERROR_FALLBACK,
      );
    }
  }

  private buildEmptyResponse(
    teamId: string,
    lang: string,
    worldCupId: string | null,
  ): StatsAwardsResponse {
    return {
      worldCupEnded: false,
      worldCupId,
      teamId,
      lang,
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
  }
}
