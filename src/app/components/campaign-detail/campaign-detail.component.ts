import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CampaignService, Campaign, CharacterSheet, CharacterField } from '../../services/campaign.service';
import { FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-campaign-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './campaign-detail.component.html',
  styleUrls: ['./campaign-detail.component.css']
})
export class CampaignDetailComponent {
  campaign?: Campaign;
  notification = '';
  showDeleteConfirmation = false;
  characterSheets: CharacterSheet[] = [];
  selectedCharacterId: string | null = null;
  newFieldLabel = '';
  newFieldSection = 'Informações gerais';
  readonly sections = ['Informações gerais', 'Atributos', 'Recursos', 'Anotações', 'Outros'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: CampaignService,
    private feedback: FeedbackService
  ) {}

  ngOnInit() {
    const idStr = this.route.snapshot.paramMap.get('id');
    const id = idStr ? Number(idStr) : NaN;
    this.campaign = isNaN(id) ? undefined : this.service.get(id);
    this.notification = this.feedback.consume();
    if (this.campaign) this.characterSheets = this.service.getCharacterSheets(this.campaign);
  }

  requestDelete(): void {
    this.showDeleteConfirmation = true;
  }

  cancelDelete(): void {
    this.showDeleteConfirmation = false;
  }

  confirmDelete(): void {
    if (!this.campaign) return;
    this.service.delete(this.campaign.id);
    this.feedback.show('Campanha excluída com sucesso.');
    this.router.navigate(['/']);
  }

  get selectedCharacter(): CharacterSheet | undefined {
    return this.characterSheets.find(sheet => sheet.id === this.selectedCharacterId);
  }

  openCharacter(sheet: CharacterSheet): void {
    this.selectedCharacterId = this.selectedCharacterId === sheet.id ? null : sheet.id;
    this.newFieldLabel = '';
    this.newFieldSection = 'Informações gerais';
  }

  saveCharacterChanges(): void {
    if (!this.campaign) return;
    this.service.saveCharacterSheets(this.campaign.id, this.characterSheets);
    this.campaign = this.service.get(this.campaign.id);
  }

  addField(): void {
    const sheet = this.selectedCharacter;
    const label = this.newFieldLabel.trim();
    if (!sheet || !label) return;
    const field: CharacterField = {
      id: 'field-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
      label,
      value: '',
      section: this.newFieldSection
    };
    sheet.fields.push(field);
    this.newFieldLabel = '';
    this.saveCharacterChanges();
  }

  removeField(id: string): void {
    const sheet = this.selectedCharacter;
    if (!sheet) return;
    sheet.fields = sheet.fields.filter(field => field.id !== id);
    this.saveCharacterChanges();
  }

  hasFieldsInSection(sheet: CharacterSheet, section: string): boolean {
    return sheet.fields.some(field => field.section === section);
  }

  trackField(_index: number, field: CharacterField): string { return field.id; }

  dismissNotification(): void { this.notification = ''; }

  edit() {
    if (!this.campaign) return;
    this.router.navigate(['/editar', this.campaign.id]);
  }
}
