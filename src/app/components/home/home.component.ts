import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CampaignService, Campaign, CampaignStatus } from '../../services/campaign.service';
import { FeedbackService } from '../../services/feedback.service';

type CampaignFilter = 'Todas' | CampaignStatus;

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  campaigns: Campaign[] = [];
  notification = '';
  selectedFilter: CampaignFilter = 'Todas';

  constructor(private service: CampaignService, private feedback: FeedbackService) {}

  ngOnInit(): void {
    this.campaigns = this.service.getAll();
    this.notification = this.feedback.consume();
  }

  get totalCampaigns(): number { return this.campaigns.length; }
  get inProgressCount(): number { return this.countByStatus('Em andamento'); }
  get pausedCount(): number { return this.countByStatus('Pausada'); }
  get finishedCount(): number { return this.countByStatus('Finalizada'); }

  private countByStatus(status: CampaignStatus): number {
    return this.campaigns.filter(c => (c.status ?? 'Em andamento') === status).length;
  }

  get filteredCampaigns(): Campaign[] {
    if (this.selectedFilter === 'Todas') return this.campaigns;
    return this.campaigns.filter(c => (c.status ?? 'Em andamento') === this.selectedFilter);
  }

  get selectedFilterLabel(): string {
    if (this.selectedFilter === 'Todas') return 'todas as campanhas';
    if (this.selectedFilter === 'Em andamento') return 'campanhas em andamento';
    if (this.selectedFilter === 'Pausada') return 'campanhas pausadas';
    return 'campanhas finalizadas';
  }

  setFilter(filter: CampaignFilter): void { this.selectedFilter = filter; }
  dismissNotification(): void { this.notification = ''; }

  getIcon(system: string): string {
    const icons: Record<string, string> = {
      'D&D 5e': '🐉', 'Tormenta20': '⚔️',
      'Call of Cthulhu': '🦑', 'Ordem Paranormal': '👁️'
    };
    return icons[system] ?? '📜';
  }
}
