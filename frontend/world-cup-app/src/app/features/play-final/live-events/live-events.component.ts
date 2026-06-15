import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { LiveEventsService } from "./live-events.service";

@Component({
  selector: "app-live-events",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./live-events.component.html",
  styleUrls: ["./live-events.component.css"],
})
export class LiveEventsComponent implements OnInit {
  partidosEnVivo: any[] = [];

  constructor(private liveEventsService: LiveEventsService) {}

  ngOnInit(): void {
    this.liveEventsService.getLiveEvents().subscribe({
      next: (data) => {
        this.partidosEnVivo = data;
      },
      error: (err) => {
        console.error(err);
      },
    });
  }
}
