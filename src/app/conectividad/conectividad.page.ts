
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { NetworkService } from '../services/network.service';
import {
  OfflineSyncService,
  PedidoOffline
} from '../services/offline-sync.service';

@Component({
  selector: 'app-conectividad',
  standalone: true,
  imports: [CommonModule, IonContent],
  template: `
    <ion-content [fullscreen]="true">
      <main class="contenedor">
        <button class="volver" (click)="volver()">
          ← Volver a Inicio
        </button>

        <header>
          <span class="etiqueta">SEMANA 4 · PIDELOCAL</span>
          <h1>Conectividad</h1>
          <p>
            Consulta la conexión y el almacenamiento
            local de pedidos de demostración.
          </p>
        </header>

        <section
          class="tarjeta"
          *ngIf="network.estado$ | async as estado">

          <h2>Estado de la red</h2>

          <div
            class="estado"
            [class.desconectado]="!estado.connected">

            <span class="indicador"></span>

            <strong>
              {{ estado.connected ? 'En línea' : 'Sin conexión' }}
            </strong>
          </div>

          <p>
            Tipo de conexión:
            <strong>{{ estado.connectionType }}</strong>
          </p>

          <p *ngIf="!estado.connected" class="aviso">
            Estás sin conexión, tus datos se guardarán
            localmente.
          </p>
        </section>

        <section class="tarjeta">
          <h2>Almacenamiento offline</h2>

          <p>
            Los pedidos pendientes se conservan
            mediante Ionic Storage.
          </p>

          <div class="contador">
            <strong>
              {{ offline.pendientes$ | async }}
            </strong>
            <span>Pedidos pendientes</span>
          </div>

          <button
            class="principal"
            [disabled]="trabajando"
            (click)="guardarEjemplo()">
            Guardar pedido de demostración
          </button>

          <p class="informacion">
            Si no tienes conexión, el pedido permanecerá
            pendiente hasta que se restablezca.
          </p>
        </section>

        <section class="tarjeta">
          <h2>Sincronización</h2>

          <p>
            Al recuperar la conexión, los pendientes
            se procesan automáticamente en un
            historial local de demostración.
          </p>

          <button
            class="secundario"
            [disabled]="trabajando || !network.conectado"
            (click)="sincronizar()">
            Comprobar sincronización
          </button>

          <p
            class="resultado"
            *ngIf="offline.mensaje$ | async as mensaje">
            {{ mensaje }}
          </p>

          <p
            class="resultado"
            *ngIf="mensajeLocal">
            {{ mensajeLocal }}
          </p>
        </section>

        <section class="tarjeta">
          <div class="encabezado-lista">
            <h2>Pedidos pendientes</h2>
            <button (click)="actualizar()">
              Actualizar
            </button>
          </div>

          <p
            *ngIf="pendientes.length === 0"
            class="vacio">
            No hay pedidos pendientes.
          </p>

          <div
            class="registro"
            *ngFor="let pedido of pendientes">
            <strong>{{ pedido.id }}</strong>
            <span>{{ pedido.fecha | date:'short' }}</span>
            <small>Pendiente de conexión</small>
          </div>
        </section>

        <section class="tarjeta">
          <h2>Historial de sincronización</h2>

          <p
            *ngIf="(offline.historial$ | async)?.length === 0"
            class="vacio">
            Todavía no hay registros procesados.
          </p>

          <div
            class="registro"
            *ngFor="let registro of offline.historial$ | async">

            <strong>{{ registro.id }}</strong>
            <span>{{ registro.fecha | date:'short' }}</span>
            <small>{{ registro.resultado }}</small>
          </div>
        </section>

        <p class="nota">
          PideLocal es un prototipo académico. La
          sincronización presentada es local y no
          envía pedidos a restaurantes reales.
        </p>
      </main>
    </ion-content>
  `,
  styles: [`
    .contenedor {
      width: min(680px, 100%);
      margin: 0 auto;
      padding: 76px 20px 110px;
      color: #202723;
    }

    .volver {
      background: none;
      border: 0;
      padding: 0;
      color: #49534d;
      font-size: 14px;
      cursor: pointer;
      margin-bottom: 28px;
    }

    header {
      margin-bottom: 26px;
    }

    .etiqueta {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1.2px;
      color: #6f7973;
    }

    h1 {
      font-size: 34px;
      margin: 8px 0;
      font-weight: 800;
    }

    h2 {
      font-size: 18px;
      margin: 0 0 16px;
    }

    p {
      line-height: 1.6;
      color: #69736c;
      font-size: 14px;
    }

    .tarjeta {
      background: #fff;
      border: 1px solid #e1e6e2;
      border-radius: 18px;
      padding: 22px;
      margin-bottom: 16px;
    }

    .estado {
      display: flex;
      align-items: center;
      gap: 12px;
      background: #e9f7ee;
      color: #17653b;
      padding: 16px;
      border-radius: 12px;
    }

    .indicador {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: #27a65e;
    }

    .desconectado {
      background: #fff0ed;
      color: #a32b24;
    }

    .desconectado .indicador {
      background: #d34237;
    }

    .aviso {
      background: #fff0ed;
      color: #a32b24;
      padding: 12px;
      border-radius: 10px;
    }

    .contador {
      display: flex;
      align-items: center;
      gap: 14px;
      background: #f5f6f5;
      padding: 16px;
      border-radius: 12px;
      margin: 18px 0;
    }

    .contador strong {
      font-size: 32px;
    }

    button.principal,
    button.secundario {
      display: block;
      width: 100%;
      border-radius: 12px;
      padding: 15px;
      cursor: pointer;
      font-weight: 700;
      font-size: 14px;
    }

    .principal {
      background: #202723;
      color: #fff;
      border: 1px solid #202723;
    }

    .secundario {
      background: #fff;
      color: #202723;
      border: 1px solid #bfc7c1;
    }

    button:disabled {
      opacity: .5;
      cursor: not-allowed;
    }

    .informacion,
    .nota {
      font-size: 12px;
    }

    .resultado {
      background: #f0f5f2;
      border-radius: 10px;
      padding: 12px;
    }

    .encabezado-lista {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .encabezado-lista button {
      background: transparent;
      color: #202723;
      border: 0;
      font-weight: 700;
      cursor: pointer;
    }

    .registro {
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding: 14px 0;
      border-bottom: 1px solid #edf0ed;
      overflow-wrap: anywhere;
    }

    .registro span,
    .registro small {
      color: #69736c;
    }

    .registro small {
      font-size: 12px;
    }

    .vacio {
      color: #8a938d;
    }

    .nota {
      text-align: center;
      margin-top: 24px;
    }
  `]
})
export class ConectividadPage implements OnInit, OnDestroy {

  pendientes: PedidoOffline[] = [];
  trabajando = false;
  mensajeLocal = '';

  private suscripcionPendientes?: Subscription;
  private activa = true;

  constructor(
    public network: NetworkService,
    public offline: OfflineSyncService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      await this.offline.inicializar();

      if (!this.activa) {
        return;
      }

      this.suscripcionPendientes =
        this.offline.pendientes$.subscribe(() => {
          if (this.activa) {
            void this.actualizar();
          }
        });

    } catch {
      this.mensajeLocal =
        'No se pudo iniciar el almacenamiento local.';
    }
  }

  ngOnDestroy(): void {
    this.activa = false;
    this.suscripcionPendientes?.unsubscribe();
  }

  async actualizar(): Promise<void> {
    try {
      const pedidos =
        await this.offline.consultarPendientes();

      if (this.activa) {
        this.pendientes = pedidos;
      }
    } catch {
      if (this.activa) {
        this.mensajeLocal =
          'No se pudieron consultar los pedidos.';
      }
    }
  }

  async guardarEjemplo(): Promise<void> {
    if (this.trabajando) {
      return;
    }

    this.trabajando = true;
    this.mensajeLocal = '';

    try {
      await this.offline.guardarPedido({
        restaurante: 'Burger Patio',
        producto: 'Patio Clásica',
        cantidad: 1,
        precio: 395,
        origen: 'Demostración AP4'
      });

      await this.actualizar();

      this.mensajeLocal = this.network.conectado
        ? 'Pedido registrado y procesado localmente.'
        : 'Pedido guardado sin conexión.';
    } catch {
      this.mensajeLocal =
        'No se pudo guardar el pedido.';
    } finally {
      this.trabajando = false;
    }
  }

  async sincronizar(): Promise<void> {
    if (this.trabajando) {
      return;
    }

    this.trabajando = true;
    this.mensajeLocal = '';

    try {
      await this.offline.sincronizarPendientes();
      await this.actualizar();

      this.mensajeLocal =
        'Comprobación de sincronización finalizada.';
    } catch {
      this.mensajeLocal =
        'No se pudo completar la sincronización.';
    } finally {
      this.trabajando = false;
    }
  }

  volver(): void {
    void this.router.navigateByUrl('/home');
  }
}