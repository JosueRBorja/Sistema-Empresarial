[CmdletBinding()]
param(
    [switch]$Apply,
    [switch]$UseInstalledDependencies,
    [string]$Prefix = 'awstore-defense',
    [string]$Region = 'us-east-1',
    [string]$OperatorIpv4Cidr,
    [string]$OperationsEmail,
    [string]$GoogleRoutesSecretArn,
    [string]$DomainName,
    [string]$HostedZoneId,
    [string]$CertificateArn
)
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot

function Invoke-Aws {
    & aws --region $Region --no-cli-pager @args
    if ($LASTEXITCODE -ne 0) { throw "AWS CLI falló (código $LASTEXITCODE)." }
}
function Deploy-Stack($Name, $File, $Overrides) {
    $params = @('cloudformation','deploy','--stack-name',"$Prefix-$Name",'--template-file',(Join-Path $PSScriptRoot $File),
        '--capabilities','CAPABILITY_IAM','--no-fail-on-empty-changeset')
    if ($Overrides) { $params += @('--parameter-overrides') + $Overrides }
    Invoke-Aws @params
}
function Stack-Output($Stack, $OutputKey) {
    Invoke-Aws cloudformation describe-stacks --stack-name "$Prefix-$Stack" --query "Stacks[0].Outputs[?OutputKey=='$OutputKey'].OutputValue | [0]" --output text
}

if ($Apply) {
    if ($Region -ne 'us-east-1') { throw 'El stack de CloudFront con WAF se prepara en us-east-1.' }
    if ($OperatorIpv4Cidr -notmatch '^([0-9]{1,3}\.){3}[0-9]{1,3}/32$') { throw 'Indica la IPv4 pública autorizada con /32.' }
    if ($DomainName -and (!$HostedZoneId -or !$CertificateArn)) { throw 'El dominio requiere una zona Route 53 y un certificado ACM previamente emitido.' }
}
Push-Location (Join-Path $repo 'frontend')
try {
    if (!$UseInstalledDependencies) {
        npm.cmd ci
        if ($LASTEXITCODE -ne 0) { throw 'Falló npm ci.' }
    }
    npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación.' }
} finally { Pop-Location }

$zip = & "$PSScriptRoot/empaquetar-api.ps1"

"Frontend: $(Join-Path $repo 'frontend/dist')"
"Backend: $zip"
if (!$Apply) { return }

$prefixList = Invoke-Aws ec2 describe-managed-prefix-lists --filters "Name=prefix-list-name,Values=com.amazonaws.global.cloudfront.origin-facing" --query 'PrefixLists[0].PrefixListId' --output text
if ($prefixList -notmatch '^pl-') { throw 'No se encontró la prefix list de CloudFront.' }
Deploy-Stack audit audit.aws.json @("TrailName=$Prefix-management")
Deploy-Stack storage storage.aws.json @()
$artifactBucket = Stack-Output storage ArtifactBucket
$mediaBucket = Stack-Output storage EvidenceBucket
$siteBucket = Stack-Output storage FrontendBucket
$key = 'releases/' + (Get-FileHash $zip -Algorithm SHA256).Hash.ToLowerInvariant() + '.zip'
Invoke-Aws s3 cp $zip "s3://$artifactBucket/$key"
Deploy-Stack compute compute-ha.aws.json @("ArtifactBucket=$artifactBucket","ArtifactKey=$key","EvidenceBucket=$mediaBucket",
    "CloudFrontPrefixList=$prefixList","OperationsEmail=$OperationsEmail","GoogleRoutesSecretArn=$GoogleRoutesSecretArn","SiteDomain=$DomainName")
$originArn = Stack-Output compute InstanceOriginArn
$originDns = Stack-Output compute InstanceDns
$targetGroup = Stack-Output compute TargetGroupArn
Invoke-Aws elbv2 wait target-in-service --target-group-arn $targetGroup
$siteParams = @("FrontendBucket=$siteBucket","InstanceOriginArn=$originArn","InstanceDns=$originDns","OperatorIpv4Cidr=$OperatorIpv4Cidr")
if ($DomainName) { $siteParams += @("DomainName=$DomainName","HostedZoneId=$HostedZoneId","CertificateArn=$CertificateArn") }
Deploy-Stack site site-ha.aws.json $siteParams
$distribution = Stack-Output site DistributionId
Deploy-Stack storage storage.aws.json @("FrontendDistributionId=$distribution")
$dist = Join-Path $repo 'frontend/dist'
Invoke-Aws s3 sync $dist "s3://$siteBucket/site/" --exclude index.html
Invoke-Aws s3 cp (Join-Path $dist 'index.html') "s3://$siteBucket/site/index.html" --cache-control 'no-cache, no-store, must-revalidate'
Invoke-Aws cloudfront create-invalidation --distribution-id $distribution --paths '/' '/index.html' --query 'Invalidation.Id' --output text
$siteUrl = Stack-Output site SiteUrl
$health = Invoke-RestMethod "$siteUrl/api/health" -TimeoutSec 30
if ($health.status -ne 'ok' -or $health.storage -ne 'PostgreSQL') { throw 'El health check público no confirmó PostgreSQL.' }
"Sitio: $siteUrl"
"Bucket de auditoría: $(Stack-Output audit AuditBucket)"
