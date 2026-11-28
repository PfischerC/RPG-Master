import { Injectable } from '@angular/core';

export type CampaignStatus = 'Em andamento' | 'Pausada' | 'Finalizada';

export interface CharacterField {
  id: string;
  label: string;
  value: string;
  section: string;
}

export interface CharacterSheet {
  id: string;
  name: string;
  description: string;
  fields: CharacterField[];
}

export interface Campaign {
  id: number;
  status: CampaignStatus;
  name: string;
  system: string;
  description: string;
  notes?: string;
  sessions?: number;
  characters?: string;
  characterSheets?: CharacterSheet[];
}

@Injectable({ providedIn: 'root' })
export class CampaignService {
  private storageKey = 'campaigns';
  private campaigns: Campaign[] = [];

  constructor() {
    this.load();
  }

  private load() {
    const raw = localStorage.getItem(this.storageKey);
    const stored: Campaign[] = raw ? JSON.parse(raw) : [];
    // Compatibilidade com campanhas criadas antes do campo status.
    this.campaigns = stored.map(c => ({ ...c, status: c.status ?? 'Em andamento' }));
  }

  private save() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.campaigns));
  }

  getAll(): Campaign[] {
    return this.campaigns;
  }

  get(id: number): Campaign | undefined {
    return this.campaigns.find(c => c.id === id);
  }

  create(data: Omit<Campaign, 'id'>) {
    const newCampaign: Campaign = { id: Date.now(), ...data, status: data.status ?? 'Em andamento' };
    this.campaigns.push(newCampaign);
    this.save();
    return newCampaign;
  }

  update(id: number, data: Partial<Campaign>) {
    const idx = this.campaigns.findIndex(c => c.id === id);
    if (idx >= 0) {
      const current = this.campaigns[idx];
      const changedCharacters = data.characters !== undefined && data.characters !== current.characters;
      let characterSheets = current.characterSheets;
      if (changedCharacters && data.characterSheets === undefined) {
        const existing = this.getCharacterSheets(current);
        characterSheets = this.parseCharacterNames(data.characters).map(name => {
          const match = existing.find(sheet => sheet.name.toLocaleLowerCase() === name.toLocaleLowerCase());
          return match ? { ...match, name } : this.newCharacterSheet(name);
        });
      }
      this.campaigns[idx] = { ...current, ...data, ...(changedCharacters && data.characterSheets === undefined ? { characterSheets } : {}) };
      this.save();
    }
  }

  private parseCharacterNames(value?: string): string[] {
    return (value ?? '').split(/[,;\n\r]+/).map(name => name.trim()).filter(Boolean);
  }

  private newCharacterSheet(name: string): CharacterSheet {
    return { id: 'character-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8), name, description: '', fields: [] };
  }

  getCharacterSheets(campaign: Campaign): CharacterSheet[] {
    const stored = Array.isArray(campaign.characterSheets) ? campaign.characterSheets : [];
    const names = this.parseCharacterNames(campaign.characters);
    // Fichas criadas antes desta funcionalidade aparecem automaticamente.
    return names.map(name => {
      const found = stored.find(sheet => sheet.name.toLocaleLowerCase() === name.toLocaleLowerCase());
      return found ? { ...found, fields: Array.isArray(found.fields) ? found.fields.map(f => ({ ...f })) : [] } : this.newCharacterSheet(name);
    });
  }

  saveCharacterSheets(id: number, sheets: CharacterSheet[]): void {
    this.update(id, {
      characterSheets: sheets.map(sheet => ({ ...sheet, fields: sheet.fields.map(field => ({ ...field })) })),
      characters: sheets.map(sheet => sheet.name).join('\n')
    });
  }

  delete(id: number) {
    this.campaigns = this.campaigns.filter(c => c.id !== id);
    this.save();
  }
}
