import { Injectable } from '@nestjs/common';

@Injectable()
export class GroupsService {
  
  async getRawGroups() {
    try {
      
      const urlAPIExterna = 'http://localhost:5101/worldCup/world-cup/current/groups'; 
      
      const response = await fetch(urlAPIExterna);
      
      if (!response.ok) {
        throw new Error(`Error en la API externa: ${response.status}`);
      }
      
      const data = await response.json();
      return data; 
    } catch (error: any) {
      return { 
        message: 'No se pudo conectar con la WorldCupAPI', 
        error: error.message 
      };
    }
  }
}