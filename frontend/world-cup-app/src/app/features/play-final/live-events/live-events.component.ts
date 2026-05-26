import { Component, OnInit } from "@angular/core";

@Component({
  selector: "app-live-events-page",
  standalone: false,
  templateUrl: "./live-events.component.html",
  styleUrls: ["./live-events.component.css"],
})
export class LiveEventsPageComponent implements OnInit {
  eventosEnVivo: any[] = [];

  ngOnInit() {
    fetch("http://localhost:4101/worldCupCore/final-match/eventos-prueba")
      .then((res) => res.json())
      .then((data) => {
        this.eventosEnVivo = data;
      })
      .catch((err) => console.log("Error al traer eventos:", err));
  }
}
