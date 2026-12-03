
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NetworkService } from './network.service';

@Component({
  selector: 'app-network-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <ng-container *ngIf="network.estado$ | async as estado">
      <div
        class="estado-red"
        [class.sin-conexion]="!estado.connected"
        [class.comprobando]="estado.connectionType === 'unknown'"
        role="status"
        aria-live="polite">

        <span class="punto"></span>

        <span *ngIf="estado.connectionType === 'unknown'">
          Comprobando conexión
        </span>

        <span *ngIf="estado.connectionType !== 'unknown'">
          {{ estado.connected ? 'En línea' : 'Sin conexión' }}
        </span>

      </div>

      <div
        *ngIf="!estado.connected && estado.connectionType !== 'unknown'"
        class="aviso-offline">
        Estás sin conexión. Tus datos se guardarán localmente.
      </div>
    </ng-container>
  `,
  styles: [`
    .estado-red {
      position: fixed;
      top: 12px;
      right: 12px;
      z-index: 10000;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 9px 13px;
      border-radius: 24px;
      background: #e8f6ed;
      color: #17653a;
      border: 1px solid #bfe2ca;
      font-size: 12px;
      font-weight: 700;
      box-shadow: 0 3px 12px rgba(0, 0, 0, .08);
    }

    .punto {
      width: 8px;
      height: 8px;
      flex-shrink: 0;
      border-radius: 50%;
      background: #27a65e;
    }

    .sin-conexion {
      background: #fff0ed;
      color: #a32b24;
      border-color: #efc0ba;
    }

    .sin-conexion .punto {
      background: #d34237;
    }

    .comprobando {
      background: #f3f3f3;
      color: #555;
      border-color: #ddd;
    }

    .comprobando .punto {
      background: #888;
    }

    .aviso-offline {
      position: fixed;
      top: 58px;
      right: 12px;
      z-index: 9999;
      width: min(310px, calc(100vw - 24px));
      padding: 12px;
      background: #fff4f2;
      color: #8d2921;
      border: 1px solid #efc0ba;
      border-radius: 12px;
      font-size: 12px;
      line-height: 1.5;
      box-shadow: 0 3px 12px rgba(0, 0, 0, .08);
    }
  `]
})
export class NetworkBannerComponent implements OnInit {

  constructor(public network: NetworkService) {}

  ngOnInit(): void {
    void this.network.iniciarMonitoreo();
  }
}