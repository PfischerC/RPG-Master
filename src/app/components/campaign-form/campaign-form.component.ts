import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CampaignService, Campaign } from '../../services/campaign.service';
import { FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-campaign-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './campaign-form.component.html',
  styleUrls: ['./campaign-form.component.css']

})
export class CampaignFormComponent {
  model: Partial<Campaign> = {
    name: '',
    status: 'Em andamento',
    system: '',
    description: '',
    notes: '',
    sessions: 0,
    characters: ''
  };
  isEdit = false;
  submitted = false;
  formError = '';
  editingId?: number;
  characterDraft = '';
  charactersList: string[] = [];

  constructor(
    private service: CampaignService,
    private feedback: FeedbackService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    const idStr = this.route.snapshot.paramMap.get('id');
    if (idStr) {
      const id = Number(idStr);
      const c = this.service.get(id);
      if (c) {
        this.isEdit = true;
        this.editingId = id;
        this.model = { ...c };
        this.charactersList = this.parseCharacters(c.characters);
      }
    }
  }

  private parseCharacters(value?: string): string[] {
    return (value ?? '')
      .split(/[,;\n\r]+/)
      .map(character => character.trim())
      .filter(Boolean);
  }

  addCharacter(): void {
    const name = this.characterDraft.trim();
    if (!name) return;
    if (!this.charactersList.some(character => character.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      this.charactersList = [...this.charactersList, name];
    }
    this.characterDraft = '';
  }

  removeCharacter(index: number): void {
    this.charactersList = this.charactersList.filter((_, i) => i !== index);
  }

  getSystemClass(system: string): string {
    switch (system) {
      case 'D&D 5e': return 'system-dnd';
      case 'Tormenta20': return 'system-tormenta';
      case 'Call of Cthulhu': return 'system-cthulhu';
      case 'Ordem Paranormal': return 'system-ordem';
      default: return '';
    }
  }

  save(): void {
    this.addCharacter();
    this.submitted = true;
    const name = (this.model.name ?? '').trim();
    const sessions = this.model.sessions;
    if (!name || !this.model.system) {
      this.formError = 'Informe o nome e o sistema da campanha.';
      return;
    }
    if (sessions != null && (!Number.isInteger(Number(sessions)) || Number(sessions) < 0)) {
      this.formError = 'O número de sessões deve ser um inteiro maior ou igual a zero.';
      return;
    }
    this.formError = '';
    this.model.name = name;
    this.model.characters = this.charactersList.join('\n');
    if (this.isEdit && this.editingId !== undefined) {
      this.service.update(this.editingId, this.model);
      this.feedback.show('Campanha atualizada com sucesso!');
      this.router.navigate(['/campanha', this.editingId]);
    } else {
      const created = this.service.create(this.model as Omit<Campaign, 'id'>);
      this.feedback.show('Campanha criada com sucesso!');
      this.router.navigate(['/campanha', created.id]);
    }
  }

  cancel() {
  this.router.navigate(['/']);
}

}
