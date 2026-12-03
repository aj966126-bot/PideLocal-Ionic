
import { Injectable, NgZone } from '@angular/core';
import {
  Network,
  ConnectionStatus
} from '@capacitor/network';
import { PluginListenerHandle } from '@capacitor/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NetworkService {

  private readonly estadoInicial: ConnectionStatus = {
    connected: false,
    connectionType: 'unknown'
  };

  private readonly estadoSubject =
    new BehaviorSubject<ConnectionStatus>(
      this.estadoInicial
    );

  public readonly estado$ =
    this.estadoSubject.asObservable();

  private listener?: PluginListenerHandle;
  private inicializado = false;

  constructor(private ngZone: NgZone) {}

  async obtenerEstado(): Promise<ConnectionStatus> {
    const estado = await Network.getStatus();

    this.ngZone.run(() => {
      this.estadoSubject.next(estado);
    });

    return estado;
  }

  async iniciarMonitoreo(): Promise<void> {

    if (this.inicializado) {
      return;
    }

    this.inicializado = true;

    try {

      this.listener = await Network.addListener(
        'networkStatusChange',
        (estado: ConnectionStatus) => {

          this.ngZone.run(() => {
            this.estadoSubject.next(estado);
          });

          console.log(
            'Estado de red:',
            estado.connected
              ? 'En línea'
              : 'Sin conexión'
          );

          console.log(
            'Tipo de conexión:',
            estado.connectionType
          );
        }
      );

      await this.obtenerEstado();

    } catch (error) {

      this.inicializado = false;

      console.error(
        'Error al iniciar el detector de red:',
        error
      );

    }
  }

  get conectado(): boolean {
    return this.estadoSubject.value.connected;
  }

  get tipoConexion(): string {
    return this.estadoSubject.value.connectionType;
  }

  async detenerMonitoreo(): Promise<void> {

    if (this.listener) {
      await this.listener.remove();
      this.listener = undefined;
    }

    this.inicializado = false;
  }
}
