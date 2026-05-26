import { Injectable } from '@nestjs/common';

@Injectable()
export class PlayFinalService {

  async startFinal() {
    const response = await fetch('http://localhost:5101/worldCup/match/start-final?lang=es', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    return data;
  }

  async play(selectedOption: number) {
    const response = await fetch('http://localhost:5101/worldCup/match/play?lang=es', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ selectedOption }),
    });

    const data = await response.json();

    console.log('Selected option enviada:', selectedOption);
    console.log('Respuesta API:', JSON.stringify(data, null, 2));

    return data;
  }

  async changeStrategy(strategy: string) {
    const response = await fetch('http://localhost:5101/worldCup/match/select-strategy?lang=es', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ strategy }),
    });

    const data = await response.json();

    console.log('Estrategia enviada:', strategy);
    console.log('Respuesta estrategia:', JSON.stringify(data, null, 2));

    return data;
  }

  async changeFormation(formation: string) {
    const response = await fetch('http://localhost:5101/worldCup/match/select-formation?lang=es', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ formation }),
    });

    const data = await response.json();
    
    return data;
  }
}