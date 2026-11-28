import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CampaignService, Campaign } from '../../services/campaign.service';
import { FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-campaign-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './campaign-detail.component.html',
  styleUrls: ['./campaign-detail.component.css']
})
export class CampaignDetailComponent {
  campaign?: Campaign;
  notification = '';
  showDeleteConfirmation = false;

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

  get charactersList(): string[] {
    return (this.campaign?.characters ?? '').split(/[,;\n\r]+/).map(name => name.trim()).filter(Boolean);
  }

  dismissNotification(): void { this.notification = ''; }

  edit() {
    if (!this.campaign) return;
    this.router.navigate(['/editar', this.campaign.id]);
  }
}
