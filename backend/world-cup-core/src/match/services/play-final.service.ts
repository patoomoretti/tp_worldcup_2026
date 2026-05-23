import { Injectable } from '@nestjs/common';

@Injectable()
export class PlayFinalService {
  async play(selectedOption: number) {
    const response = await fetch('http://localhost:5101/worldCup/match/play', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({selectedOption,}),
      });
    return response.json();
  }
}