import { Injectable } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';

@Injectable()
export class MatchesService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getMatches(lang?: string, stage?: string): Promise<unknown> {
    const resolvedLang = this.resolveLang(lang);
    const normalizedStage = stage && stage !== 'ALL' ? stage : undefined;
    return this.worldCupFeatureApiService.getCurrentMatches(normalizedStage, resolvedLang);
  }
}
