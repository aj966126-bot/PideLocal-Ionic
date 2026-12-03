# AP4 - Conectividad y modo offline de PideLocal

Universidad Abierta para Adultos (UAPA)
Asignatura: Programación de Dispositivos Móviles
Participante: Alberto Rodríguez Jiménez
Proyecto: PideLocal
Actividad: Semana 4 - AP4

## Decisiones de diseño

PideLocal es una aplicación académica desarrollada con Ionic y Angular para facilitar los pedidos de comida en restaurantes locales. Para esta actividad implementé un módulo de conectividad utilizando @capacitor/network. Organicé la detección en un servicio independiente para mantener el código estructurado y conservar las funcionalidades desarrolladas durante las semanas anteriores.

El estado de conexión se presenta mediante un indicador que muestra "En línea" o "Sin conexión". El servicio utiliza Network.getStatus() para consultar el estado actual y Network.addListener('networkStatusChange', ...) para identificar los cambios. Cuando se pierde la conexión, la aplicación muestra un aviso para informar que los datos pueden guardarse localmente.

Para permitir el funcionamiento sin internet, incorporé @ionic/storage. Los pedidos de demostración se guardan en el dispositivo y permanecen en una lista de pendientes mientras no exista conexión. Esta funcionalidad es importante para PideLocal porque algunos usuarios podrían encontrarse en lugares con cobertura limitada o intermitente.

Cuando se restablece la conexión, PideLocal procesa automáticamente los pedidos pendientes, actualiza el contador y registra los resultados en un historial local. La sincronización es demostrativa porque el proyecto todavía no dispone de un servidor que reciba pedidos reales. Las pruebas realizadas en Chrome confirmaron la detección, el almacenamiento y el procesamiento local; queda pendiente la validación en un dispositivo o emulador Android.

## Diagrama de flujo

```mermaid
flowchart TD
    A[Usuario registra un pedido] --> B{Hay conexión}
    B -->|No| C[Guardar en Ionic Storage]
    C --> D[Agregar a pendientes]
    D --> E[Esperar reconexión]
    E --> F{Conexión restablecida}
    F -->|No| E
    F -->|Sí| G[Procesar registros localmente]
    B -->|Sí| G
    G --> H[Registrar en historial]
    H --> I[Actualizar contador y lista]
```

## Evidencias

01-en-linea.png: estado conectado.

02-sin-conexion.png: estado desconectado y aviso al usuario.

03-pedido-pendiente.png: pedido almacenado sin internet.

04-sincronizacion.png: reconexión y procesamiento automático.

05-sincronizacion.png: historial de pedidos procesados.

## Repositorio de GitHub

https://github.com/aj966126-bot/PideLocal-Ionic
