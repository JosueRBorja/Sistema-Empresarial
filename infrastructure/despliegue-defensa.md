# Despliegue de AWStore para la defensa

El despliegue de alta disponibilidad usa audit.aws.json, storage.aws.json, compute-ha.aws.json y site-ha.aws.json. Las plantillas compute.aws.json y site.aws.json son la demostración anterior de una sola EC2. Utiliza un prefijo nuevo para crear el entorno de defensa y mantener independiente cualquier despliegue anterior.

## Preparación sin AWS

Desde la raíz, ejecuta .\infrastructure\desplegar-aws.ps1 -UseInstalledDependencies. Compila React y crea un ZIP reproducible con FastAPI, SQL y requisitos. El ZIP excluye las bases SQLite, archivos subidos y credenciales locales. La preparación sin -Apply no ejecuta AWS CLI. La base de defensa se inicializa con datos sintéticos. Si se necesita el expediente exacto de la demo local, prepara una carga sintética aparte y verifícala. La ruta de Google requiere el ARN de un secreto con la clave como texto plano.

## Arranque autorizado

En us-east-1, identifica el perfil autorizado de AWS CLI y la IP pública fija del sitio de defensa o VPN. Prueba el acceso desde esa misma IP. Ten disponibles un correo de operaciones y el ARN del secreto de Google, si quieres activar las consultas con tráfico. Por defecto se usa el dominio HTTPS de CloudFront. Para dominio propio se necesitan además el dominio, un certificado ACM emitido en us-east-1 y el ID de una zona de Route 53 existente.

~~~powershell
.\infrastructure\desplegar-aws.ps1 -Apply -OperatorIpv4Cidr 'TU-IP-PUBLICA/32' -OperationsEmail 'TU-CORREO'
~~~

El comando aprovisiona auditoría, almacenamiento, cómputo y distribución. Espera el grupo de destino del ALB, publica el frontend y prueba que /api/health responde con PostgreSQL. CloudFront puede tardar varios minutos en desplegarse. La primera instalación crea RDS PostgreSQL privado Multi-AZ con datos de demostración y retención de 7 días. Las EC2 privadas se inician con 20 GB gp3, y el ASG tiene mínimo 2, deseado 2 y máximo 4. El ALB es interno y CloudFront recibe HTTPS públicamente. Los puertos internos son 80 de CloudFront al ALB, 8000 del ALB a la API y 5432 de la API a PostgreSQL con TLS verificado. Un listener TLS interno exigiría su certificado y configuración específicos. WAF restringe los prefijos operativos declarados y la aplicación sigue autorizando cada operación por rol.

## CloudTrail y prueba en la defensa

El stack audit crea un bucket privado y versionado, habilita CloudTrail multirregión con eventos administrativos de lectura y escritura y valida los archivos entregados. La política permite a CloudTrail escribir solo para el ARN del trail del stack y en cloudtrail/AWSLogs/ID-DE-CUENTA/. El ALB y los logs de FastAPI pertenecen a otros flujos. FastAPI envía sus logs a CloudWatch, con un tablero y alarmas para el backend y RDS. Para recibir correo de SNS, confirma la suscripción.

1. Comprueba en CloudTrail que el trail está registrando y consulta el estado de entrega al bucket. Verifica que no haya un error de entrega.
2. Agrega o actualiza una etiqueta en un recurso desechable del stack. Usa Event history para localizar el evento.
3. Cuando se entregue el archivo comprimido a S3, abre el prefijo de la región y muestra el servicio, la hora y el recurso en el evento correspondiente. El bucket de auditoría se conserva al retirar el stack.
4. En CloudWatch abre el dashboard y los logs de FastAPI. Comprueba /api/health, login, evidencias, fotos y el flujo completo de la laptop. La consulta real de Google necesita la clave configurada.

## GitHub Actions e identidades

Las acciones de publicación y aprovisionamiento son manuales y usan el entorno protegido aws-defense. El flujo de validación no pide credenciales de AWS. Configura GitHub OIDC en la cuenta y protege el entorno con una rama autorizada y revisión. El stack github-frontend.aws.json crea el rol de publicación limitado al repositorio y entorno, al prefijo site/ del bucket y a la distribución indicada. Configura AWS_FRONTEND_ROLE_ARN, AWS_FRONTEND_BUCKET y AWS_DISTRIBUTION_ID como variables del entorno GitHub.

Para activar los otros dos workflows, registra AWS_INFRASTRUCTURE_ROLE_ARN y AWS_OPERATOR_IPV4_CIDR, y opcionalmente AWS_OPERATIONS_EMAIL y AWS_GOOGLE_ROUTES_SECRET_ARN. El rol de infraestructura debe autorizar el aprovisionamiento de los stacks y se asigna por separado del rol de frontend. Para actualizar un backend ya desplegado, proporciona AWS_ARTIFACT_BUCKET, AWS_COMPUTE_STACK, AWS_BACKEND_ROLE_ARN y AWS_COMPUTE_EXECUTION_ROLE_ARN. Limita el rol de backend a subir releases/ al bucket aprobado, consultar y actualizar el stack de cómputo indicado y pasar solo el rol de ejecución de CloudFormation asociado a ese stack. El script de backend conserva los demás parámetros y actualiza el paquete de esa versión.

identity-center.aws.json permite crear perfiles Frontend, Backend, Database, BackendSql y Supervisor de lectura y asignarlos a IDs de grupos existentes en IAM Identity Center. Deja vacío el ID de cualquier grupo que aún no exista. La cuenta y los grupos se seleccionan al configurar IAM Identity Center. Los permisos de Describe de servicios con alcance de cuenta pueden mostrar metadatos de otros recursos de la misma cuenta. Usa la cuenta de defensa para aislar esos listados. BackendSql permite consultar metadatos de RDS y logs del backend. Una conexión de lectura SQL requiere una identidad PostgreSQL autorizada y un acceso privado, además de esos permisos de consola.

## Verificación y costos

Antes de autorizar el despliegue revisa presupuesto, cuotas de VPC/EIP, permiso para crear stacks, IP de operaciones y posible CloudTrail existente en la cuenta. Volver a registrar los mismos eventos administrativos con un trail adicional puede tener costo. El script no reemplaza un trail existente. La validación estática y el empaquetado local no acreditan conectividad o funcionamiento real en AWS. Después de la defensa evalúa conservar los respaldos y el bucket de auditoría y retirar los recursos de cómputo y red temporales con autorización.

## Acceso al entorno de demostración

Las cuentas sintéticas mantienen los perfiles admin, ventas, taller, inventario, finanzas y cliente. El instalador deriva sus contraseñas de la clave generada por Secrets Manager. Para obtenerlas de forma controlada, un operador que ya tenga permiso sobre el secreto de demostración puede identificar el ARN en el output DemoSecret del stack y reproducir la derivación HMAC-SHA256 descrita en el UserData de la plantilla. Se usan los primeros 32 caracteres hexadecimales y las etiquetas admin, sales, technician, inventory, finance y client. No guardes los valores en el repositorio ni los muestres en la grabación.

Para la demostración SQL, supervision-postgres.sql crea un rol NOLOGIN con lectura de tres vistas operativas. Un administrador de PostgreSQL puede asignarlo posteriormente solo a la identidad SQL aprobada. El script no crea contraseñas ni habilita conectividad. Ejecútalo únicamente en la base de demostración desde un entorno con acceso privado.
