import { Injectable } from "@nestjs/common";

@Injectable()
export class LiveEventsService {
  
  obtenerEventosHardcodeados() {
    const partidosFalsos = [
      {
        id: 1,
        grupo: 'A',
        equipoLocal: 'Argentina',
        equipoVisitante: 'Francia',
        golesLocal: 2,
        golesVisitante: 1,
        minuto: 74
      },
      { 
        id: 2,
        grupo: 'C',
        equipoLocal: 'Brasil',
        equipoVisitante: 'Alemania',
        golesLocal: 0,
        golesVisitante: 0,
        minuto: 15
      },
      {
        id: 3,
        grupo: 'B',
        equipoLocal: 'España',
        equipoVisitante: 'Italia',
        golesLocal: 1,
        golesVisitante: 2,
        minuto: 88
      }
    ];

    return partidosFalsos;
  }

  async obtenerEventosReal() {
    return this.obtenerEventosHardcodeados();
  }
}