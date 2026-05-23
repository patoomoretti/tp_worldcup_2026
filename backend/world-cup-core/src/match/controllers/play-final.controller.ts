import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PlayFinalService } from '../services/play-final.service';

@ApiTags('final-match')
@Controller('final-match')
export class PlayFinalController {
  // TODO: Se debe implementar el controlador y el servicio correspondiente.
  constructor(private readonly playFinalService: PlayFinalService) {}

  @Post('play')
  async playFinal(@Body() body: { selectedOption: number }) {
    return this.playFinalService.play(body.selectedOption);
  }
}