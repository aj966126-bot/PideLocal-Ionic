
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';
import { BehaviorSubject } from 'rxjs';
import { NetworkService } from './network.service';

export interface PedidoOffline {
  id: string;
  datos: unknown;
  fecha: string;
}

export interface RegistroSincronizacion {
  id: string;
  fecha: string;
  resultado: string;
}

@Injectable({
  providedIn: 'root'
})
export class OfflineSyncService {

  private readonly storage = new Storage({
    name: '__pidelocal_ap4'
  });

  private readonly clavePendientes = 'pedidos_pendientes';
  private readonly claveHistorial = 'historial_sincronizacion';

  private inicializacion?: Promise<void>;
  private sincronizando = false;

  private readonly pendientesSubject =
    new BehaviorSubject<number>(0);

  private readonly historialSubject =
    new BehaviorSubject<RegistroSincronizacion[]>([]);

  private readonly mensajeSubject =
    new BehaviorSubject<string>('');

  readonly pendientes$ =
    this.pendientesSubject.asObservable();

  readonly historial$ =
    this.historialSubject.asObservable();

  readonly mensaje$ =
    this.mensajeSubject.asObservable();

  constructor(private network: NetworkService) {
    void this.inicializar();
  }

  inicializar(): Promise<void> {
    if (!this.inicializacion) {
      this.inicializacion = this.prepararAlmacenamiento()
        .catch(error => {
          this.inicializacion = undefined;
          throw error;
        });
    }

    return this.inicializacion;
  }

  private async prepararAlmacenamiento(): Promise<void> {
    await this.storage.create();
    await this.actualizarDatos();

    this.network.estado$.subscribe(estado => {
      if (
        estado.connected &&
        estado.connectionType !== 'unknown'
      ) {
        void this.sincronizarPendientes().catch(error => {
          console.error('Error de sincronización:', error);
        });
      }
    });

    await this.network.iniciarMonitoreo();
  }

  private async obtenerPendientes(): Promise<PedidoOffline[]> {
    const datos = await this.storage.get(
      this.clavePendientes
    );

    return Array.isArray(datos) ? datos : [];
  }

  private async obtenerHistorial(): Promise<RegistroSincronizacion[]> {
    const datos = await this.storage.get(
      this.claveHistorial
    );

    return Array.isArray(datos) ? datos : [];
  }

  private async actualizarDatos(): Promise<void> {
    const pendientes = await this.obtenerPendientes();
    const historial = await this.obtenerHistorial();

    this.pendientesSubject.next(pendientes.length);
    this.historialSubject.next(historial);
  }

  async guardarPedido(datos: unknown): Promise<PedidoOffline> {
    await this.inicializar();

    const pedido: PedidoOffline = {
      id: 'PL-OFF-' +
        Date.now() + '-' +
        Math.random().toString(36).slice(2, 8),
      datos,
      fecha: new Date().toISOString()
    };

    const pendientes = await this.obtenerPendientes();

    pendientes.push(pedido);

    await this.storage.set(
      this.clavePendientes,
      pendientes
    );

    this.pendientesSubject.next(pendientes.length);

    this.mensajeSubject.next(
      'Pedido guardado localmente en el dispositivo.'
    );

    if (this.network.conectado) {
      await this.sincronizarPendientes();
    }

    return pedido;
  }

  async sincronizarPendientes(): Promise<void> {
    if (
      this.sincronizando ||
      !this.network.conectado
    ) {
      return;
    }

    await this.inicializar();

    this.sincronizando = true;

    try {
      const pendientes = await this.obtenerPendientes();

      if (pendientes.length === 0) {
        return;
      }

      const historial = await this.obtenerHistorial();

      for (const pedido of pendientes) {
        const existe = historial.some(
          registro => registro.id === pedido.id
        );

        if (!existe) {
          historial.unshift({
            id: pedido.id,
            fecha: new Date().toISOString(),
            resultado: 'Procesado localmente (demostración)'
          });

          await this.storage.set(
            this.claveHistorial,
            historial
          );
        }

        const restantes = await this.obtenerPendientes();

        await this.storage.set(
          this.clavePendientes,
          restantes.filter(item => item.id !== pedido.id)
        );
      }

      this.mensajeSubject.next(
        'Conexión restablecida. Los pedidos pendientes ' +
        'se procesaron en el historial local.'
      );

      await this.actualizarDatos();

    } finally {
      this.sincronizando = false;
    }
  }

  async consultarPendientes(): Promise<PedidoOffline[]> {
    await this.inicializar();
    return this.obtenerPendientes();
  }

  async consultarHistorial(): Promise<RegistroSincronizacion[]> {
    await this.inicializar();
    return this.obtenerHistorial();
  }
}