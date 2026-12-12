# AWStore · arquitectura objetivo y presupuesto AWS

Estimación creada en AWS Pricing Calculator para un entorno continuo en us-east-1 (N. Virginia), con distribución de contenidos en Sudamérica. Modalidad bajo demanda, 730 horas al mes. El volumen de referencia es 300.000 solicitudes HTTPS y 50 GB entregados por CloudFront al mes, 25 GB en S3 y 5 GB de logs. Son supuestos para la defensa y la planificación. La estimación no aprovisiona recursos.

## Flujo de la aplicación

~~~mermaid
flowchart LR
    Public["Clientes · tienda"] --> CF["Route 53 · ACM · CloudFront · WAF"]
    Staff["Personal · acceso operativo con IP autorizada"] --> CF
    CF -->|"SPA y recursos públicos · OAC"| Static["S3 privado · frontend"]
    CF -->|"/api/* y /uploads/* · origen VPC · sin caché"| ALB
    subgraph VPC["VPC de AWStore · dos zonas de disponibilidad"]
      ALB["ALB interno"] -->|"TCP 8000 · solo SG del ALB"| ASG["Auto Scaling · FastAPI en EC2 privadas"]
      ASG -->|"TLS 5432 · solo SG de la API"| DB["RDS PostgreSQL 16 · Multi-AZ privado"]
      ASG --> EP["Gateway endpoint S3"]
      ASG -->|"HTTPS 443"| NAT["2 NAT zonales · 2 Elastic IP"]
    end
    NAT --> GM["Google Routes API"]
    EP --> Obj["S3 privado · artefactos, medios y evidencias"]
    GH["GitHub Actions"] -->|"OIDC"| IaC["CloudFormation · despliegues independientes"]
    IaC --> VPC
    IaC --> Static
    ASG --> Mon["CloudWatch · alarmas y SNS"]
    ALB --> Mon
    DB --> Mon
    Auth["IAM Identity Center"] --> Mon
    Audit["CloudTrail · eventos de administración"] --> Logs["S3 privado · auditoría"]
~~~

La tienda, catálogo, registro, perfil, carrito y compras utilizan la SPA y la API existentes. El mismo backend atiende Ventas, Taller, Inventario, Finanzas y Administración, incluyendo organizaciones, plan canje, recepción RAEE, traslado, tratamiento, cierre y trazabilidad. PostgreSQL guarda los datos comerciales y operativos y el historial de Fase 4. El análisis de flujo máximo y corte mínimo usa capacidades SQL. El planificador de Quito consulta Google Routes desde el backend y los escenarios académicos siguen disponibles sin consultar Google.

## Red y seguridad

- Una VPC en dos AZ, con subredes públicas solo para NAT, subredes privadas para ALB y EC2 y subredes aisladas para PostgreSQL. EC2, RDS y ALB interno sin IP pública. Systems Manager para administración y puerto 22 cerrado.
- HTTPS 443 desde el navegador. CloudFront usa OAC para S3 y un origen VPC para la API. El ALB permite el tráfico del origen VPC autorizado y EC2 acepta el puerto 8000 solo desde el security group del ALB. Ese último tramo admite TLS si se configura el grupo de destino HTTPS y el certificado de la instancia. RDS limita 5432 al security group de la API y exige TLS validado. Las respuestas regresan por las conexiones establecidas.
- Los dos NAT tienen Elastic IP de salida, con un NAT por AZ. S3 usa un gateway endpoint con política de endpoint, evitando el NAT para artefactos y evidencias. Las IP fijas de salida también permiten restringir la clave de Google cuando se configure en Google Cloud.
- WAF protege el dominio público y restringe el acceso operativo a las IP fijas autorizadas de la UIDE o VPN. La tienda conserva sus rutas públicas. Aplicar la restricción también a las operaciones privilegiadas del backend y verificar que no puedan accederse por el dominio público. Las Elastic IP de NAT corresponden a salida. Si la defensa exige IP de destino fijas para la entrada, esa variante requiere una cotización separada, por ejemplo con Global Accelerator.
- Usar cuatro buckets privados para frontend, artefactos, medios/evidencias y auditoría. Activar Block Public Access, cifrado y versionado según el uso. CloudFront lee el frontend con OAC. La API lee y escribe medios y evidencia con su perfil EC2. La política de bucket y del endpoint protege S3. Los security groups protegen las interfaces de red donde aplica.
- Secrets Manager separa credenciales de PostgreSQL, configuración sensible de la aplicación y clave de Google Routes. Las políticas de EC2 y CI/CD limitan recursos, prefijos, acciones y entorno. Ninguna clave de AWS persistente se guarda en GitHub.

## Identidades, automatización y validación

- IAM Identity Center con usuarios individuales, MFA y grupos Frontend, Backend, Base de Datos, Supervisor Backend + SQL y Supervisor General. Cada permiso limita lo que se puede consultar o cambiar. El supervisor general puede ver CloudWatch y el estado de los recursos del proyecto. La lectura de columnas o vistas en PostgreSQL requiere un rol SQL y conectividad privada. IAM para AWS y los roles de usuario de AWStore se gestionan de manera independiente.
- GitHub Actions con roles OIDC distintos para infraestructura, frontend y backend. Un flujo valida código y plantillas, otro aprovisiona los recursos y buckets con CloudFormation, otro publica React en S3 y actualiza CloudFront, y otro versiona FastAPI, ejecuta una vez las migraciones y renueva el ASG con comprobaciones de salud. Usar un change set y aprobación de producción, con artefacto anterior disponible para recuperación.
- EC2 Auto Scaling con mínimo 2, deseado 2 y máximo inicial 4, escalado por solicitudes por destino o CPU. El presupuesto incluye las dos instancias base. RDS Multi-AZ con copias automáticas y prueba de restauración aislada. La API debe compartir sesiones y todos los adjuntos entre instancias.
- CloudWatch con logs de FastAPI, métricas de ALB, EC2, RDS y consultas a Google, un tablero general y alarmas de errores, latencia, destinos no saludables y saturación. Envío a SNS para operaciones. CloudTrail registra cambios de administración, y S3 conserva los logs y el acceso de auditoría.
- Para la defensa, comprobar un acceso permitido y uno rechazado por cada grupo, confirmar una transferencia con evidencia, verificar el cierre de la laptop y la persistencia en RDS, activar una alarma controlada, terminar una EC2 de prueba para observar su reposición y restaurar RDS en un entorno separado.

## Qué falta cambiar respecto a las plantillas actuales

Las plantillas ya contemplan S3, CloudFront, VPC, IAM, EC2 individual y RDS privado. Falta convertir EC2 individual en Launch Template y ASG detrás del ALB, añadir el monitoreo, NAT, controles WAF y los despliegues independientes con Actions. La Fase 4 se validó en PostgreSQL local y debe validarse también en RDS. El código de evidencias ya tiene integración S3. **El módulo de fotos actual guarda en disco local**, así que debe migrarse a almacenamiento compartido antes de habilitar varias instancias. Verificar asimismo que el secreto de Google se carga en FastAPI en el entorno desplegado.

## Importe de la calculadora

| Servicio | Supuesto | USD/mes |
| --- | --- | ---: |
| EC2 + EBS | 2 t4g.small Linux, 20 GB gp3 por instancia | 27,73 |
| RDS PostgreSQL | db.t4g.micro Multi-AZ, 20 GB gp3 | 27,96 |
| Application Load Balancer | 1 ALB interno, 0,1 GB procesados por hora | 17,01 |
| NAT Gateway | 2 NAT zonales, 10 GB procesados en total | 66,00 |
| VPC IPv4 | 2 direcciones públicas de salida | 7,30 |
| S3 Standard | 25 GB, 10.000 escrituras y 100.000 lecturas | 0,67 |
| CloudWatch | 8 métricas, 5 GB de logs, 1 tablero y 8 alarmas | 5,72 |
| CloudFront | 50 GB y 300.000 solicitudes HTTPS de Sudamérica | 6,16 |
| AWS WAF | 1 Web ACL, 3 reglas, 300.000 solicitudes | 8,18 |
| Route 53 | 1 zona pública | 0,50 |
| Secrets Manager | 3 secretos | 1,20 |
| **Total exportado** | **Costo inicial 0 USD** | **168,43** |

El CSV exportado agrupa los 66 USD de NAT en el cargo manual de EC2. La calculadora solo admitió un valor entero en ese campo. La tarifa detallada de NAT da 66,15 USD: 2 × 730 × 0,045 USD/h + 10 × 0,045 USD/GB. Con ese ajuste la referencia es 168,58 USD/mes. La calculadora muestra 2.021,16 USD por 12 meses.

Una segunda VPC operativa con otro ambiente desplegado, picos de escalado, registros de eventos de datos ampliados, transferencia inter-AZ o a terceros no medida, snapshots adicionales, dominio, GitHub Actions facturables, impuestos y consumo de Google Maps quedan fuera del total. La primera copia de los eventos de administración de CloudTrail se considera en el diseño con almacenamiento en S3. Conviene etiquetar recursos por proyecto y entorno y configurar alertas de AWS Budgets sobre el importe elegido.

- [AWS Pricing Calculator](https://calculator.aws/)
- [Tarifas de VPC y NAT Gateway](https://aws.amazon.com/vpc/pricing/)
- [CloudFront con un origen en la VPC](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-vpc-origins.html)
- [AWS IAM Identity Center](https://docs.aws.amazon.com/singlesignon/latest/userguide/permissionsetsconcept.html)
- [Trust policy de OIDC para GitHub](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html)
