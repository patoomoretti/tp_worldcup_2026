// backend/world-cup-core/src/teams/services/rivals.service.ts
import { HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';

// Tipos internos del servicio (lo que devuelve la WorldCupAPI)
interface RivalApiItem {
  id: string;
  name: string;
}

interface CoachApiItem {
  teamId: string;
  name: string;
  nationality?: string;
}

// Campos reales que devuelve GET /teams?teamId=xxx
interface TeamApiItem {
  id?: string;
  name?: string;
  group?: string;             // confederación (ej: "AFC", "UEFA")
  footballAssociation?: string;
  rating?: number;            // overall rating (0-100)
  coach?: string;
  captain?: string;           // string directo, NO objeto
  strategy?: string;
  formation?: string;
}

interface TeamStatsApiItem {
  overall?: number;
}

// Modelo de respuesta al frontend
export interface RivalEnrichedItem {
  id: string;
  name: string;
  flag: string;
  confederation: string;
  overallRating: number;
  coachName: string;
  captainName: string;
  strategy: string;
  strategyLabel: string;
  formation: string;
}

export interface RivalsResponseModel {
  teamId: string;
  totalRivals: number;
  rivals: RivalEnrichedItem[];
}

const RIVALS_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_RIVALS_UNAVAILABLE,
    message: 'Rivals data for the selected team was not found.',
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_RIVALS_UNAVAILABLE,
    message: 'Rivals data is not available right now. Try again in a moment.',
  },
};

const RIVALS_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_RIVALS_UNAVAILABLE,
  message: 'Unable to load rivals data from World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

// Mapa de banderas emoji por teamId (ids usados en la WorldCupAPI)
const FLAG_BY_TEAM_ID: Record<string, string> = {
  arg: '🇦🇷', bra: '🇧🇷', ger: '🇩🇪', fra: '🇫🇷', esp: '🇪🇸',
  eng: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', por: '🇵🇹', ned: '🇳🇱', bel: '🇧🇪', ita: '🇮🇹',
  uru: '🇺🇾', col: '🇨🇴', chl: '🇨🇱', mex: '🇲🇽', usa: '🇺🇸',
  jpn: '🇯🇵', kor: '🇰🇷', aus: '🇦🇺', mar: '🇲🇦', sen: '🇸🇳',
  nga: '🇳🇬', gha: '🇬🇭', cmr: '🇨🇲', egy: '🇪🇬', tun: '🇹🇳',
  irn: '🇮🇷', sau: '🇸🇦', qat: '🇶🇦', cro: '🇭🇷', srb: '🇷🇸',
  pol: '🇵🇱', sui: '🇨🇭', den: '🇩🇰', swe: '🇸🇪', nor: '🇳🇴',
  mex2: '🇲🇽', can: '🇨🇦', ecu: '🇪🇨', per: '🇵🇪', ven: '🇻🇪',
  pan: '🇵🇦', crc: '🇨🇷', jam: '🇯🇲', tri: '🇹🇹', hon: '🇭🇳',
  nzl: '🇳🇿', idn: '🇮🇩', tha: '🇹🇭', viet: '🇻🇳',
};

@Injectable()
export class RivalsService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getRivals(): Promise<RivalsResponseModel> {
    try {
      const teamId = this.getCurrentTeamId();

      // 1. Lista de rivales del equipo
      const rivalsRaw = await this.worldCupFeatureApiService
        .getTeamRivals<RivalApiItem[]>(teamId);

      if (!Array.isArray(rivalsRaw) || rivalsRaw.length === 0) {
        return { teamId, totalRivals: 0, rivals: [] };
      }

      // 2. Enriquecer cada rival en paralelo
      const rivals = await Promise.all(
        rivalsRaw.map((rival) => this.enrichRival(rival)),
      );

      return { teamId, totalRivals: rivals.length, rivals };

    } catch (error) {
      ErrorUtils.mapWorldCupApiError(
        error,
        RIVALS_API_ERROR_STATUS_MAP,
        RIVALS_API_ERROR_FALLBACK,
      );
    }
  }

  private async enrichRival(rival: RivalApiItem): Promise<RivalEnrichedItem> {
    const [teamResult, coachResult] = await Promise.allSettled([
      this.worldCupFeatureApiService.listTeams(rival.id) as Promise<TeamApiItem[]>,
      this.worldCupFeatureApiService.getTeamCoaches<CoachApiItem[]>(rival.id),
    ]);

    const teamData: TeamApiItem | null =
      teamResult.status === 'fulfilled' && Array.isArray(teamResult.value)
        ? teamResult.value[0] ?? null
        : null;

    const coachData: CoachApiItem | null =
      coachResult.status === 'fulfilled' && Array.isArray(coachResult.value)
        ? coachResult.value[0] ?? null
        : null;

    const rivalId = rival.id?.toLowerCase() ?? '';

    return {
      id: rival.id,
      name: rival.name ?? teamData?.name ?? rival.id,
      // flagEmoji no existe en la API: usamos el mapa propio o fallback
      flag: FLAG_BY_TEAM_ID[rivalId] ?? '🏳️',
      // La confederación viene en el campo "group" de TeamApiItem
      confederation: teamData?.group ?? '-',
      // El rating viene en el campo "rating" (no "overall")
      overallRating: teamData?.rating ?? 0,
      // El entrenador viene del endpoint /teams/coaches
      coachName: coachData?.name ?? teamData?.coach ?? '-',
      // captain es un string directo, no un objeto
      captainName: teamData?.captain ?? '-',
      strategy: teamData?.strategy ?? '-',
      strategyLabel: teamData?.strategy ?? '-',
      formation: teamData?.formation ?? '-',
    };
  }
}