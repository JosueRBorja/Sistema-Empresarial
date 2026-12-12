# Despliegue de EcoRAEE en AWS

Para el entorno de defensa con ALB, Auto Scaling, CloudWatch y CloudTrail, sigue la [guía de despliegue de AWStore](despliegue-defensa.md). La documentación de abajo describe la plantilla histórica de una instancia.

El alcance académico usa solamente datos de demostración. La plantilla `storage.aws.json` define dos buckets privados y un perfil de instancia EC2 con acceso limitado al prefijo `evidence/`. El backend selecciona S3 para evidencias cuando se configura `ECORAEE_EVIDENCE_BUCKET` y usa las credenciales temporales del rol de EC2. Las instalaciones locales conservan su directorio de evidencias.

## Arquitectura de la demostración

```mermaid
flowchart LR
    Browser[Navegador] --> TLS[HTTPS / punto de entrada]
    TLS --> Static[Frontend estático / S3 privado y distribución]
    TLS --> Compute[API / EC2]
    Compute --> RDS[(PostgreSQL / RDS privado)]
    Compute --> S3[Objetos privados / S3]
    Compute --> Logs[Diagnóstico de instancia / Systems Manager]
    Identity[IAM por servicio] --> Compute
    IaC[CloudFormation] --> Compute
    IaC --> RDS
```

## Plantillas y operación

### Actualizar EC2 desde GitHub con PM2

Publica los cambios revisados en `main` del repositorio privado `JosueRBorja/EcoRAEE-Cloud`. Configura en el usuario de despliegue de EC2 una clave SSH exclusiva, registrada en GitHub como deploy key de solo lectura, y verifica la huella del servidor de GitHub antes del primer clon. Instala Git, Node.js, PM2 y Python 3.12 en EC2.

Para una instancia que ya tenga RDS inicializado, entrega al usuario de PM2 una copia protegida de la configuración de ejecución de FastAPI en `/etc/ecoraee/runtime.env` (permisos 0600). Conserva ahí solo las variables de ejecución que prepara el aprovisionamiento. Configura el arranque de PM2 para ese mismo usuario con `pm2 startup`. Si vienes de la plantilla anterior, desactiva `ecoraee.service` antes de iniciar PM2 para liberar el puerto 8000.

Desde un clon del repositorio, ejecuta `bash infrastructure/deploy-pm2.sh`. El script clona o actualiza el checkout de despliegue en `$HOME/ecoraee`, instala las dependencias, recarga FastAPI con PM2 y comprueba `/api/health`. El frontend requiere su propia compilación y publicación en S3. El aprovisionamiento anterior de CloudFormation aún usa su arranque por archivo ZIP y systemd.

- `storage.aws.json` crea el almacenamiento privado. La carpeta pública del sitio se sirve mediante CloudFront con una política de origen de solo lectura sobre `site/`.
- `compute.aws.json` configura un servidor EC2 `t4g.micro` y un RDS PostgreSQL privado `db.t4g.micro` con 20 GiB. La API conecta con TLS validado. No requiere NAT Gateway, balanceador ni puertos SSH. El ZIP de despliegue incluye `backend/app`, los requisitos de Python, `database/` y `frontend/src/utilidades/caracteristicasProducto.json`.
- `site.aws.json` define la distribución HTTPS. Las rutas `/api/*` y `/uploads/*` se dirigen a EC2 sin caché.
- `team.aws.json` define dos identidades de ejemplo, sus grupos y sus políticas de proyecto. Se crean sin contraseñas de consola ni claves de acceso.
- `bootstrap_postgres` genera una base local temporal con datos sintéticos y conserva sus identificadores, relaciones, vistas y transiciones en PostgreSQL. Los archivos y la base de datos del trabajo local quedan fuera del paquete.

Para la grabación, verifica primero `/api/health` y el CRUD del sitio. Después registra un equipo y adjunta evidencia, muestra el objeto privado en S3 y abre la evidencia desde la aplicación. Muestra la instancia EC2, el RDS privado y los roles y grupos IAM. Cada integrante debe explicar su aporte dentro del límite de cinco minutos.

Las claves temporales de los roles de la aplicación están en el parámetro cifrado `/ecoraee-demo/app-logins` de Systems Manager, en `us-east-1`. Mantén el valor oculto durante la grabación.

Al terminar la grabación, elimina la distribución y el origen antes del stack de cómputo. Después elimina las identidades temporales y el parámetro cifrado. El stack de almacenamiento conserva los buckets al borrarse. Para retirar el almacenamiento de la demostración, borra las versiones de sus objetos y elimina ambos buckets. Confirma en CloudFormation y en las consolas EC2 y RDS que la limpieza terminó.

## Referencias técnicas para esa fase

- [CloudFormation: DBInstance y contraseña administrada](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-rds-dbinstance.html)
- [CloudFormation: bloqueo de acceso público S3](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-properties-s3-bucket-publicaccessblockconfiguration.html)
